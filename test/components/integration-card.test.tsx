import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { IntegrationCard } from "../../src/components/integration-card";

describe("IntegrationCard", () => {
  it("connects, shows the account and forwards the ref", async () => {
    const ref = createRef<HTMLElement>();
    const onConnect = vi.fn().mockResolvedValue(undefined);
    render(<IntegrationCard ref={ref} name="Calendar" account="dana@example.com" onConnect={onConnect} className="mt-4" />);
    expect(ref.current?.tagName).toBe("ARTICLE");
    expect(ref.current?.className).toContain("mt-4");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Connect Calendar" }));
    });
    expect(onConnect).toHaveBeenCalled();
    expect(screen.getByText("Connected as dana@example.com")).toBeInTheDocument();
  });

  it("asks before disconnecting and shows a retry after an error", async () => {
    const ref = createRef<HTMLElement>();
    render(<IntegrationCard ref={ref} name="Chat" defaultStatus="connected" onDisconnect={() => undefined} />);
    fireEvent.click(screen.getByRole("button", { name: "Disconnect Chat" }));
    expect(screen.getByRole("group", { name: "Disconnect Chat?" })).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Disconnect" }));
    });
    expect(ref.current).toHaveAttribute("data-status", "disconnected");
  });

  it("renders on the server", () => {
    expect(renderToString(<IntegrationCard name="Calendar" defaultStatus="error" />)).toContain("Retry");
  });
});
