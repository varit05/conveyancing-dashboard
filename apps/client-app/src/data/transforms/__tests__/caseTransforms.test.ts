import { describe, it, expect } from "vitest";
import { buildCaseSummary } from "../caseTransforms";
import type { CaseData } from "../../models/case";
import type { Task } from "../../models/task";

function makeCaseData(overrides: Partial<CaseData> = {}): CaseData {
  return {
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
    ...overrides,
  };
}

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "task-1",
    case_id: "case-1",
    title: "Test Task",
    description: "A test task",
    category: "compliance",
    status: "not_started",
    assigned_to: "handler",
    created_at: "2026-01-01T00:00:00Z",
    started_at: null,
    completed_at: null,
    dependencies: [],
    notes: "",
    ...overrides,
  };
}

describe("buildCaseSummary", () => {
  it("builds correct summary from case data and tasks", () => {
    const caseData = makeCaseData();
    const tasks = [
      makeTask({ id: "1", status: "completed" }),
      makeTask({ id: "2", status: "in_progress" }),
    ];
    const summary = buildCaseSummary(caseData, tasks);

    expect(summary.id).toBe("case-1");
    expect(summary.reference).toBe("REF-001");
    expect(summary.type).toBe("purchase");
    expect(summary.status).toBe("in_progress");
    expect(summary.propertyAddress).toBe("10 Downing Street, London, SW1A 2AA");
    expect(summary.price).toBe(500000);
    expect(summary.createdDate).toBe("2026-01-01T00:00:00Z");
    expect(summary.targetCompletionDate).toBe("2026-06-01T00:00:00Z");
    expect(summary.currentStage).toBe("legal_review");
    expect(summary.overallProgress).toBe(50);
    expect(summary.tasksCompleted).toBe(1);
    expect(summary.tasksTotal).toBe(2);
  });

  it("handles empty tasks", () => {
    const caseData = makeCaseData();
    const summary = buildCaseSummary(caseData, []);

    expect(summary.overallProgress).toBe(0);
    expect(summary.tasksCompleted).toBe(0);
    expect(summary.tasksTotal).toBe(0);
  });
});