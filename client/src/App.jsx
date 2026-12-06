/* Main frontend component for entering questions and displaying answers. */

import { useState } from "react";
import "./App.css";

function App() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const currentQuestion = question.trim();

    if (!currentQuestion) {
      setError("Please enter a question.");
      return;
    }

    // Save previous conversation before adding the new question
    const history = messages.map((message) => ({
      role: message.role,
      content: message.content
    }));

    // Display the user's question immediately
    setMessages((previousMessages) => [
      ...previousMessages,
      {
        role: "user",
        content: currentQuestion
      }
    ]);

    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            question: currentQuestion,
            history
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      // Add the AI response and its sources
      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: "assistant",
          content: data.answer,
          sources: data.sources || []
        }
      ]);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    setMessages([]);
    setError("");
    setQuestion("");
  }

  return (
    <div className="app">
      <h1>Company Knowledge Assistant</h1>

      <p>Ask questions about your uploaded documents.</p>

      <button
        type="button"
        onClick={clearChat}
        disabled={loading || messages.length === 0}
      >
        Clear Chat
      </button>

      <div className="chat-container">
        {messages.length === 0 && (
          <p className="empty-message">
            No messages yet. Ask your first question!
          </p>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`message ${message.role}`}
          >
            <h3>
              {message.role === "user" ? "You" : "Assistant"}
            </h3>

            <p>{message.content}</p>

            {message.role === "assistant" &&
              message.sources?.length > 0 && (
                <div className="sources">
                  <strong>Sources:</strong>

                  <ul>
                    {message.sources.map((source, sourceIndex) => (
                      <li key={sourceIndex}>{source}</li>
                    ))}
                  </ul>
                </div>
              )}
          </div>
        ))}

        {loading && (
          <p className="loading">
            Assistant is thinking...
          </p>
        )}
      </div>

      {error && (
        <p className="error">{error}</p>
      )}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Ask a company-related question..."
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          disabled={loading}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Sending..." : "Ask"}
        </button>
      </form>
    </div>
  );
}

export default App;
