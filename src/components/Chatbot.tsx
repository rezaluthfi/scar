// components/Chatbot.tsx
"use client";
import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Bot, X } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const Chatbot: React.FC = () => {
  const [isMounted, setIsMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Language support (EN / ID)
  type Language = "en" | "id";
  const translations: Record<Language, Record<string, string>> = {
    en: {
      assistantName: "SCAR Assistant",
      assistantReady: "Here to help",
      toggleChatbotAria: "Toggle chatbot window",
      assistantGreeting:
        "Hello! 👋 I'm the SCAR virtual assistant. I can help explain the carbon restoration platform.\nHow can I help you today?",
      inputPlaceholder: "Type your question...",
      hint: "Ask about features, carbon data, land cover, or the tutorial",
      errSend:
        "Sorry, something went wrong. Please try again or reload the page.",
    },
    id: {
      assistantName: "SCAR Assistant",
      assistantReady: "Siap membantu Anda",
      toggleChatbotAria: "Tampilkan/sembunyikan jendela chatbot",
      assistantGreeting:
        "Halo! 👋 Saya asisten virtual SCAR. Saya siap membantu Anda memahami platform restorasi karbon ini.\nAda yang bisa saya bantu jelaskan?",
      inputPlaceholder: "Ketik pertanyaan Anda...",
      hint: "Tanyakan tentang fitur, data karbon, tutupan lahan, atau tutorial platform",
      errSend:
        "Maaf, terjadi kesalahan. Silakan coba lagi atau muat ulang halaman.",
    },
  };

  const getPreferredLanguage = (): Language => {
    try {
      const saved = localStorage.getItem("language") as Language | null;
      if (saved === "en" || saved === "id") return saved;
    } catch (e) {
      // ignore
    }
    if (typeof navigator !== "undefined") {
      const nav = navigator.language || "en";
      return nav.toLowerCase().startsWith("id") ? "id" : "en";
    }
    return "en";
  };

  const [language, setLanguage] = useState<Language>(() =>
    getPreferredLanguage()
  );

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "language") {
        const newLang = (e.newValue as Language) || getPreferredLanguage();
        if (newLang === "en" || newLang === "id") setLanguage(newLang);
      }
    };

    const onScarLanguageChange = (e: Event) => {
      try {
        const ce = e as CustomEvent<Language>;
        const newLang = (ce?.detail as Language) || getPreferredLanguage();
        if (newLang === "en" || newLang === "id") setLanguage(newLang);
      } catch (err) {
        // ignore
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener(
      "scar-language-change",
      onScarLanguageChange as EventListener
    );
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(
        "scar-language-change",
        onScarLanguageChange as EventListener
      );
    };
  }, []);

  useEffect(() => {
    setIsMounted(true);
    setMessages([
      {
        role: "assistant",
        content: translations[language].assistantGreeting,
        timestamp: new Date(),
      },
    ]);
    // run only on mount to set initial greeting in preferred language
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update the initial assistant greeting when the language changes.
  // We only replace the greeting if the chat currently only contains the
  // initial assistant message (i.e. user hasn't sent anything yet). This
  // avoids mutating real assistant replies while ensuring the first message
  // follows the selected language immediately.
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === "assistant") {
        // Replace the single assistant greeting with the localized one
        return [
          {
            ...prev[0],
            content: translations[language].assistantGreeting,
          },
        ];
      }
      return prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      // Prepare history for API
      const history = messages.map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: inputMessage,
          history,
          language,
        }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const assistantMessage: Message = {
        role: "assistant",
        content: data.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: translations[language].errSend,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (date: Date) => {
    const locale = language === "id" ? "id-ID" : "en-US";
    return date.toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!isMounted) {
    return null;
  }

  return (
    <>
      {/* Chatbot Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-green-600 hover:bg-green-700 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center"
        aria-label={translations[language].toggleChatbotAria}
      >
        {isOpen ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
      </button>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] max-h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slideUp">
          {/* Header */}
          <div className="bg-green-600 text-white p-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">
                  {translations[language].assistantName}
                </h3>
                <p className="text-xs text-white/80">
                  {translations[language].assistantReady}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-white/20 rounded-full p-1 transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 min-h-0">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl p-3 ${
                    message.role === "user"
                      ? "bg-green-600 text-white rounded-br-none"
                      : "bg-white text-gray-800 shadow-md rounded-bl-none border border-gray-200"
                  }`}
                >
                  <div className="text-sm leading-relaxed prose prose-sm max-w-none">
                    {message.role === "user" ? (
                      <p className="whitespace-pre-wrap text-white m-0">
                        {message.content}
                      </p>
                    ) : (
                      <ReactMarkdown
                        components={{
                          p: ({ children }) => (
                            <p className="mb-2 last:mb-0">{children}</p>
                          ),
                          strong: ({ children }) => (
                            <strong className="font-bold text-gray-900">
                              {children}
                            </strong>
                          ),
                          em: ({ children }) => (
                            <em className="italic">{children}</em>
                          ),
                          ul: ({ children }) => (
                            <ul className="list-disc list-inside mb-2 space-y-1">
                              {children}
                            </ul>
                          ),
                          ol: ({ children }) => (
                            <ol className="list-decimal list-inside mb-2 space-y-1">
                              {children}
                            </ol>
                          ),
                          li: ({ children }) => (
                            <li className="text-gray-800">{children}</li>
                          ),
                          code: ({ children }) => (
                            <code className="bg-gray-100 text-gray-900 px-1 py-0.5 rounded text-xs">
                              {children}
                            </code>
                          ),
                          h1: ({ children }) => (
                            <h1 className="text-lg font-bold mb-2 text-gray-900">
                              {children}
                            </h1>
                          ),
                          h2: ({ children }) => (
                            <h2 className="text-base font-bold mb-2 text-gray-900">
                              {children}
                            </h2>
                          ),
                          h3: ({ children }) => (
                            <h3 className="text-sm font-bold mb-1 text-gray-900">
                              {children}
                            </h3>
                          ),
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    )}
                  </div>
                  <p
                    className={`text-xs mt-1 ${
                      message.role === "user"
                        ? "text-white/70"
                        : "text-gray-500"
                    }`}
                  >
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-800 shadow-md rounded-2xl rounded-bl-none p-3 max-w-[80%]">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.4s" }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-white border-t border-gray-200 shrink-0">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={translations[language].inputPlaceholder}
                className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent bg-white"
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={isLoading || !inputMessage.trim()}
                className="bg-green-600 hover:bg-green-700 text-white rounded-full p-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              {translations[language].hint}
            </p>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default Chatbot;
