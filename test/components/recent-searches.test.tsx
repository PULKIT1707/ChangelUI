import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { RecentSearches } from "../../src/components/recent-searches";

describe("RecentSearches", () => {
  it("shows recents on focus, searches, and removes items", () => {
    const onSearch = vi.fn();
    const onRecentChange = vi.fn();
    render(<RecentSearches defaultRecent={["shoes", "jacket"]} onSearch={onSearch} onRecentChange={onRecentChange} />);
    const box = screen.getByRole("combobox");
    fireEvent.focus(box);
    expect(screen.getAllByRole("option")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Remove jacket from recent searches" }));
    expect(onRecentChange).toHaveBeenLastCalledWith(["shoes"]);
    fireEvent.change(box, { target: { value: "socks" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onSearch).toHaveBeenCalledWith("socks");
    expect(onRecentChange).toHaveBeenLastCalledWith(["socks", "shoes"]);
  });
  it("renders on the server", () => {
    expect(renderToString(<RecentSearches placeholder="Find" />)).toContain("Find");
  });
});
