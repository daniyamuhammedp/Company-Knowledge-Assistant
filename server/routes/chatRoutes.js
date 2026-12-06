/* Defines chat API routes and connects middleware and controllers. */

import express from "express";
import { handleChat } from "../controllers/chatController.js";
import { validateQuestion } from "../middleware/validateQuestion.js";

const router = express.Router();

router.post("/chat", validateQuestion, handleChat);

export default router;