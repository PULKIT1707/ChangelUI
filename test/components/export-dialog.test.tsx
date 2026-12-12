import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ExportDialog, type ExportColumn } from "../../src/components/export-dialog";

const columns: ExportColumn[] = [
  { id: "id", label: "Order ID", required: true },
  { id: "customer", label: "Customer" },
  { id: "notes", label: "Notes", defaultSelected: false },
];
const ranges = [
  { value: "all", label: "All rows", rows: 1200 },
  { value: "filtered", label: "Filtered", rows: 40 },
];

describe("ExportDialog", () => {
  it("opens a named dialog with an estimate and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ExportDialog ref={ref} defaultOpen columns={columns} ranges={ranges} onExport={() => {}} />);
    const dialog = screen.getByRole("dialog", { name: "Export data" });
    expect(ref.current).toBe(dialog);
    expect(dialog).toHaveAttribute("data-phase", "form");
    expect(screen.getByText("1,200 rows × 2 columns")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /Filtered/ }));
    expect(screen.getByText("40 rows × 2 columns")).toBeInTheDocument();
  });
  it("runs, reports progress and offers the download (a11y)", async () => {
    let finish: (v: string) => void = () => {};
    const onExport = vi.fn((_o, c: { progress: (f: number) => void }) => {
      c.progress(0.5);
      return new Promise<string>((r) => (finish = r));
    });
    render(<ExportDialog defaultOpen columns={columns} ranges={ranges} onExport={onExport} filename="orders" />);
    fireEvent.click(screen.getByRole("button", { name: "Export CSV" }));
    expect(onExport).toHaveBeenCalledWith(
      { format: "csv", range: "all", columns: ["id", "customer"], rows: 1200 },
      expect.anything(),
    );
    expect(await screen.findByRole("progressbar")).toBeInTheDocument();
    await act(async () => finish("https://example.com/orders.csv"));
    const link = await screen.findByRole("link", { name: "Download" });
    expect(link).toHaveAttribute("download", "orders.csv");
  });
  it("cancels back to the form", async () => {
    render(<ExportDialog defaultOpen columns={columns} onExport={() => new Promise(() => {})} />);
    fireEvent.click(screen.getByRole("button", { name: "Export CSV" }));
    fireEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(await screen.findByText("Export canceled")).toBeInTheDocument();
  });
  it("renders the trigger on the server", () => {
    expect(renderToString(<ExportDialog columns={columns} onExport={() => {}} />)).toContain("Export");
  });
});
