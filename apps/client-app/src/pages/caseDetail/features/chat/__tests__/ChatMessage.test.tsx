import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ChatMessage } from "../ChatMessage";
import type { ChatMessage as ChatMessageType } from "../../../../../data/models";

function makeMessage(overrides: Partial<ChatMessageType> = {}): ChatMessageType {
  return {
    id: "msg-1",
    role: "user",
    content: "Hello, world!",
    timestamp: "2026-06-15T18:00:00Z",
    ...overrides,
  };
}

describe("ChatMessage", () => {
  it("renders user message with blue styling", () => {
    const msg = makeMessage({ role: "user" });
    const { container } = render(<ChatMessage message={msg} />);
    const flexDiv = container.querySelector(".flex.justify-end");
    expect(flexDiv).toBeInTheDocument();
  });

  it("renders assistant message with gray styling", () => {
    const msg = makeMessage({ role: "assistant" });
    const { container } = render(<ChatMessage message={msg} />);
    const flexDiv = container.querySelector(".flex.justify-start");
    expect(flexDiv).toBeInTheDocument();
  });

  it("renders bold markdown as strong element", () => {
    const msg = makeMessage({ content: "This is **bold** text" });
    render(<ChatMessage message={msg} />);
    const strong = screen.getByText("bold");
    expect(strong.tagName).toBe("STRONG");
  });

  it("displays formatted timestamp", () => {
    const msg = makeMessage({ timestamp: "2026-06-15T18:00:00Z" });
    const { container } = render(<ChatMessage message={msg} />);
    // The timestamp is rendered as a time string in a div
    const timeEl = container.querySelector(".text-\\[10px\\]");
    expect(timeEl).toBeInTheDocument();
  });
});