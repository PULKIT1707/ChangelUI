import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SocialSignIn } from "../../src/components/social-sign-in";

const providers = [
  { id: "a", label: "Alpha" },
  { id: "b", label: "Beta" },
];

describe("SocialSignIn", () => {
  it("puts the last used first, locks others while pending and shows errors", async () => {
    let reject: (e: Error) => void = () => undefined;
    render(<SocialSignIn providers={providers} lastUsed="b" onSelect={() => new Promise((_, r) => (reject = r))} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons[0]).toHaveTextContent("Continue with Beta");
    expect(screen.getByText("Last used")).toBeInTheDocument();
    fireEvent.click(buttons[0]!);
    expect(screen.getByRole("button", { name: /Alpha/ })).toBeDisabled();
    await act(async () => reject(new Error("x")));
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't connect to Beta");
  });
  it("renders on the server", () => {
    expect(renderToString(<SocialSignIn providers={providers} />)).toContain("Continue with Alpha");
  });
});
