from fastapi import FastAPI, BackgroundTasks, HTTPException
from pydantic import BaseModel
from ingest import process_document
from typing import List
from utils import embed_texts
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI()

class EmbedRequest(BaseModel):
    texts: List[str]

@app.post("/ingest")
async def ingest(req: dict, background: BackgroundTasks):
    if not req.get('bot_id') or not req.get('document_id') or not req.get('file_url'):
        raise HTTPException(status_code=400, detail="bot_id, document_id and file_url required")
    background.add_task(process_document, req['bot_id'], req['document_id'], req['file_url'], req.get('filename'))
    return {"status": "queued"}

@app.post("/embed")
async def embed(req: EmbedRequest):
    embeddings = await embed_texts(req.texts)
    return embeddings

@app.get("/health")
async def health():
    return {"status": "ok", "chroma": os.environ.get("CHROMA_URL")}
