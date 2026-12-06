
/* Handles chat requests and sends responses to the user. */

import { generateAnswer } from "../services/chatService.js";

export async function handleChat(req, res) {
  const { question, history = [] } = req.body;

  try {
    const result = await generateAnswer(question, history);

    return res.status(200).json({
      success: true,
      question,
      answer: result.answer,
      sources: result.sources
    });

  } catch (error) {
    console.error("Chat controller error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate an answer. Please try again."
    });
  }
}
