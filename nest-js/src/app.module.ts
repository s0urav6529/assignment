import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { ChatModule } from './modules/chat/chat.module';
import { ProviderFactory } from './providers/provider.factory'
import { OpenAIProvider } from './providers/openai.provider';

@Module({
    imports:[ChatModule],
    providers: [PrismaService, ProviderFactory, { provide: 'OpenAIProvider', useClass: OpenAIProvider }],
})
export class AppModule {}
