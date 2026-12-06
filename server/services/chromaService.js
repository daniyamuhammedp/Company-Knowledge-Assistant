/*Creates or retrieves the collection where company document chunks and their embeddings will be stored.*/

import chromaClient from "../config/chromaConfig.js";
import embeddingFunction from "../config/embeddingConfig.js";

export async function getDocumentCollection() {
  const collection = await chromaClient.getOrCreateCollection({
    name: "company_documents",
    embeddingFunction,
  });

  return collection;
}