import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ToolApproval } from "../../src/components/tool-approval";

describe("ToolApproval", () => {
  it("shows args, records a decision and undoes it", () => {
    const ref = createRef<HTMLDivElement>();
    const onDecisionChange = vi.fn();
    render(<ToolApproval ref={ref} className="mt-4" tool="send_email" args={{ to: "a@b.co" }} onDecisionChange={onDecisionChange} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText('"a@b.co"')).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Allow once" }));
    expect(onDecisionChange).toHaveBeenLastCalledWith("once");
    expect(screen.getByText("Allowed once")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onDecisionChange).toHaveBeenLastCalledWith("pending");
  });

  it("hides always-allow for destructive tools and is a labelled group (a11y)", () => {
    render(<ToolApproval tool="drop_table" risk="destructive" />);
    expect(screen.getByRole("group", { name: "drop_table" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Always allow/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Run once" })).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(renderToString(<ToolApproval tool="search" risk="read" defaultDecision="always" />)).toContain("Always allowed for this chat");
  });
});
