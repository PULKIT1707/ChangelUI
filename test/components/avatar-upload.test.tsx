import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AvatarUpload } from "../../src/components/avatar-upload";
describe("AvatarUpload", () => {
  it("shows initials, a labelled upload button and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<AvatarUpload ref={ref} name="Rae Lin" className="mt-2" />);
    expect(ref.current?.className).toContain("mt-2");
    expect(screen.getByRole("button", { name: "Upload profile photo for Rae Lin" })).toHaveTextContent("RL");
  });
  it("rejects files that are too large or the wrong type (a11y alert)", () => {
    const onFileChange = vi.fn();
    const { container } = render(<AvatarUpload onFileChange={onFileChange} maxSizeMb={1} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["x"], "notes.txt", { type: "text/plain" })] } });
    expect(screen.getByRole("alert")).toHaveTextContent("isn't supported");
    const big = new File([new Uint8Array(2 * 1024 * 1024)], "big.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [big] } });
    expect(screen.getByRole("alert")).toHaveTextContent("The limit is 1 MB");
    expect(onFileChange).not.toHaveBeenCalled();
  });
  it("renders on the server", () => {
    expect(renderToString(<AvatarUpload name="Server Side" />)).toContain("SS");
  });
});
