import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DescriptionList } from "../../src/components/description-list";
describe("DescriptionList", () => {
  it("renders terms, values, placeholders and copy buttons", () => {
    const ref = createRef<HTMLDListElement>();
    render(
      <DescriptionList
        ref={ref}
        className="mt-4"
        items={[
          { term: "Order ID", value: "ord_1042", copyValue: "ord_1042", mono: true },
          { term: "Notes", value: "" },
        ]}
      />,
    );
    expect(ref.current?.tagName).toBe("DL");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText("Order ID").closest("dt")).not.toBeNull();
    expect(screen.getByText("—").closest("dd")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Copy Order ID" })).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<DescriptionList layout="grid" items={[{ term: "Plan", value: "Pro" }]} />)).toContain("Pro");
  });
});
