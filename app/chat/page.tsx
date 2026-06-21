"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";

export default function ChatPage() {
  const { messages, sendMessage, status } = useChat({
    api: "/api/chat",
  });

  const [input, setInput] = useState("");

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!input.trim()) return;

    const text = input;

    setInput("");

    await sendMessage({
      text,
    });
  }

  return (
    <div className="h-screen bg-slate-100 flex justify-center items-center p-4">
      <div className="w-full max-w-4xl h-[90vh] bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden">
        <div className="bg-blue-600 text-white px-6 py-4">
          <h1 className="text-xl font-bold">
            My Future AI Assistant
          </h1>
          <p className="text-sm opacity-80">
            Tư vấn bất động sản bằng AI
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-10">
              Chào bạn 👋
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                  message.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-black"
                }`}
              >
                {message.parts?.map((part, index) => {
                  if (part.type !== "text") return null;

                  return (
                    <div
                      key={index}
                      className="whitespace-pre-wrap"
                    >
                      {part.text}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {(status === "submitted" ||
            status === "streaming") && (
            <div className="text-gray-500">
              AI đang trả lời...
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t p-4"
        >
          <div className="flex gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu hỏi..."
              className="flex-1 border rounded-xl px-4 py-3 text-black"
            />

            <button
              type="submit"
              disabled={!input.trim()}
              className="bg-blue-600 text-white px-6 rounded-xl"
            >
              Gửi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}