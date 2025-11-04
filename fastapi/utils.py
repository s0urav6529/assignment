import os
import openai
import asyncio

OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")
openai.api_key = OPENAI_API_KEY

async def embed_texts(texts):
    # if OPENAI key not present, return small dummy vectors
    if not OPENAI_API_KEY:
        return [[float(len(t)) for _ in range(1536)][:1536] for t in texts]
    # call OpenAI embeddings
    loop = asyncio.get_event_loop()
    def call():
        res = openai.Embedding.create(model="text-embedding-3-small", input=texts)
        return [r['embedding'] for r in res['data']]
    embeddings = await loop.run_in_executor(None, call)
    return embeddings
