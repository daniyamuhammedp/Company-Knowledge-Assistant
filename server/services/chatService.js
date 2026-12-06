/* Contains the main logic for generating chat answers. */


import {
  searchDocuments,
  buildContext
} from "./retrieverService.js";

import {
  generateAnswer as generateLLMAnswer
} from "./llmService.js";

export async function generateAnswer(question, history = []) {
  const retrievedChunks = await searchDocuments(question);

  if (retrievedChunks.length === 0) {
    return {
      answer: "The uploaded documents do not contain information to answer this question.",
      sources: []
    };
  }

  const context = buildContext(retrievedChunks);

  const answer = await generateLLMAnswer(
    question,
    context,
    history
  );

  const sources = [
    ...new Set(retrievedChunks.map(chunk => chunk.source))
  ];

  return {
    answer,
    sources
  };
}
