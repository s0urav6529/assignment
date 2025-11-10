import { Injectable, Inject } from '@nestjs/common';
import * as interfaces from './interfaces';

@Injectable()
export class ProviderFactory {
    constructor(@Inject('OpenAIProvider') private openAIProvider: interfaces.IModelProvider) {}

    getModelProvider(name: string): interfaces.IModelProvider {
        if (name === 'openai') return this.openAIProvider;
        return this.openAIProvider;
    }
}
