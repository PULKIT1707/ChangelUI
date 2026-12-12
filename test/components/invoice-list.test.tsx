import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { InvoiceList } from "../../src/components/invoice-list";
const now = new Date(Date.UTC(2024, 5, 10, 12));
const invoices = [
  { id: "1", number: "INV-1", date: "2024-05-01", due: "2024-06-05T12:00:00Z", amount: 50, status: "open" as const },
  { id: "2", number: "INV-2", date: "2024-06-01", due: "2024-06-12T12:00:00Z", amount: 20, status: "open" as const },
  { id: "3", number: "INV-3", date: "2024-04-01", amount: 30, status: "paid" as const },
];
describe("InvoiceList", () => {
  it("flags overdue invoices and totals the outstanding balance", () => {
    const ref = createRef<HTMLDivElement>();
    const onPay = vi.fn();
    render(<InvoiceList ref={ref} invoices={invoices} now={now} locale="en-US" onPay={onPay} />);
    expect(screen.getByText("$70.00")).toBeInTheDocument();
    expect(screen.getByText("Overdue by 5 days")).toBeInTheDocument();
    expect(screen.getByText("Due in 2 days")).toBeInTheDocument();
    expect(ref.current?.querySelector("[data-status=overdue]")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Pay INV-1/ }));
    expect(onPay).toHaveBeenCalledWith(invoices[0]);
  });
  it("renders on the server", () => {
    expect(renderToString(<InvoiceList invoices={invoices} />)).toContain("INV-3");
  });
});
