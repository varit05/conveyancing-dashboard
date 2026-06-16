import { describe, it, expect, vi, beforeEach } from "vitest";
import { askQuestion, getSuggestedQuestions } from "../chatEngine";
import type { ChatContext } from "../chatEngine";

// ---------------------------------------------------------------------------
// Mock fetch
// ---------------------------------------------------------------------------

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

function jsonResponse(data: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(JSON.stringify(data)),
  };
}

// ---------------------------------------------------------------------------
// Test context
// ---------------------------------------------------------------------------

function makeContext(): ChatContext {
  return {
    caseData: {
      case: {
        id: "case-1",
        reference: "REF-001",
        type: "purchase",
        status: "in_progress",
        created_at: "2026-01-01T00:00:00Z",
        target_completion_date: "2026-06-01T00:00:00Z",
        estimated_exchange_date: "2026-05-01T00:00:00Z",
        current_stage: "legal_review",
        priority: "normal",
      },
      property: {
        address: {
          line_1: "10 Downing Street",
          line_2: "",
          city: "London",
          county: "Greater London",
          postcode: "SW1A 2AA",
        },
        type: "semi_detached",
        tenure: "freehold",
        bedrooms: 3,
        price: 500000,
        epc_rating: "B",
        council_tax_band: "F",
        title_number: "TN-001",
      },
      parties: {
        buyer: {
          id: "b1",
          name: "John Doe",
          email: "john@example.com",
          phone: "01234567890",
          type: "individual",
        },
        seller: {
          id: "s1",
          name: "Jane Smith",
          solicitor: {
            firm: "Smith & Co",
            contact: "Jane Smith",
            email: "jane@smith.com",
            phone: "01234567891",
            reference: "SOL-001",
          },
        },
        buyer_conveyancer: {
          id: "c1",
          firm: "ConveyCo",
          handler: "Bob Wilson",
          email: "bob@conveyco.com",
          phone: "01234567892",
          reference: "CON-001",
        },
        mortgage_lender: {
          id: "m1",
          name: "Bank of England",
          account_reference: "MORT-001",
          offer_amount: 400000,
          offer_expiry: "2026-09-01T00:00:00Z",
        },
        estate_agent: {
          id: "e1",
          firm: "EstateAgents",
          contact: "Alice Brown",
          phone: "01234567893",
          email: "alice@estate.com",
        },
      },
      financials: {
        purchase_price: 500000,
        mortgage_amount: 400000,
        deposit: 100000,
        stamp_duty: 12500,
        legal_fees_estimate: 2000,
        search_fees_estimate: 500,
        land_registry_fee: 270,
        total_estimated_cost: 515270,
      },
    },
    tasks: [
      {
        id: "task-1",
        case_id: "case-1",
        title: "ID Verification",
        description: "Verify buyer identity",
        category: "compliance",
        status: "completed",
        assigned_to: "handler",
        created_at: "2026-01-01T00:00:00Z",
        started_at: "2026-01-02T00:00:00Z",
        completed_at: "2026-01-05T00:00:00Z",
        dependencies: [],
        notes: "",
      },
      {
        id: "task-2",
        case_id: "case-1",
        title: "Mortgage Application",
        description: "Submit mortgage application",
        category: "finance",
        status: "in_progress",
        assigned_to: "handler",
        created_at: "2026-01-01T00:00:00Z",
        started_at: "2026-01-06T00:00:00Z",
        completed_at: null,
        dependencies: ["task-1"],
        notes: "",
      },
    ],
    events: [],
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  mockFetch.mockReset();
});

describe("getSuggestedQuestions", () => {
  it("returns an array of suggested questions", () => {
    const suggestions = getSuggestedQuestions();
    expect(Array.isArray(suggestions)).toBe(true);
    expect(suggestions.length).toBe(8);
  });

  it("includes common question types", () => {
    const suggestions = getSuggestedQuestions();
    expect(suggestions.some((s) => s.toLowerCase().includes("happening"))).toBe(true);
    expect(suggestions.some((s) => s.toLowerCase().includes("progress"))).toBe(true);
    expect(suggestions.some((s) => s.toLowerCase().includes("cost"))).toBe(true);
  });
});

describe("askQuestion", () => {
  const ctx = makeContext();

  it("sends a POST request to /api/chat with context", async () => {
    mockFetch.mockResolvedValue(
      jsonResponse({ content: "Your case is in progress.", provider: "ollama" }),
    );

    const answer = await askQuestion("What's happening?", ctx);

    expect(mockFetch).toHaveBeenCalledOnce();
    const [url, opts] = mockFetch.mock.calls[0];
    expect(url).toBe("/api/chat");
    expect(opts.method).toBe("POST");

    const body = JSON.parse(opts.body);
    expect(body.message).toBe("What's happening?");
    expect(body.context).toEqual(ctx);
    expect(body.conversation_history).toEqual([]);
    expect(answer.content).toBe("Your case is in progress.");
    expect(answer.provider).toBe("ollama");
  });

  it("sends conversation history when provided", async () => {
    mockFetch.mockResolvedValue(
      jsonResponse({ content: "Thanks for your question.", provider: "openai" }),
    );

    const history = [
      { role: "user", content: "Hello" },
      { role: "assistant", content: "Hi there!" },
    ];

    await askQuestion("What about costs?", ctx, history);

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.conversation_history).toEqual(history);
  });

  it("throws on non-OK response", async () => {
    mockFetch.mockResolvedValue(jsonResponse("Internal Server Error", false, 500));

    await expect(askQuestion("test", ctx)).rejects.toThrow("Chat API error 500");
  });

  it("throws on network failure", async () => {
    mockFetch.mockRejectedValue(new Error("Network failure"));

    await expect(askQuestion("test", ctx)).rejects.toThrow("Network failure");
  });
});