import { useState, useRef, useEffect, useCallback, memo, useMemo } from "react";
import { ChatMessage } from "./ChatMessage";
import { askQuestion, getSuggestedQuestions } from "./chatEngine";
import type { ChatContext } from "./chatEngine";
import type { ChatMessage as ChatMessageType } from "../../../../data/models";

interface ChatbotProps {
  context: ChatContext;
}

let msgCounter = 0;

export const Chatbot = memo(function Chatbot({ context }: ChatbotProps) {
  const [messages, setMessages] = useState<ChatMessageType[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm your conveyancing assistant. Ask me anything about your property purchase — progress, costs, timelines, or what any term means.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Build conversation history for the API from current messages
  const conversationHistory = useMemo(
    () =>
      messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content })),
    [messages],
  );

  const handleSend = useCallback(
    async (text?: string) => {
      const query = text || input.trim();
      if (!query || isTyping) return;

      msgCounter++;
      const userMsg: ChatMessageType = {
        id: `user-${msgCounter}`,
        role: "user",
        content: query,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsTyping(true);
      setError(null);

      try {
        const answer = await askQuestion(query, context, conversationHistory);
        msgCounter++;
        const assistantMsg: ChatMessageType = {
          id: `assistant-${msgCounter}`,
          role: "assistant",
          content: answer.content,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
        if (answer.provider) setProvider(answer.provider);
      } catch (err) {
        msgCounter++;
        const errorMsg: ChatMessageType = {
          id: `error-${msgCounter}`,
          role: "assistant",
          content:
            "Sorry, I couldn't process your request. Please check that the backend service is running and try again.",
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, errorMsg]);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setIsTyping(false);
      }
    },
    [input, context, conversationHistory, isTyping],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  const suggestions = useMemo(() => getSuggestedQuestions(), []);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 flex flex-col h-[650px] shadow-soft overflow-hidden">
      {/* Header */}
      <div className="px-8 py-5 border-b border-slate-100 flex items-center gap-4 bg-slate-50/50">
        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/20">
          <span className="text-xl">🤖</span>
        </div>
        <div>
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
            Case Assistant
          </h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
            {provider === "ollama"
              ? "Powered by Local AI (Ollama)"
              : provider === "openai"
                ? "Powered by OpenAI"
                : "Powered by LLM"}
          </p>
        </div>
        {provider && (
          <div className="ml-auto">
            <span
              className={`inline-block w-2 h-2 rounded-full ${
                provider === "none" ? "bg-red-400" : "bg-green-400"
              }`}
            />
          </div>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="px-8 py-3 bg-red-50 border-b border-red-100 text-xs text-red-600 font-medium">
          Connection error — make sure the backend is running.
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-8 space-y-6">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-100 rounded-2xl px-5 py-3 border border-slate-200/50">
              <div className="flex gap-1.5">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                <div
                  className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.15s" }}
                />
                <div
                  className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.3s" }}
                />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions & Input Area */}
      <div className="p-8 pt-0">
        {messages.length <= 1 && (
          <div className="mb-6">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
              Quick Questions
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestions.slice(0, 4).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSend(s)}
                  disabled={isTyping}
                  className="text-[10px] font-bold px-4 py-2 bg-white hover:bg-primary-50 border border-slate-200 hover:border-primary-200 rounded-xl text-slate-600 hover:text-primary-600 transition-all cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about your case..."
            disabled={isTyping}
            className="w-full pl-6 pr-24 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:bg-white transition-all shadow-inner disabled:opacity-50"
          />
          <div className="absolute right-2 top-2 bottom-2">
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="h-full px-5 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-200 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer disabled:cursor-not-allowed shadow-md shadow-primary-500/20 active:scale-95"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});