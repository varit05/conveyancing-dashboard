import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { CostBreakdownChart } from "../CostBreakdownChart";
import type { Financials } from "../../../../../data/models";

const mockFinancials: Financials = {
  purchase_price: 500000,
  mortgage_amount: 400000,
  deposit: 100000,
  stamp_duty: 12500,
  legal_fees_estimate: 2000,
  search_fees_estimate: 500,
  land_registry_fee: 270,
  total_estimated_cost: 515270,
};

describe("CostBreakdownChart", () => {
  it("renders the heading", () => {
    render(<CostBreakdownChart financials={mockFinancials} />);
    expect(screen.getByRole("heading", { name: /Financial Breakdown/i })).toBeInTheDocument();
  });

  it("displays summary cards with formatted currency values", () => {
    render(<CostBreakdownChart financials={mockFinancials} />);
    
    expect(screen.getByText("Purchase Price")).toBeInTheDocument();
    expect(screen.getByText(/£500,000/)).toBeInTheDocument();

    expect(screen.getByText("Your Deposit")).toBeInTheDocument();
    expect(screen.getByText(/£100,000/)).toBeInTheDocument();

    expect(screen.getByText("Stamp Duty")).toBeInTheDocument();
    expect(screen.getByText(/£12,500/)).toBeInTheDocument();

    expect(screen.getByText("Total Estimated")).toBeInTheDocument();
    expect(screen.getByText(/£515,270/)).toBeInTheDocument();
  });

  it("renders chart sections", () => {
    render(<CostBreakdownChart financials={mockFinancials} />);
    expect(screen.getByText("Allocation")).toBeInTheDocument();
    expect(screen.getByText("Relative Scale")).toBeInTheDocument();
  });
});