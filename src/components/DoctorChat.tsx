"use client";

import { useState } from "react";

export default function DoctorChat() {
  const [messages, setMessages] = useState([
    { from: "doctor", text: "Hi 👋" },
    { from: "doctor", text: "How are you feeling today?" },
  ]);

  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input) return;

    const newMessages = [
      ...messages,
      { from: "user", text: input },
      { from: "doctor", text: "Okay, I understand. Tell me more." },
    ];

    setMessages(newMessages);
    setInput("");
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Breadcrumb */}

      <div className="bg-white border-b p-3">
        <button
          onClick={() => location.reload()}
          className="text-sm text-gray-500 hover:text-black"
        >
          ← Back to Assistant
        </button>
      </div>

      <div className="bg-blue-600 text-white p-4 text-lg font-bold text-center">
        Doctor Chat
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-sm p-3 rounded-xl ${
              m.from === "user"
                ? "bg-blue-500 text-white ml-auto"
                : "bg-white text-black"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <div className="flex p-4 bg-white border-t">
        <input
          className="flex-1 border p-3 rounded-l-xl"
          placeholder="Type message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <button
          onClick={sendMessage}
          className="bg-blue-600 text-white px-6 rounded-r-xl"
        >
          Send
        </button>
      </div>
    </div>
  );
}
