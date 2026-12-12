import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { autoMapColumns, CsvMapper } from "../../src/components/csv-mapper";

const columns = ["Full Name", "E-mail", "Phone #"];
const fields = [
  { key: "name", label: "Name", required: true },
  { key: "email", label: "Email", required: true, aliases: ["e-mail"] },
  { key: "company", label: "Company" },
];

describe("CsvMapper", () => {
  it("auto-maps headers, forwards the ref and merges className", () => {
    expect(autoMapColumns(columns, fields)).toEqual({ name: "Full Name", email: "E-mail", company: null });
    const ref = createRef<HTMLDivElement>();
    render(<CsvMapper ref={ref} columns={columns} fields={fields} rows={[["Ada", "ada@example.com", "1"]]} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("status")).toHaveTextContent("Ready to import");
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
  });

  it("flags missing required fields on labelled selects (a11y)", () => {
    const onValueChange = vi.fn();
    render(<CsvMapper columns={columns} fields={fields} onValueChange={onValueChange} />);
    const select = screen.getByLabelText(/Email/);
    fireEvent.change(select, { target: { value: "" } });
    expect(onValueChange).toHaveBeenCalledWith({ name: "Full Name", email: null, company: null });
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("status")).toHaveTextContent("1 required field missing");
  });

  it("renders on the server", () => {
    expect(renderToString(<CsvMapper columns={columns} fields={fields} />)).toContain("Column mapping");
  });
});
