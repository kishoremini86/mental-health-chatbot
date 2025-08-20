import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Chat.css";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  // Restore theme + messages from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem("darkMode");
    if (savedTheme === "true") {
      document.body.classList.add("dark-mode");
    }
    const savedMessages = localStorage.getItem("chatMessages");
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }
  }, []);

  // Save messages automatically
  useEffect(() => {
    localStorage.setItem("chatMessages", JSON.stringify(messages));
  }, [messages]);

  const toggleDarkMode = () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    localStorage.setItem("darkMode", isDark);
  };

  const sendMessage = async (userMessage) => {
    if (!userMessage) return;

    setMessages((prev) => [...prev, { text: userMessage, sender: "user" }]);
    setMessage("");

    try {
      // 🔹 Update this URL to your backend API
      const response = await axios.post("http://3.109.49.236:8000/get_response", {
        message: userMessage,
      });

      setMessages((prev) => [
        ...prev,
        { text: response.data.reply, sender: "bot" },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { text: "⚠️ Error connecting to backend.", sender: "bot" },
      ]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(message);
  };

  const quickSuggestions = [
    "I am sad",
    "I feel anxious",
    "I can't sleep",
    "I feel lonely",
    "I feel angry"
  ];

  return (
    <div className="chat-container">
      <h2>💙 HealBot: PTSD Support Chat</h2>

      {/* Dark Mode Toggle */}
      <button onClick={toggleDarkMode} className="theme-toggle">
        🌙 Toggle Dark Mode
      </button>

      {/* Quick Suggestions */}
      <div className="quick-suggestions">
        {quickSuggestions.map((s, i) => (
          <button key={i} onClick={() => sendMessage(s)}>
            {s}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="chat-box">
        {messages.map((msg, index) => (
          <div key={index} className={`chat-message ${msg.sender}`}>
            {msg.sender === "bot" ? (
              <div>
                {msg.text.split("\n").map((line, i) => {
                  if (line.match(/^\d+\./) || line.startsWith("👉")) {
                    return (
                      <li key={i}>
                        {line.replace(/^\d+\.\s*/, "").trim()}
                      </li>
                    );
                  }
                  return <p key={i}>{line}</p>;
                })}
              </div>
            ) : (
              msg.text
            )}
          </div>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="chat-input">
        <input
          type="text"
          value={message}
          placeholder="Type your feelings..."
          onChange={(e) => setMessage(e.target.value)}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}

export default Chat;
