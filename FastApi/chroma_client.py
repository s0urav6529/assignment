import os
from chromadb import Client

CHROMA_URL = os.environ.get("CHROMA_URL", "http://localhost:8000")
client = Client(CHROMA_URL)
