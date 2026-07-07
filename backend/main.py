import os
import shutil
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import CharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import SentenceTransformerEmbeddings
from langchain_groq import ChatGroq
from sentence_transformers import CrossEncoder
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- globals ----
embedding_function = SentenceTransformerEmbeddings(model_name="all-MiniLM-L6-v2")
reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")
llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    api_key=os.getenv("GROQ_API_KEY")
)

vectorstore = None
chat_history = []

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ---- models ----
class QuestionRequest(BaseModel):
    question: str

# ---- health check ----
@app.get("/")
def root():
    return {"status": "running"}

# ---- upload ----
@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    global vectorstore

    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files allowed")

    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    try:
        loader = PyPDFLoader(file_path)
        documents = loader.load()
        splitter = CharacterTextSplitter(chunk_size=500, chunk_overlap=50)
        chunks = splitter.split_documents(documents)
        vectorstore = Chroma.from_documents(
            chunks,
            embedding_function,
            collection_name="rag_collection"
        )
        return {"filename": file.filename, "chunks": len(chunks)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload error: {str(e)}")

# ---- ask ----
@app.post("/ask")
async def ask_question(req: QuestionRequest):
    global vectorstore, chat_history

    if vectorstore is None:
        raise HTTPException(
            status_code=400,
            detail="No document uploaded yet — please upload a PDF first!"
        )

    try:
        # Retrieve
        retriever = vectorstore.as_retriever(search_kwargs={"k": 10})
        docs = retriever.invoke(req.question)

        if not docs:
            raise HTTPException(status_code=404, detail="No relevant documents found")

        # Rerank
        pairs = [[req.question, doc.page_content] for doc in docs]
        scores = reranker.predict(pairs)
        ranked = sorted(zip(scores, docs), key=lambda x: x[0], reverse=True)
        top_docs = [doc for _, doc in ranked[:3]]

        # Build context
        context_blocks = []
        for i, doc in enumerate(top_docs):
            page = doc.metadata.get("page", "?")
            context_blocks.append(f"[{i+1}] (Page: {page})\n{doc.page_content}")
        context = "\n\n".join(context_blocks)

        # Build history
        history_text = ""
        for role, msg in chat_history[-6:]:
            history_text += f"{role}: {msg}\n"

        prompt = f"""You are a helpful study tutor. Answer using the context below.
Cite sources inline using [1], [2], [3] notation.

Chat history:
{history_text}

Context:
{context}

Question: {req.question}
Answer:"""

        response = llm.invoke(prompt)
        answer = response.content

        # Save history
        chat_history.append(("Human", req.question))
        chat_history.append(("Assistant", answer))

        # Format sources
        sources = []
        for doc in top_docs:
            page = doc.metadata.get("page", "?")
            preview = doc.page_content[:120].replace("\n", " ")
            sources.append({"page": page, "preview": preview})

        return {"answer": answer, "sources": sources}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))