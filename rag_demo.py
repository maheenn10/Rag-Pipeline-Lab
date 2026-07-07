import os
from dotenv import load_dotenv
from langchain_community.document_loaders import TextLoader, PyPDFLoader
from langchain_text_splitters import CharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import SentenceTransformerEmbeddings
from langchain_groq import ChatGroq


load_dotenv()

# LLM setup using Groq (free)
llm = ChatGroq(
model="llama-3.3-70b-versatile",
api_key=os.getenv("GROQ_API_KEY")
)

# Embedding model (runs locally, no API needed)
embedding_function = SentenceTransformerEmbeddings(model_name="all-MiniLM-L6-v2")


def create_embeddings(file_path, file_type):
    """Load file and split into chunks"""

    if file_type == "txt":
        loader = TextLoader(file_path, encoding="utf-8")
    elif file_type == "pdf":
        loader = PyPDFLoader(file_path)

    documents = loader.load()

    text_splitter = CharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    chunks = text_splitter.split_documents(documents)

    print(f"✅ Loaded '{file_path}' → {len(chunks)} chunks")
    return chunks


def build_vectorstore(chunks):
    """Load chunks into in-memory ChromaDB"""
    vectorstore = Chroma.from_documents(chunks, embedding_function)
    return vectorstore


def answer_question(vectorstore, question):
    """RAG pattern: Retrieve then Generate"""

    # Step 1: Retrieve relevant chunks
    relevant_chunks = vectorstore.similarity_search(question, k=5)
    context = "\n\n".join([doc.page_content for doc in relevant_chunks])

    print("\n" + "="*60)
    print("📄 RETRIEVED CONTEXT:")
    print("="*60)
    print(context[:800])

    # Step 2: Build prompt with context
    prompt = f"""{context}

Please answer a question using this text.
If the question is unanswerable, say "unanswerable".
{question}"""

    # Step 3: Send to LLM
    print("\n🤖 LLM ANSWER:")
    print("-"*60)
    response = llm.invoke(prompt)
    print(response.content)
    print("="*60)


def main():

    # Test with PDF file
    pdf_path = "F28DA_W1_Lecture.pdf"

    if os.path.exists(pdf_path):
        print("\n📄 Testing with PDF file...")
        chunks = create_embeddings(pdf_path, "pdf")
        vectorstore = build_vectorstore(chunks)

        answer_question(vectorstore, "What is divide and conquer?")
      
    else:
        print(f"⚠️  '{pdf_path}' not found.")


if __name__ == "__main__":
    main()