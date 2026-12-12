import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { KeyValueEditor, parseEnv } from "../../src/components/key-value-editor";
const rows = [
  { id: "a", key: "API_URL", value: "https://example.com" },
  { id: "b", key: "API_URL", value: "dup" },
  { id: "c", key: "STRIPE_SECRET", value: "sk_live" },
];
describe("KeyValueEditor", () => {
  it("forwards the ref and flags duplicates (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    render(<KeyValueEditor ref={ref} className="mt-4" defaultValue={rows} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getAllByText("Duplicate key")).toHaveLength(2);
    expect(screen.getByLabelText("Key 2")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Value 3 (STRIPE_SECRET)")).toHaveAttribute("type", "password");
  });
  it("splits a pasted .env into rows", () => {
    render(<KeyValueEditor defaultValue={[{ id: "x", key: "", value: "" }]} />);
    fireEvent.paste(screen.getByLabelText("Key 1"), {
      clipboardData: { getData: () => "# comment\nexport A=1\nB=\"two words\"\n" },
    });
    expect(screen.getByLabelText("Key 2")).toHaveValue("B");
    expect(screen.getByLabelText("Value 2 (B)")).toHaveValue("two words");
  });
  it("parseEnv strips quotes and inline comments", () => {
    expect(parseEnv("A='x'\nB=y # note\nbad")).toEqual([
      { key: "A", value: "x" },
      { key: "B", value: "y" },
    ]);
  });
  it("renders on the server", () => {
    expect(renderToString(<KeyValueEditor defaultValue={rows} />)).toContain("API_URL");
  });
});
