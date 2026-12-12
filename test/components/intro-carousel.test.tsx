import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { IntroCarousel } from "../../src/components/intro-carousel";

const slides = [{ title: "Plan" }, { title: "Track" }, { title: "Ship" }];

describe("IntroCarousel", () => {
  it("moves with buttons and keys and finishes on the last slide", () => {
    const ref = createRef<HTMLElement>();
    const onFinish = vi.fn();
    render(<IntroCarousel ref={ref} slides={slides} onFinish={onFinish} />);
    expect(screen.getByRole("group", { name: "1 of 3" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { name: "Track" })).toBeInTheDocument();
    fireEvent.keyDown(ref.current!, { key: "ArrowRight" });
    expect(screen.queryByRole("button", { name: "Skip" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Get started" }));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
  it("skips to the last slide without onSkip", () => {
    render(<IntroCarousel slides={slides} />);
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect(screen.getByRole("button", { name: "Go to slide 3" })).toHaveAttribute("aria-current", "step");
  });
  it("renders on the server", () => {
    expect(renderToString(<IntroCarousel slides={slides} />)).toContain("Plan");
  });
});
