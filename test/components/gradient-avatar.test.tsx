import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GradientAvatar, gradientAvatarColors } from "../../src/components/gradient-avatar";

describe("GradientAvatar", () => {
  it("is an image named after the person, with initials and a forwarded ref", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<GradientAvatar ref={ref} name="Ada Lovelace" className="mt-4" />);
    const img = screen.getByRole("img", { name: "Ada Lovelace" });
    expect(ref.current).toBe(img);
    expect(img.className).toContain("mt-4");
    expect(img).toHaveTextContent("AL");
  });
  it("derives stable colors from the seed", () => {
    expect(gradientAvatarColors("ada")).toEqual(gradientAvatarColors("ada"));
    expect(gradientAvatarColors("ada").colors).not.toEqual(gradientAvatarColors("grace").colors);
  });
  it("supports custom initials, no initials and a decorative mode", () => {
    const { container, rerender } = render(<GradientAvatar name="Grace Hopper" initials="GH!" variant="ring" />);
    expect(container.textContent).toBe("GH!");
    rerender(<GradientAvatar name="Grace Hopper" initials={false} label="" variant="sunset" />);
    expect(container.textContent).toBe("");
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
  it("renders on the server", () => {
    expect(renderToString(<GradientAvatar name="Ada" />)).toContain('aria-label="Ada"');
  });
});
