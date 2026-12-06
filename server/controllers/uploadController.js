/* Handles uploaded documents, processes text, and stores chunks in ChromaDB. */

import { randomUUID } from "node:crypto";
import { processDocument } from "../services/documentService.js";
import { getDocumentCollection } from "../services/chromaService.js";

export async function uploadDocument(req, res) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please upload a file"
    });
  }

  try {
    // Step 1: Extract text and split it into chunks
    const result = await processDocument(req.file);

    // Step 2: Get the ChromaDB collection
    const collection = await getDocumentCollection();

    // Step 3: Generate unique IDs for document chunks
    const documentId = randomUUID();

    const ids = result.chunks.map(
      (_, index) => `${documentId}-${index}`
    );

    // Step 4: Prepare metadata for each chunk
    const metadatas = result.chunks.map((_, index) => ({
      documentId,
      source: result.fileName,
      chunkIndex: index,
      totalChunks: result.totalChunks
    }));

    // Step 5: Store chunks in ChromaDB
    await collection.add({
      ids,
      documents: result.chunks,
      metadatas
    });

    // Step 6: Send response
    return res.status(200).json({
      success: true,
      message: "Document processed and stored successfully",
      fileName: result.fileName,
      totalWords: result.totalWords,
      totalChunks: result.totalChunks
    });

  } catch (error) {
    console.error("Document upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process and store document"
    });
  }
}