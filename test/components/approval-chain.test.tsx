import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ApprovalChain, type ApprovalStep } from "../../src/components/approval-chain";

const steps: ApprovalStep[] = [
  { id: "a", name: "Ana", status: "approved" },
  { id: "b", name: "Finance", status: "pending", meta: "2 days" },
  { id: "c", name: "VP", status: "pending" },
];

describe("ApprovalChain", () => {
  it("marks the current step and reminds it", async () => {
    const ref = createRef<HTMLDivElement>();
    const onRemind = vi.fn();
    render(<ApprovalChain ref={ref} className="mt-4" steps={steps} onRemind={onRemind} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText("Finance").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("Up next")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remind Finance" }));
    expect(onRemind).toHaveBeenCalledWith("b");
    expect(await screen.findByRole("button", { name: "Reminded Finance" })).toBeInTheDocument();
  });

  it("names the list with the outcome and stops at a rejection (a11y)", () => {
    render(<ApprovalChain steps={steps.map((s) => (s.id === "b" ? { ...s, status: "rejected" as const } : s))} />);
    expect(screen.getByRole("list", { name: "Approvals: Rejected" })).toBeInTheDocument();
    expect(screen.getByText("Not reached")).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(renderToString(<ApprovalChain steps={steps} />)).toContain("1 of 3 approved");
  });
});
