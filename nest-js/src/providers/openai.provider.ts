import { Injectable } from '@nestjs/common';
import fetch from 'node-fetch';
import { IModelProvider } from './interfaces';

@Injectable()
export class OpenAIProvider implements IModelProvider {
    async generate(opts: { modelName: string; prompt: string; temperature?: number }) {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
            const text = `DEV-MODE ECHO: ${opts.prompt.slice(0, 1000)}`;
            return { text, tokens: { prompt: 0, completion: 0, total: 0 } };
        }
        const body = {
            model: opts.modelName || 'gpt-4o-mini',
            messages: [{ role: 'system', content: 'You are a helpful assistant.' }, { role: 'user', content: opts.prompt }],
            temperature: opts.temperature ?? 0.2,
            max_tokens: 512,
        };
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        if (!res.ok) {
            const text = await res.text();
            throw new Error(`OpenAI error: ${text}`);
        }
        const json = await res.json();
        const text = json.choices?.[0]?.message?.content ?? '';
        const tokens = { prompt: json.usage?.prompt_tokens ?? 0, completion: json.usage?.completion_tokens ?? 0, total: json.usage?.total_tokens ?? 0 };
        return { text, tokens, raw: json };
    }
}
