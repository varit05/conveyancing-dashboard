import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { Chatbot } from "../Chatbot";
import type { ChatContext } from "../chatEngine";
import type { CaseData } from "../../../../../data/models/case";
import type { Task } from "../../../../../data/models/task";
import type { CaseEvent } from "../../../../../data/models/event";

// Mock the chat engine module
vi.mock("../chatEngine", () => ({
  askQuestion: vi.fn().mockResolvedValue({
    content: "This is a mocked LLM response.",
    provider: "ollama",
  }),
  getSuggestedQuestions: vi.fn().mockReturnValue([
    "What's happening with my case?",
    "How much progress has been made?",
    "What's blocking the case?",
    "When will we exchange contracts?",
  ]),
}));

// Mock scrollIntoView for jsdom
beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

const mockCaseData: CaseData = {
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
};

const mockTasks: Task[] = [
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
];

const mockEvents: CaseEvent[] = [];

const mockContext: ChatContext = {
  caseData: mockCaseData,
  tasks: mockTasks,
  events: mockEvents,
};

describe("Chatbot", () => {
  it("renders welcome message on mount", () => {
    render(<Chatbot context={mockContext} />);
    const welcomeMessages = screen.getAllByText(/conveyancing assistant/i);
    expect(welcomeMessages.length).toBeGreaterThan(0);
  });

  it("renders the header", () => {
    render(<Chatbot context={mockContext} />);
    const headerElements = screen.getAllByText("Case Assistant");
    expect(headerElements.length).toBeGreaterThan(0);
  });

  it("shows powered by LLM label", () => {
    render(<Chatbot context={mockContext} />);
    expect(screen.getByText("Powered by LLM")).toBeInTheDocument();
  });

  it("shows quick suggestion buttons when no messages sent", () => {
    render(<Chatbot context={mockContext} />);
    const quickQuestions = screen.getAllByText("Quick Questions");
    expect(quickQuestions.length).toBeGreaterThan(0);
  });

  it("disables send button when input is empty", () => {
    render(<Chatbot context={mockContext} />);
    const sendButtons = screen.getAllByRole("button", { name: /send/i });
    const disabledButton = sendButtons.find((btn) => btn.hasAttribute("disabled"));
    expect(disabledButton).toBeInTheDocument();
  });

  it("renders the input field", () => {
    render(<Chatbot context={mockContext} />);
    const inputs = screen.getAllByPlaceholderText(/Ask anything about your case/);
    expect(inputs.length).toBeGreaterThan(0);
  });
});