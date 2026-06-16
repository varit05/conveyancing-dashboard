import { describe, it, expect } from "vitest";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  daysBetween,
} from "../format";

describe("formatCurrency", () => {
  it("formats a positive amount as GBP currency", () => {
    expect(formatCurrency(1234)).toBe("£1,234");
  });

  it("formats large amounts with commas", () => {
    expect(formatCurrency(1000000)).toBe("£1,000,000");
  });
});

describe("formatDate", () => {
  it("formats an ISO date string to en-GB format", () => {
    const result = formatDate("2026-06-15");
    expect(result).toMatch(/\d{1,2} \w{3} 2026/);
  });

  it("handles different dates correctly", () => {
    const result = formatDate("2025-01-01");
    expect(result).toMatch(/1 \w{3} 2025/);
  });
});

describe("formatDateTime", () => {
  it("formats an ISO datetime string to en-GB format with time", () => {
    const result = formatDateTime("2026-06-15T18:10:00Z");
    expect(result).toMatch(/\d{1,2} \w{3} 2026, \d{2}:\d{2}/);
  });
});

describe("daysBetween", () => {
  it("returns 0 for the same date", () => {
    expect(daysBetween("2026-06-15", "2026-06-15")).toBe(0);
  });

  it("returns positive number for different dates", () => {
    expect(daysBetween("2026-06-01", "2026-06-15")).toBe(14);
  });

  it("returns positive number regardless of order", () => {
    expect(daysBetween("2026-06-15", "2026-06-01")).toBe(14);
  });

  it("handles dates across months", () => {
    expect(daysBetween("2026-05-30", "2026-06-02")).toBe(3);
  });
});
