import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { ProviderFactory } from '../../providers/provider.factory';
import fetch from 'node-fetch';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService, private providers: ProviderFactory) {}

  async startSession(botId: string, userId?: string) {
    return this.prisma.chatSession.create({ data: { botId, userId } });
  }

  async sendMessage(sessionId: string, content: string) {
    const userMsg = await this.prisma.message.create({
      data: { sessionId, role: 'user', content },
    });

    const session = await this.prisma.chatSession.findUnique({ where: { id: sessionId } });
    if (!session) throw new Error('session not found');

    const bot = await this.prisma.bot.findUnique({ where: { id: session.botId } });
    if (!bot) throw new Error('bot not found');

    const ingestionUrl = process.env.INGESTION_URL || 'http://localhost:8001';
    // embed the user query
    const embedRes = await fetch(`${ingestionUrl}/embed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: [content] }),
    });
    const embedJson = await embedRes.json();
    const embedding = embedJson[0];

    // query chroma server
    const chromaUrl = process.env.CHROMA_URL || 'http://localhost:8000';
    // We will use chroma's REST /collection/{name}/query endpoint
    const collName = `bot:${bot.id}`;
    const queryRes = await fetch(`${chromaUrl}/collections/${encodeURIComponent(collName)}/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query_embeddings: [embedding],
        n_results: 4,
        include: ['metadatas', 'documents'],
      }),
    });
    const queryJson = await queryRes.json();
    const docs = ((queryJson.results?.[0]?.documents) || []).slice(0, 4);

    const contextText = docs.map((d, i) => `Source ${i + 1}: ${d}`).join('\n\n');

    const prompt = `You are an assistant. Use the provided context to answer. Context:\n${contextText}\n\nUser: ${content}`;

    // 4. call model provider
    const provider = this.providers.getModelProvider(bot.modelProvider);
    const resp = await provider.generate({
      modelName: bot.modelName,
      prompt,
      temperature: bot.temperature,
    });

    // 5. save assistant message
    const assistantMsg = await this.prisma.message.create({
      data: { sessionId, role: 'assistant', content: resp.text, tokensUsed: resp.tokens?.total || 0 },
    });

    // 6. record usage (simple)
    await this.prisma.lLMUsage.create({
      data: {
        botId: bot.id,
        sessionId,
        modelProvider: bot.modelProvider,
        modelName: bot.modelName,
        promptTokens: resp.tokens?.prompt || 0,
        completionTokens: resp.tokens?.completion || 0,
        totalTokens: (resp.tokens?.prompt || 0) + (resp.tokens?.completion || 0),
      },
    }).catch(() => {});

    return assistantMsg;
  }
}
