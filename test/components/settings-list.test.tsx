import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SettingsList, type SettingsSection } from "../../src/components/settings-list";

const sections = (onChange: (v: boolean) => void): SettingsSection[] => [
  {
    id: "g",
    title: "General",
    rows: [
      { id: "dark", type: "switch", label: "Dark appearance", checked: false, onCheckedChange: onChange, keywords: ["theme"] },
      { id: "v", type: "value", label: "Version", value: "1.0" },
    ],
  },
];

describe("SettingsList", () => {
  it("toggles switches and filters with keywords", () => {
    const onChange = vi.fn();
    render(<SettingsList sections={sections(onChange)} searchable />);
    fireEvent.click(screen.getByRole("switch", { name: "Dark appearance" }));
    expect(onChange).toHaveBeenCalledWith(true);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "theme" } });
    expect(screen.queryByText("Version")).toBeNull();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    expect(screen.getByText(/No settings match/)).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<SettingsList sections={sections(() => undefined)} />)).toContain("General");
  });
});
