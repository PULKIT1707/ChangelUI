import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ApiKeyManager, type ApiKey } from "../../src/components/api-key-manager";

const NOW = Date.UTC(2026, 5, 1);
const day = 86_400_000;
const keys: ApiKey[] = [
  { id: "k1", name: "CI deploys", prefix: "sk_live_", last4: "3f9a", scopes: ["deploy"], createdAt: NOW - 40 * day, lastUsedAt: NOW - 2 * 3_600_000 },
  { id: "k2", name: "Old script", prefix: "sk_live_", last4: "77c1", createdAt: NOW - 300 * day, lastUsedAt: NOW - 120 * day },
  { id: "k3", name: "Partner sync", prefix: "sk_live_", last4: "0b2e", createdAt: NOW - 30 * day, lastUsedAt: NOW - day, expiresAt: NOW + 5 * day },
];

describe("ApiKeyManager", () => {
  it("masks keys and flags idle and expiring ones", () => {
    const ref = createRef<HTMLElement>();
    render(<ApiKeyManager ref={ref} keys={keys} now={NOW} />);
    expect(ref.current?.tagName).toBe("SECTION");
    expect(screen.getByText("3f9a")).toBeInTheDocument();
    expect(screen.getByText("Last used 2 h ago")).toBeInTheDocument();
    expect(screen.getByText("Idle 120d")).toBeInTheDocument();
    expect(screen.getByText("Expires in 5d")).toBeInTheDocument();
    expect(screen.getByText("2 need attention")).toBeInTheDocument();
  });

  it("revokes only after the name is typed back (a11y)", async () => {
    const onRevoke = vi.fn(() => Promise.resolve());
    render(<ApiKeyManager keys={keys} now={NOW} onRevoke={onRevoke} />);
    fireEvent.click(screen.getByRole("button", { name: "Revoke Old script" }));
    const confirm = screen.getByRole("button", { name: "Revoke key" });
    expect(confirm).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox", { name: /Type Old script to confirm/ }), { target: { value: "Old script" } });
    expect(confirm).toBeEnabled();
    await act(async () => fireEvent.click(confirm));
    expect(onRevoke).toHaveBeenCalledWith(keys[1]);
    expect(screen.getByRole("status")).toHaveTextContent("Revoked “Old script”.");
  });

  it("creates a key and shows the secret once behind a saved gate", async () => {
    const created: ApiKey = { id: "k9", name: "Webhook worker", prefix: "sk_live_", last4: "wxyz", createdAt: NOW };
    const onCreate = vi.fn(() => Promise.resolve({ key: created, secret: "demo_key_abcdefghijklmnopqrstuvwxyz" }));
    const { rerender } = render(<ApiKeyManager keys={keys} now={NOW} onCreate={onCreate} scopes={[{ id: "read", label: "read" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Create key" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Create key" }).at(-1) as HTMLElement);
    expect(screen.getByText("Give the key a name, like where it's used.")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "ci deploys" } });
    expect(screen.getByText("A key named “ci deploys” already exists.")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Webhook worker" } });
    await act(async () => fireEvent.submit(screen.getByRole("textbox", { name: "Name" }).closest("form") as HTMLFormElement));
    expect(onCreate).toHaveBeenCalledWith({ name: "Webhook worker", scopes: ["read"], expiresInDays: 90 });
    rerender(<ApiKeyManager keys={[created, ...keys]} now={NOW} onCreate={onCreate} />);
    const secret = screen.getByLabelText("Secret, hidden");
    expect(secret).not.toHaveTextContent("abcdefghijklmnop");
    const hold = screen.getByRole("button", { name: "Hold to reveal the secret" });
    fireEvent.keyDown(hold, { key: " " });
    expect(screen.getByLabelText("Secret")).toHaveTextContent("demo_key_abcdefghijklmnopqrstuvwxyz");
    fireEvent.keyUp(hold, { key: " " });
    expect(screen.getByLabelText("Secret, hidden")).toBeInTheDocument();
    const done = screen.getByRole("button", { name: "Done" });
    expect(done).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(done).toBeEnabled();
  });

  it("renders on the server without relative ages", () => {
    const html = renderToString(<ApiKeyManager keys={keys} />);
    expect(html).toContain("CI deploys");
    expect(html).not.toContain("ago");
  });
});
