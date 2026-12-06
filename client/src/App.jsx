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

    const history = messages.map((message) => ({
      role: message.role,
      content: message.content,
    }));

    setMessages((previousMessages) => [
      ...previousMessages,
      { role: "user", content: currentQuestion },
    ]);
    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: currentQuestion,
          history,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: "assistant",
          content: data.answer,
          sources: data.sources || [],
        },
      ]);
    } catch (requestError) {
      setError(requestError.message);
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
    <main className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M5 4.75A1.75 1.75 0 0 1 6.75 3h7.5L19 7.75v11.5A1.75 1.75 0 0 1 17.25 21h-10.5A1.75 1.75 0 0 1 5 19.25V4.75Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M14 3v5h5M8.5 12h7M8.5 15.5h7"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <p className="brand-label">Company knowledge</p>
            <h1>Knowledge Assistant</h1>
          </div>
        </div>

        <button
          className="clear-button"
          type="button"
          onClick={clearChat}
          disabled={loading || messages.length === 0}
        >
          Clear chat
        </button>
      </header>

      <section className="chat-panel" aria-label="Conversation">
        <div
          className="chat-container"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
        >
          {messages.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 5.75A1.75 1.75 0 0 1 5.75 4h12.5A1.75 1.75 0 0 1 20 5.75v8.5A1.75 1.75 0 0 1 18.25 16H13l-4.25 4v-4h-3A1.75 1.75 0 0 1 4 14.25v-8.5Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8 8.5h8M8 12h5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <h2>What would you like to know?</h2>
              <p>Ask a question about the documents you have uploaded.</p>
            </div>
          ) : (
            messages.map((message, index) => (
              <article
                key={`${message.role}-${index}`}
                className={`message message--${message.role}`}
              >
                <p className="message__author">
                  {message.role === "user" ? "You" : "Assistant"}
                </p>
                <p className="message__content">{message.content}</p>

                {message.role === "assistant" &&
                  message.sources?.length > 0 && (
                    <div className="message__sources">
                      <p>Sources</p>
                      <ul>
                        {message.sources.map((source, sourceIndex) => (
                          <li key={`${source}-${sourceIndex}`}>{source}</li>
                        ))}
                      </ul>
                    </div>
                  )}
              </article>
            ))
          )}

          {loading && (
            <div className="loading-state" role="status">
              <span className="loading-state__spinner" aria-hidden="true" />
              <span>Finding an answer...</span>
            </div>
          )}
        </div>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <form className="chat-form" onSubmit={handleSubmit}>
          <label className="visually-hidden" htmlFor="question">
            Your question
          </label>
          <input
            id="question"
            type="text"
            placeholder="Ask a question about your documents..."
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            disabled={loading}
          />
          <button className="send-button" type="submit" disabled={loading}>
            <span>{loading ? "Sending" : "Ask"}</span>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M3.5 10h13m0 0-5-5m5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </form>

        <p className="panel-note">
          Answers are based on your uploaded documents.
        </p>
      </section>
    </main>
  );
}

export default App;
