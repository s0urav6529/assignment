import { Module } from '@nestjs/common';
import { ChatResolver } from './chat.resolver';
import { ChatService } from './chat.service';
import { PrismaService } from '../../prisma.service';
import { ProviderFactory } from '../../providers/provider.factory'
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  providers: [ChatResolver, ChatService, PrismaService, ProviderFactory],
})
export class ChatModule {}
