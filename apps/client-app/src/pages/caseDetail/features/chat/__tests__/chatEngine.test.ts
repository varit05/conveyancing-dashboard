import { describe, it, expect } from "vitest";
import { askQuestion, getSuggestedQuestions } from "../chatEngine";
import type { ChatContext } from "../chatEngine";
import type { CaseData } from "../../../../../data/models/case";
import type { Task } from "../../../../../data/models/task";
import type { CaseEvent } from "../../../../../data/models/event";

function makeContext(overrides: Partial<ChatContext> = {}): ChatContext {
  const caseData: CaseData = {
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
      buyer: { id: "b1", name: "John Doe", email: "john@example.com", phone: "01234567890", type: "individual" },
      seller: { id: "s1", name: "Jane Smith", solicitor: { firm: "Smith & Co", contact: "Jane Smith", email: "jane@smith.com", phone: "01234567891", reference: "SOL-001" } },
      buyer_conveyancer: { id: "c1", firm: "ConveyCo", handler: "Bob Wilson", email: "bob@conveyco.com", phone: "01234567892", reference: "CON-001" },
      mortgage_lender: { id: "m1", name: "Bank of England", account_reference: "MORT-001", offer_amount: 400000, offer_expiry: "2026-09-01T00:00:00Z" },
      estate_agent: { id: "e1", firm: "EstateAgents", contact: "Alice Brown", phone: "01234567893", email: "alice@estate.com" },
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
  };

  const tasks: Task[] = [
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
    {
      id: "task-3",
      case_id: "case-1",
      title: "Title Search",
      description: "Conduct title search",
      category: "searches",
      status: "blocked",
      assigned_to: "handler",
      created_at: "2026-01-01T00:00:00Z",
      started_at: null,
      completed_at: null,
      dependencies: ["task-2"],
      notes: "",
      blocked_reason: "Waiting on mortgage approval",
    },
    {
      id: "task-4",
      case_id: "case-1",
      title: "Exchange Contracts",
      description: "Exchange contracts",
      category: "exchange",
      status: "not_started",
      assigned_to: "handler",
      created_at: "2026-01-01T00:00:00Z",
      started_at: null,
      completed_at: null,
      dependencies: ["task-3"],
      notes: "",
    },
  ];

  const events: CaseEvent[] = [
    {
      id: "evt-1",
      case_id: "case-1",
      type: "case.created",
      timestamp: "2026-01-01T00:00:00Z",
      actor: "system",
      payload: {},
      description: "Case created",
    },
    {
      id: "evt-2",
      case_id: "case-1",
      type: "milestone.reached",
      timestamp: "2026-02-01T00:00:00Z",
      actor: "system",
      payload: { label: "Offer Accepted" },
      description: "Offer accepted by seller",
    },
  ];

  return {
    caseData,
    tasks,
    events,
    ...overrides,
  };
}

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

  it("handles greeting intent", () => {
    const answer = askQuestion("Hello", ctx);
    expect(answer.content).toContain("conveyancing assistant");
    expect(answer.content).toContain("10 Downing Street");
  });

  it("handles status intent", () => {
    const answer = askQuestion("What's happening with my case?", ctx);
    expect(answer.content).toContain("in progress");
    expect(answer.content).toContain("1");
    expect(answer.content).toContain("4");
  });

  it("handles progress intent", () => {
    const answer = askQuestion("How far along are we?", ctx);
    expect(answer.content).toContain("25%");
    expect(answer.content).toContain("completed");
  });

  it("handles blocked intent with blocked tasks", () => {
    const answer = askQuestion("What's blocking the case?", ctx);
    expect(answer.content).toContain("Title Search");
    expect(answer.content).toContain("Waiting on mortgage approval");
  });

  it("handles blocked intent with no blocked tasks", () => {
    const ctxNoBlocked = makeContext({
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
          started_at: null,
          completed_at: null,
          dependencies: [],
          notes: "",
        },
      ],
    });
    const answer = askQuestion("What's blocking the case?", ctxNoBlocked);
    expect(answer.content).toContain("no tasks are currently blocked");
  });

  it("handles timeline intent", () => {
    const answer = askQuestion("When will we exchange contracts?", ctx);
    expect(answer.content).toContain("Case opened");
    expect(answer.content).toContain("Estimated exchange");
    expect(answer.content).toContain("Target completion");
  });

  it("handles financial intent", () => {
    const answer = askQuestion("What are the costs?", ctx);
    expect(answer.content).toContain("Purchase price");
    expect(answer.content).toContain("Mortgage");
    expect(answer.content).toContain("Deposit");
    expect(answer.content).toContain("Stamp duty");
  });

  it("handles milestones intent with milestones", () => {
    const answer = askQuestion("What milestones have been reached?", ctx);
    expect(answer.content).toContain("Offer Accepted");
  });

  it("handles milestones intent with no milestones", () => {
    const ctxNoMilestones = makeContext({ events: [] });
    const answer = askQuestion("What milestones have been reached?", ctxNoMilestones);
    expect(answer.content).toContain("No milestones reached yet");
  });

  it("handles tasks intent", () => {
    const answer = askQuestion("What tasks are being worked on?", ctx);
    expect(answer.content).toContain("Mortgage Application");
    expect(answer.content).toContain("Bob Wilson");
  });

  it("handles tasks intent when all complete", () => {
    const ctxAllComplete = makeContext({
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
          started_at: null,
          completed_at: null,
          dependencies: [],
          notes: "",
        },
      ],
    });
    const answer = askQuestion("What tasks are being worked on?", ctxAllComplete);
    expect(answer.content).toContain("All tasks complete");
  });

  it("handles enquiries intent", () => {
    const ctxWithEnquiries = makeContext({
      tasks: [
        {
          id: "task-1",
          case_id: "case-1",
          title: "Enquiries",
          description: "Pre-contract enquiries",
          category: "enquiries",
          status: "in_progress",
          assigned_to: "handler",
          created_at: "2026-01-01T00:00:00Z",
          started_at: null,
          completed_at: null,
          dependencies: [],
          notes: "",
          enquiries: {
            total_raised: 10,
            resolved: 7,
            outstanding: 3,
            last_chased: "2026-03-01T00:00:00Z",
          },
        },
      ],
    });
    const answer = askQuestion("What are the outstanding enquiries?", ctxWithEnquiries);
    expect(answer.content).toContain("Total: 10");
    expect(answer.content).toContain("Resolved: 7");
    expect(answer.content).toContain("Outstanding: 3");
  });

  it("handles enquiries intent with no enquiry task", () => {
    const answer = askQuestion("What are the outstanding enquiries?", ctx);
    expect(answer.content).toContain("No enquiry info available");
  });

  it("handles glossary intent for conveyancing term", () => {
    const answer = askQuestion("What is conveyancing?", ctx);
    expect(answer.content).toContain("Conveyancing");
    expect(answer.content).toContain("legal process");
  });

  it("handles glossary intent for covenant term", () => {
    const answer = askQuestion("What is a covenant?", ctx);
    expect(answer.content).toContain("Covenant");
    expect(answer.content).toContain("restriction");
  });

  it("handles general/fallback intent", () => {
    const answer = askQuestion("xyzzy plugh", ctx);
    expect(answer.content).toContain("Status");
    expect(answer.content).toContain("Progress");
    expect(answer.content).toContain("Financials");
  });

  it("is case-insensitive for intent detection", () => {
    const answer = askQuestion("STATUS", ctx);
    expect(answer.content).toContain("in progress");
  });

  it("handles missing enquiry data gracefully", () => {
    const ctxEmpty = makeContext({
      tasks: [
        {
          id: "task-1",
          case_id: "case-1",
          title: "Enquiries",
          description: "No enquiries",
          category: "enquiries",
          status: "in_progress",
          assigned_to: "handler",
          created_at: "2026-01-01T00:00:00Z",
          started_at: null,
          completed_at: null,
          dependencies: [],
          notes: "",
        },
      ],
    });
    const answer = askQuestion("enquiries", ctxEmpty);
    expect(answer.content).toContain("No enquiry info available");
  });
});