/*Creates and exports the Groq client using the API key from your .env file.*/
import "dotenv/config";
import Groq from "groq-sdk";

if (!process.env.GROQ_API_KEY) {
  throw new Error("GROQ_API_KEY is missing. Check your .env file.");
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
  timeout: 120000,
  maxRetries: 2
});

export default groq;