import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { NpsSurvey } from "../../src/components/nps-survey";
describe("NpsSurvey", () => {
  it("picks with keys, adapts the follow-up and submits", async () => {
    const ref = createRef<HTMLDivElement>();
    const onSubmit = vi.fn();
    render(<NpsSurvey ref={ref} className="mt-4" onSubmit={onSubmit} />);
    expect(ref.current?.className).toContain("mt-4");
    const zero = screen.getByRole("radio", { name: "0, Not likely" });
    zero.focus();
    fireEvent.keyDown(zero, { key: "8" });
    expect(screen.getByRole("radio", { name: "8" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "8" })).toHaveFocus();
    expect(screen.getByLabelText("What would make it a 10 for you?")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("radio", { name: "8" }), { key: "ArrowRight" });
    fireEvent.change(screen.getByLabelText(/What do you love most/), { target: { value: " Speed " } });
    fireEvent.click(screen.getByRole("button", { name: "Send feedback" }));
    expect(onSubmit).toHaveBeenCalledWith({ score: 9, band: "promoter", comment: "Speed" });
    expect(await screen.findByRole("status")).toHaveTextContent("Thanks for the feedback");
  });
  it("renders on the server", () => {
    expect(renderToString(<NpsSurvey />)).toContain("radiogroup");
  });
});
