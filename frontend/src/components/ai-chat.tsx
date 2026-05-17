"use client";

import { useState, useRef, useEffect } from "react";
import { aiAPI } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Bot, User } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AIChat({ businessId }: { businessId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Listen for toggle events from sidebar
  useEffect(() => {
    const handler = () => setIsOpen((prev) => !prev);
    window.addEventListener("toggle-ai-chat", handler);
    return () => window.removeEventListener("toggle-ai-chat", handler);
  }, []);

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput("");
    const newMsg: Message = { role: "user", content: userMessage };
    setMessages((prev) => [...prev, newMsg]);
    setIsLoading(true);

    try {
      const { data } = await aiAPI.consult({ 
        business_id: businessId, 
        message: userMessage,
        history: [...messages, newMsg]
      });
      
      let responseContent = "Mohon maaf, saya tidak dapat merespons saat ini. Silakan coba beberapa saat lagi.";
      
      if (typeof data === "string" && data.trim() !== "") {
        responseContent = data;
      } else if (data && typeof data === "object") {
        if (data.reply) {
          responseContent = data.reply;
        } else if (data.response) {
          responseContent = data.response;
        } else if (data.choices?.[0]?.message?.content) {
          responseContent = data.choices[0].message.content;
        }
      }

      setMessages((prev) => [...prev, { role: "assistant", content: responseContent }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Maaf, terjadi kesalahan pada sistem kami. Silakan coba kembali." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg flex items-center justify-center z-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
        aria-label="Open AI Business Assistant"
        aria-expanded={isOpen}
      >
        <Bot size={24} aria-hidden="true" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md glass border-l border-slate-800 z-50 flex flex-col"
            role="dialog"
            aria-label="AI Business Assistant"
            aria-modal="true"
          >
            <header className="p-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-semibold">Asisten Bisnis AI</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-slate-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Close AI Assistant"
              >
                <X size={20} />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-4" role="log" aria-label="Conversation history">
              {messages.length === 0 && (
                <div className="text-center py-12 text-slate-500">
                  <Bot size={40} className="mx-auto mb-3 opacity-50" aria-hidden="true" />
                  <p className="text-sm">Tanyakan apa saja tentang usaha Anda, data penjualan, atau prediksi!</p>
                </div>
              )}
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0" aria-hidden="true">
                      <Bot size={16} />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${msg.role === "user"
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-800 text-slate-200"
                      }`}
                    role="article"
                  >
                    {msg.role === "user" ? (
                      msg.content
                    ) : (
                      <div className="space-y-2 text-sm leading-relaxed">
                        {msg.content.split('\n').map((line, i) => {
                          if (!line.trim()) return null;
                          const parts = line.split(/(\*\*.*?\*\*)/g);
                          return (
                            <p key={i}>
                              {parts.map((part, j) => {
                                if (part.startsWith('**') && part.endsWith('**')) {
                                  return (
                                    <strong key={j} className="font-semibold text-indigo-300">
                                      {part.slice(2, -2)}
                                    </strong>
                                  );
                                }
                                return part;
                              })}
                            </p>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0" aria-hidden="true">
                      <User size={16} />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0" aria-hidden="true">
                    <Bot size={16} />
                  </div>
                  <div className="bg-slate-800 p-3 rounded-2xl">
                    <div className="flex gap-1" aria-label="AI is thinking">
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <footer className="p-4 border-t border-slate-800">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex gap-2"
              >
                <label htmlFor="ai-chat-input" className="sr-only">Ask AI Assistant</label>
                <input
                  id="ai-chat-input"
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Tanya tentang usaha Anda..."
                  className="flex-1 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  disabled={isLoading}
                  autoComplete="off"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  aria-label="Send message"
                >
                  <Send size={20} aria-hidden="true" />
                </button>
              </form>
            </footer>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
