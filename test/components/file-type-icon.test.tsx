import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FileTypeIcon } from "../../src/components/file-type-icon";

describe("FileTypeIcon", () => {
  it("reads extensions, file names and MIME types", () => {
    const ref = createRef<SVGSVGElement>();
    render(
      <>
        <FileTypeIcon ref={ref} type="Q3 report.PDF" className="mt-4" />
        <FileTypeIcon type="text/csv" />
        <FileTypeIcon type="weird" />
      </>,
    );
    expect(ref.current).toHaveAttribute("data-family", "pdf");
    expect(ref.current?.getAttribute("class")).toContain("mt-4");
    expect(screen.getByRole("img", { name: "PDF file" })).toBe(ref.current);
    expect(screen.getByRole("img", { name: "CSV file" })).toHaveAttribute("data-tone", "success");
    expect(screen.getByRole("img", { name: "WEIR file" })).toHaveAttribute("data-family", "other");
  });

  it("can be decorative", () => {
    const ref = createRef<SVGSVGElement>();
    render(<FileTypeIcon ref={ref} type="zip" label="" />);
    expect(ref.current).toHaveAttribute("aria-hidden", "true");
  });

  it("renders on the server", () => {
    expect(renderToString(<FileTypeIcon type="docx" />)).toContain("DOCX");
  });
});
