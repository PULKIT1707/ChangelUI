import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { FeatureFlags } from "../../src/components/feature-flags";

const envs = [
  { id: "dev", label: "Dev" },
  { id: "prod", label: "Production", protected: true },
];
const flags = [{ key: "beta", name: "Beta", enabled: { dev: false, prod: false }, rollout: 20 }];

describe("FeatureFlags", () => {
  it("forwards the ref, merges className and toggles unprotected flags", () => {
    const ref = createRef<HTMLDivElement>();
    const onFlagsChange = vi.fn();
    render(<FeatureFlags ref={ref} environments={envs} defaultFlags={flags} onFlagsChange={onFlagsChange} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("switch", { name: "Beta in Dev" }));
    expect(onFlagsChange).toHaveBeenLastCalledWith([{ ...flags[0], enabled: { dev: true, prod: false } }], { type: "toggle", key: "beta", environment: "dev", enabled: true });
  });

  it("asks before changing a protected environment (a11y)", () => {
    const onFlagsChange = vi.fn();
    render(<FeatureFlags environments={envs} defaultFlags={flags} onFlagsChange={onFlagsChange} />);
    fireEvent.click(screen.getByRole("switch", { name: "Beta in Production" }));
    expect(onFlagsChange).not.toHaveBeenCalled();
    const dialog = screen.getByRole("alertdialog", { name: "Confirm change in Production" });
    expect(dialog).toHaveTextContent("20% of live users");
    fireEvent.click(screen.getByRole("button", { name: "Turn on in Production" }));
    expect(onFlagsChange).toHaveBeenCalledWith(expect.any(Array), { type: "toggle", key: "beta", environment: "prod", enabled: true });
  });

  it("renders on the server", () => {
    expect(renderToString(<FeatureFlags environments={envs} defaultFlags={flags} />)).toContain("20% of users");
  });
});
