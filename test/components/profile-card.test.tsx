import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProfileCard } from "../../src/components/profile-card";

describe("ProfileCard", () => {
  it("names the card after the person and lists stats", () => {
    const ref = createRef<HTMLElement>();
    render(<ProfileCard ref={ref} name="Ana Souza" subtitle="Designer" stats={[{ label: "Projects", value: 12 }]} />);
    expect(screen.getByRole("article", { name: "Ana Souza" })).toBe(ref.current);
    expect(screen.getByText("Projects")).toBeInTheDocument();
  });
  it("shows a busy skeleton while loading", () => {
    render(<ProfileCard loading />);
    expect(screen.getByRole("article", { name: "Loading profile" })).toHaveAttribute("aria-busy", "true");
  });
  it("renders on the server without the clock", () => {
    expect(renderToString(<ProfileCard name="Jo" timeZone="Asia/Tokyo" />)).toContain("Local time loading");
  });
});
