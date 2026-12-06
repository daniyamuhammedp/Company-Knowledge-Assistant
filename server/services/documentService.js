/* Purpose: This file extracts text from uploaded PDF/TXT files and splits it into chunks.*/
import { PDFParse } from "pdf-parse";

// Extract text from PDF or TXT
export async function extractText(file) {
  if (file.mimetype === "application/pdf") {
    const parser = new PDFParse({
      data: file.buffer
    });

    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  if (file.mimetype === "text/plain") {
    return file.buffer.toString("utf-8");
  }

  throw new Error("Unsupported file type");
}

// Split text into chunks
export function splitIntoChunks(text, chunkSize = 500, overlap = 80) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks = [];

  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    chunks.push(words.slice(i, i + chunkSize).join(" "));
  }

  return chunks;
}

// Process uploaded document
export async function processDocument(file) {
  const text = await extractText(file);

  if (!text.trim()) {
    throw new Error("No readable text found in the document");
  }

  const chunks = splitIntoChunks(text);

  return {
    fileName: file.originalname,
    totalWords: text.split(/\s+/).filter(Boolean).length,
    totalChunks: chunks.length,
    chunks
  };
}