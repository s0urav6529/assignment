import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { ChatService } from './chat.service';

@Resolver()
export class ChatResolver {
  constructor(private chatService: ChatService) {}

  @Mutation()
  async startSession(@Args('botId') botId: string, @Args('userId') userId?: string) {
    return this.chatService.startSession(botId, userId);
  }

  @Mutation()
  async sendMessage(@Args('sessionId') sessionId: string, @Args('content') content: string) {
    return this.chatService.sendMessage(sessionId, content);
  }
}
