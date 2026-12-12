import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { IpAllowlist, parseCidr } from "../../src/components/ip-allowlist";

describe("IpAllowlist", () => {
  it("adds a corrected block and refuses one already covered", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<IpAllowlist ref={ref} className="mt-4" onValueChange={onValueChange} defaultValue={[{ id: "a", cidr: "10.0.0.0/8" }]} />);
    expect(ref.current?.className).toContain("mt-4");
    const input = screen.getByLabelText("Allowed IP addresses");
    fireEvent.change(input, { target: { value: "203.0.113.9/24" } });
    expect(screen.getByText(/Saved as 203.0.113.0\/24/)).toBeInTheDocument();
    fireEvent.submit(input.closest("form")!);
    expect(onValueChange).toHaveBeenLastCalledWith([expect.objectContaining({ cidr: "10.0.0.0/8" }), expect.objectContaining({ cidr: "203.0.113.0/24" })]);
    fireEvent.change(input, { target: { value: "10.2.3.4" } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByText("Already covered by 10.0.0.0/8")).toBeInTheDocument();
  });

  it("names remove buttons and announces changes (a11y)", () => {
    render(<IpAllowlist defaultValue={[{ id: "a", cidr: "192.0.2.1/32" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove 192.0.2.1/32" }));
    expect(screen.getByRole("status")).toHaveTextContent("Removed 192.0.2.1/32");
  });

  it("parses blocks and renders on the server", () => {
    expect(parseCidr("192.168.1.77/30")).toMatchObject({ cidr: "192.168.1.76/30", first: "192.168.1.76", last: "192.168.1.79", count: 4, corrected: true });
    expect(parseCidr("300.1.1.1")).toHaveProperty("error");
    expect(renderToString(<IpAllowlist defaultValue={[{ id: "a", cidr: "0.0.0.0/0" }]} />)).toContain("Any address");
  });
});
