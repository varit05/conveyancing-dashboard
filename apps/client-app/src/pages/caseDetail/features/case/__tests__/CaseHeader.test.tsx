import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { CaseHeader } from "../CaseHeader";
import type { CaseData } from "../../../../../data/models/case";

// Mock Date to have a fixed "now" for consistent test results
const FIXED_NOW = "2026-06-15T12:00:00Z";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(FIXED_NOW));
});

const mockCaseData: CaseData = {
  case: {
    id: "case-1",
    reference: "REF-001",
    type: "purchase",
    status: "in_progress",
    created_at: "2026-01-01T00:00:00Z",
    target_completion_date: "2026-09-01T00:00:00Z",
    estimated_exchange_date: "2026-08-01T00:00:00Z",
    current_stage: "legal_review",
    priority: "normal",
  },
  property: {
    address: {
      line_1: "10 Downing Street",
      line_2: "Westminster",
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

const mockProgress = {
  total: 10,
  completed: 4,
  inProgress: 3,
  blocked: 1,
  percentage: 40,
};

describe("CaseHeader", () => {
  it("renders property address line 1", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    expect(screen.getByText("10 Downing Street")).toBeInTheDocument();
  });

  it("renders postcode in address", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const postcodeElements = screen.getAllByText(/SW1A 2AA/);
    expect(postcodeElements.length).toBeGreaterThan(0);
  });

  it("renders status badge", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const statusElements = screen.getAllByText("In Progress");
    expect(statusElements.length).toBeGreaterThan(0);
  });

  it("renders purchase price", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const priceElements = screen.getAllByText("£500,000");
    expect(priceElements.length).toBeGreaterThan(0);
  });

  it("shows progress percentage", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const progressElements = screen.getAllByText("40%");
    expect(progressElements.length).toBeGreaterThan(0);
  });

  it("shows target date section", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const targetElements = screen.getAllByText("Target");
    expect(targetElements.length).toBeGreaterThan(0);
  });

  it("shows handler name", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const handlerElements = screen.getAllByText("Bob Wilson");
    expect(handlerElements.length).toBeGreaterThan(0);
  });

  it("shows buyer info", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const buyerElements = screen.getAllByText(/Buyer:/);
    expect(buyerElements.length).toBeGreaterThan(0);
    const johnElements = screen.getAllByText(/John Doe/);
    expect(johnElements.length).toBeGreaterThan(0);
  });

  it("shows seller info", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const sellerElements = screen.getAllByText(/Seller:/);
    expect(sellerElements.length).toBeGreaterThan(0);
    const janeElements = screen.getAllByText(/Jane Smith/);
    expect(janeElements.length).toBeGreaterThan(0);
  });

  it("shows reference tag", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const refElements = screen.getAllByText(/Ref: REF-001/);
    expect(refElements.length).toBeGreaterThan(0);
  });

  it("shows property type tag", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const typeElements = screen.getAllByText(/semi detached/);
    expect(typeElements.length).toBeGreaterThan(0);
  });

  it("shows tenure tag", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const tenureElements = screen.getAllByText(/freehold/);
    expect(tenureElements.length).toBeGreaterThan(0);
  });

  it("shows bedrooms tag", () => {
    render(<CaseHeader caseData={mockCaseData} progress={mockProgress} />);
    const bedroomElements = screen.getAllByText(/3 Bedrooms/);
    expect(bedroomElements.length).toBeGreaterThan(0);
  });
});