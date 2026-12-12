import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SocialProof } from "../../src/components/social-proof";

const people = ["Ana", "Ben", "Cy", "Dee", "Eli", "Fay"].map((name) => ({ name }));

describe("SocialProof", () => {
  it("shows the count, the overflow and the rating", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SocialProof ref={ref} people={people} max={3} count={12400} rating={4.8} label="teams" />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByText("12,400+")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Rated 4.8 out of 5" })).toBeInTheDocument();
    expect(ref.current?.textContent).toContain("+12K");
  });
  it("formats compact numbers", () => {
    render(<SocialProof people={people} count={2500} compact plus={false} />);
    expect(screen.getByText("2.5K")).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<SocialProof people={people} />)).toContain("people already use it");
  });
});
