export interface IModelProvider {

    generate(opts: {
        modelName: string;
        prompt: string;
        maxTokens?: number;
        temperature?: number;
        contextDocs?: Array<{ text: string; metadata?: any }>;
    }): Promise<{ text: string; tokens?: { prompt: number; completion: number; total?: number }; raw?: any }>;
}
  
export interface IEmbeddingProvider {
    embed(texts: string[]): Promise<number[][]>;
}
  