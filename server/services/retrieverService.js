/* Searches ChromaDB for the three most relevant document chunks
   and returns their text, source filenames, and similarity distances. */

import { getDocumentCollection } from "./chromaService.js";

export async function searchDocuments(question) {
    try {
        const collection = await getDocumentCollection();

        const results = await collection.query({
            queryTexts: [question],
            nResults: 3,
            include: ["documents", "metadatas", "distances"]
        });

        const documents = results.documents?.[0] || [];
        const metadatas = results.metadatas?.[0] || [];
        const distances = results.distances?.[0] || [];

        const retrievedChunks = documents.map((document, index) => ({
            content: document,
            source: metadatas[index]?.source || "Unknown",
            chunkIndex: metadatas[index]?.chunkIndex ?? index,
            distance: distances[index] ?? null
        }));

        return retrievedChunks;

    } catch (error) {
        console.error("Document retrieval error:", error);
        throw error;
    }
}

// Combines retrieved chunks into context for the AI model.
export function buildContext(retrievedChunks) {
    const context = retrievedChunks
        .map((chunk, index) => {
            return `
Source ${index + 1}: ${chunk.source}
Content:
${chunk.content}
`;
        })
        .join("\n");

    return context;
}
