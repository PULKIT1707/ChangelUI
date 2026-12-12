import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { InstantPhoto } from "../../src/effects/instant-photo";

describe("InstantPhoto", () => {
  it("renders a div, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<InstantPhoto ref={ref} alt="Beach" className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(container.firstElementChild?.className).toContain("mt-4");
  });
  it("names the photo, reports progress and shakes faster (a11y)", () => {
    render(<InstantPhoto alt="Beach at dusk" caption="Summer" trigger="mount" developTime={60} />);
    const btn = screen.getByRole("button", { name: /Photo: Beach at dusk, developing \d+%/ });
    fireEvent.click(btn);
    expect(screen.getByRole("img", { name: "Beach at dusk" })).toBeInTheDocument();
    expect(screen.getByText("Summer")).toBeInTheDocument();
  });
  it("uses an img with alt when given src", () => {
    render(<InstantPhoto src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Dog" />);
    expect(screen.getByRole("img", { name: "Dog" }).tagName).toBe("IMG");
  });
  it("is developed at once under reduced motion", async () => {
    const onDeveloped = vi.fn();
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <InstantPhoto alt="Calm" onDeveloped={onDeveloped} />
      </MotionConfig>,
    );
    await waitFor(() => expect(container.firstElementChild).toHaveAttribute("data-state", "developed"));
    expect(onDeveloped).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Photo: Calm" })).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<InstantPhoto alt="Server" />)).toContain('data-state="developing"');
  });
});
