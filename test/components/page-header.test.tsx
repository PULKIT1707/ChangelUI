import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PageHeader } from "../../src/components/page-header";

describe("PageHeader", () => {
  it("renders breadcrumbs, back link and tabs", () => {
    const onTabChange = vi.fn();
    render(
      <PageHeader
        title="Project"
        breadcrumbs={[{ label: "Projects", href: "/p" }, { label: "Project" }]}
        tabs={[
          { id: "a", label: "Overview" },
          { id: "b", label: "Issues", count: 3 },
        ]}
        onTabChange={onTabChange}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Project" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Back to Projects/ })).toHaveAttribute("href", "/p");
    expect(screen.getByRole("button", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    fireEvent.click(screen.getByRole("button", { name: /Issues/ }));
    expect(onTabChange).toHaveBeenCalledWith("b");
  });
  it("renders on the server", () => {
    expect(renderToString(<PageHeader title="Server" titleAs="h2" />)).toContain("<h2");
  });
});
