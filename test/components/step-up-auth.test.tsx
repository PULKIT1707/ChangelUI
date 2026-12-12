import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { StepUpAuth } from "../../src/components/step-up-auth";

describe("StepUpAuth", () => {
  it("shows an error for a wrong password, then unlocks the children", async () => {
    const ref = createRef<HTMLDivElement>();
    const onVerified = vi.fn();
    render(
      <StepUpAuth ref={ref} className="mt-4" onVerify={(pw) => pw === "hunter2"} onVerified={onVerified}>
        <button type="button">Delete org</button>
      </StepUpAuth>,
    );
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.queryByRole("button", { name: "Delete org" })).toBeNull();
    const input = screen.getByLabelText("Password");
    fireEvent.change(input, { target: { value: "nope" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("isn't right");
    expect(input).toHaveAttribute("aria-invalid", "true");
    fireEvent.change(input, { target: { value: "hunter2" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    expect(await screen.findByRole("button", { name: "Delete org" })).toBeInTheDocument();
    expect(onVerified).toHaveBeenCalledOnce();
    expect(screen.getByRole("heading", { name: /Verified for 10:00/ })).toBeInTheDocument();
  });

  it("names the form by its title and offers a passkey (a11y)", () => {
    render(<StepUpAuth onVerify={() => true} onPasskey={() => true} description="Needed to delete." />);
    expect(screen.getByRole("form", { name: "Confirm it's you" })).toHaveAccessibleDescription("Needed to delete.");
    expect(screen.getByRole("button", { name: "Use a passkey" })).toBeInTheDocument();
  });

  it("renders on the server locked", () => {
    expect(renderToString(<StepUpAuth onVerify={() => true}>Secret</StepUpAuth>)).not.toContain("Secret");
  });
});
