import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RenameDialog } from "../../src/components/rename-dialog";

describe("RenameDialog", () => {
  it("validates duplicates and submits a new name", async () => {
    const onSubmit = vi.fn();
    render(<RenameDialog defaultOpen value="a.txt" existingNames={["a.txt", "b.txt"]} onSubmit={onSubmit} />);
    const input = screen.getByLabelText("Name");
    expect(screen.getByRole("button", { name: "Rename" })).toBeDisabled();
    fireEvent.change(input, { target: { value: "b.txt" } });
    expect(input).toHaveAttribute("aria-invalid", "true");
    fireEvent.change(input, { target: { value: "c.md" } });
    expect(await screen.findByText(/may stop the file opening/)).toBeInTheDocument();
    fireEvent.submit(input.closest("form")!);
    expect(onSubmit).toHaveBeenCalledWith("c.md");
  });
});
