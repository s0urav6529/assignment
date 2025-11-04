import requests
from utils import embed_texts
import os
from typing import List
import tempfile
import asyncio
import textract

CHROMA_URL = os.environ.get("CHROMA_URL", "http://localhost:8000")

def chunk_text(text: str, max_chars=2000, overlap=200):
    chunks = []
    start = 0
    L = len(text)
    while start < L:
        end = min(L, start + max_chars)
        chunks.append(text[start:end])
        start = end - overlap
        if start < 0:
            start = 0
    return chunks

def download_file(url: str, dest: str):
    resp = requests.get(url)
    resp.raise_for_status()
    with open(dest, 'wb') as f:
        f.write(resp.content)

def extract_text_from_file(path: str) -> str:
    # use textract for many formats
    try:
        text = textract.process(path).decode('utf-8')
    except Exception:
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            text = f.read()
    return text

def upsert_to_chroma(bot_id: str, document_id: str, chunks: List[str], embeddings):
    coll_name = f"bot:{bot_id}"
    # use REST API to upsert
    url = f"{CHROMA_URL}/collections/{coll_name}"
    # create collection if not exists
    requests.post(url, json={"name": coll_name})
    # upsert documents in small batches
    metadata = [{"document_id": document_id, "chunk_index": i} for i in range(len(chunks))]
    upsert_url = f"{CHROMA_URL}/collections/{coll_name}/add"
    payload = {
        "ids": [f"{document_id}:{i}" for i in range(len(chunks))],
        "metadatas": metadata,
        "documents": chunks,
        "embeddings": embeddings
    }
    r = requests.post(upsert_url, json=payload)
    r.raise_for_status()

def process_document(bot_id: str, document_id: str, file_url: str, filename: str = None):
    # Download file to temp, extract text, chunk, embed, and upsert
    tmp = tempfile.NamedTemporaryFile(delete=False)
    download_file(file_url, tmp.name)
    text = extract_text_from_file(tmp.name)
    chunks = chunk_text(text)
    # get embeddings (call embed_texts synchronously)
    embeddings = None
    embeddings = asyncio.run(embed_texts(chunks))
    upsert_to_chroma(bot_id, document_id, chunks, embeddings)
    # Optionally: call Postgres DB to update documents table via API or direct DB call
