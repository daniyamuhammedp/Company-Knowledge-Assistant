# Company Knowledge Assistant

A full-stack RAG (Retrieval-Augmented Generation) application that lets users
ask questions about company PDF or text documents. The React frontend sends
questions to an Express API, which retrieves relevant document chunks from
ChromaDB and generates an answer with Groq.

## Features

- Upload PDF and TXT documents
- Split documents into overlapping text chunks
- Store document embeddings in ChromaDB
- Retrieve the three most relevant chunks for each question
- Generate grounded answers with the Groq `openai/gpt-oss-20b` model
- Preserve recent chat history for follow-up questions
- Return the source filenames used for an answer
- Reject unsupported and empty question/document inputs
- Limit uploads to 2 MB

## Tech Stack

### Frontend

- React 19
- Vite
- JavaScript
- CSS

### Backend

- Node.js
- Express 5
- Multer
- pdf-parse
- ChromaDB
- Groq SDK

## Project Structure

```text
.
|-- client/
|   |-- eslint.config.js
|   |-- index.html
|   |-- package-lock.json
|   |-- package.json
|   |-- src/
|   |   |-- App.jsx
|   |   |-- App.css
|   |   `-- index.css
|   `-- vite.config.js
|-- server/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- routes/
|   |-- services/
|   |-- .env.example
|   |-- .gitignore
|   |-- package-lock.json
|   |-- package.json
|   `-- server.js
|-- .gitignore
|-- package.json
`-- README.md
```

Local ChromaDB data is stored in `chroma/` or `server/chroma/`; these runtime
data directories are not part of the project source.

## Prerequisites

- Node.js 20.19 or newer, or 22.12 or newer (required by the installed Vite version)
- npm
- Python and pip for running a local ChromaDB server, or another ChromaDB
  server accessible at `localhost:8000`
- A Groq API key

## Installation

Install the frontend and backend dependencies:

```bash
cd client
npm install

cd ../server
npm install
```

## Environment Configuration

Copy `server/.env.example` to `server/.env` and set your Groq API key there.
For example, from the project root:

```bash
cp server/.env.example server/.env
```

Then update the values in `server/.env`:

```env
GROQ_API_KEY=your_groq_api_key
PORT=5000
```

`PORT` is optional and defaults to `5000`. The Groq API key is required when
the backend starts.

## Start ChromaDB

Install the ChromaDB package if it is not already available:

```bash
pip install chromadb
```

Start ChromaDB from the project root:

```bash
chroma run --path ./chroma --host localhost --port 8000
```

ChromaDB should be reachable at `http://localhost:8000`. The application uses
the `company_documents` collection and creates it automatically.

## Run the Application

Start the backend in a terminal:

```bash
cd server
npm run dev
```

The backend runs at `http://localhost:5000`.

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

Open the Vite URL printed in the terminal, normally
`http://localhost:5173`.

## Upload a Document

The current React interface provides chat functionality but does not include
an upload form. Upload a PDF or TXT document directly through the API:

```bash
curl -X POST \
  -F "document=@C:/path/to/document.pdf" \
  http://localhost:5000/api/upload
```

On Windows PowerShell, replace the curl command with `curl.exe` if `curl`
resolves to a PowerShell alias.

Uploaded files must:

- Be PDF or TXT
- Contain readable text
- Be no larger than 2 MB

## Ask a Question

Use the React interface or call the chat API:

```bash
curl -X POST http://localhost:5000/api/chat ^
  -H "Content-Type: application/json" ^
  -d "{\"question\":\"What does the company policy say?\",\"history\":[]}"
```

Example response:

```json
{
  "success": true,
  "question": "What does the company policy say?",
  "answer": "The uploaded documents state that...",
  "sources": ["company-policy.pdf"]
}
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend availability |
| POST | `/api/chat` | Ask a question about uploaded documents |
| POST | `/api/upload` | Upload a PDF or TXT document |

### Chat Request

```json
{
  "question": "What is the leave policy?",
  "history": [
    {
      "role": "user",
      "content": "Tell me about employee benefits"
    },
    {
      "role": "assistant",
      "content": "The documents include leave and insurance benefits."
    }
  ]
}
```

Only the latest six valid chat messages are sent to the LLM.

### Upload Request

Send multipart form data with the file field named `document`.

## How It Works

1. A PDF or TXT file is uploaded to the Express API.
2. Text is extracted and split into 500-word chunks with an 80-word overlap.
3. ChromaDB embeds and stores every chunk with source metadata.
4. A user question is embedded and matched against the stored chunks.
5. The three closest chunks are added to the Groq prompt as context.
6. Groq generates a concise answer or reports that the documents do not contain
   the requested information.

## Development Commands

### Frontend

```bash
cd client
npm run dev
npm run build
npm run lint
npm run preview
```

### Backend

```bash
cd server
npm run dev
npm start
```
