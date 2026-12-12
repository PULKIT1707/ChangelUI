import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PriceTag } from "../../src/components/price-tag";
describe("PriceTag", () => {
  it("reads as one sentence with the sale and period, and forwards the ref", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<PriceTag ref={ref} amount={16} compareAt={20} period="month" className="x" />);
    expect(screen.getByText("Now $16, was $20, per month")).toHaveClass("sr-only");
    expect(ref.current).toHaveAttribute("data-sale");
    expect(ref.current?.className).toContain("x");
    expect(ref.current).toHaveTextContent("-20%");
  });
  it("shows Free and amount discounts", () => {
    render(<PriceTag amount={0} />);
    expect(screen.getByText("Free", { selector: ".sr-only" })).toBeInTheDocument();
    const { container } = render(<PriceTag amount={12.5} compareAt={15} discount="amount" />);
    expect(container).toHaveTextContent("Save $2.50");
  });
  it("renders on the server", () => {
    expect(renderToString(<PriceTag amount={9.99} currency="EUR" locale="de-DE" />)).toContain("9,99");
  });
});
