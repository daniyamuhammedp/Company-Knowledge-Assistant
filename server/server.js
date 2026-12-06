/* Main backend file. Starts the Express server and connects API routes. */

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import chatRoutes from "./routes/chatRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api", chatRoutes);
app.use("/api", uploadRoutes);

// Test API route
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Company Knowledge Assistant Backend is running!"
  });
});


// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
