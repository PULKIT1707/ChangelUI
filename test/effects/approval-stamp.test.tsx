import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ApprovalStamp } from "../../src/effects/approval-stamp";

describe("ApprovalStamp", () => {
  it("shows the stamp over its document and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <ApprovalStamp ref={ref} label="Paid" sublabel="Nov 12" className="mt-4">
        <p>Invoice</p>
      </ApprovalStamp>,
    );
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current).toHaveAttribute("data-state", "stamped");
    expect(container.querySelector("[data-stamp]")).toHaveTextContent("PaidNov 12");
    expect(screen.getByText("Invoice")).toBeVisible();
  });
  it("announces a new stamp but not the initial state", () => {
    const { rerender } = render(<ApprovalStamp stamped={false} label="Approved" />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("");
    rerender(<ApprovalStamp stamped label="Approved" sublabel="by Mo" />);
    expect(status).toHaveTextContent("Approved, by Mo");
  });
  it("renders on the server", () => {
    expect(renderToString(<ApprovalStamp label="Void" tone="danger" />)).toContain("Void");
  });
});
