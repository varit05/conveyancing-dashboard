import type { CaseData, Task, CaseEvent } from "../../../../data/models";

// ============================================================================
// Chat Engine — LLM-powered QA via backend API
// ============================================================================

export interface ChatContext {
  caseData: CaseData;
  tasks: Task[];
  events: CaseEvent[];
}

export interface ChatAnswer {
  content: string;
  provider: string;
}

interface ChatApiRequest {
  message: string;
  context: ChatContext;
  conversation_history: { role: string; content: string }[];
}

// ---------------------------------------------------------------------------
// API call
// ---------------------------------------------------------------------------

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export async function askQuestion(
  query: string,
  ctx: ChatContext,
  conversationHistory: { role: string; content: string }[] = [],
): Promise<ChatAnswer> {
  const body: ChatApiRequest = {
    message: query,
    context: ctx,
    conversation_history: conversationHistory,
  };

  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "Unknown error");
    throw new Error(`Chat API error ${res.status}: ${text}`);
  }

  return res.json();
}

// ---------------------------------------------------------------------------
// Suggested questions
// ---------------------------------------------------------------------------

export function getSuggestedQuestions(): string[] {
  return [
    "What's happening with my case?",
    "How much progress has been made?",
    "What's blocking the case?",
    "When will we exchange contracts?",
    "How much will this cost me?",
    "What milestones have been reached?",
    "What are pre-contract enquiries?",
    "What does freehold mean?",
  ];
}