import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { InviteMembers, parseInviteList } from "../../src/components/invite-members";
const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
describe("InviteMembers", () => {
  it("parses pasted lists with names", () => {
    expect(parseInviteList('Ana Ruiz <ana@x.dev>, ben@x.dev\nc@x.dev; "Dee" <dee@x.dev>')).toEqual([
      { email: "ana@x.dev", name: "Ana Ruiz" },
      { email: "dee@x.dev", name: "Dee" },
      { email: "ben@x.dev" },
      { email: "c@x.dev" },
    ]);
  });
  it("forwards the ref and className, labels the field (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<InviteMembers ref={ref} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("textbox", { name: "Invite teammates" })).toBeInTheDocument();
  });
  it("flags problems per address and only sends the valid rows", () => {
    const onInvite = vi.fn();
    wrap(
      <InviteMembers
        defaultValue="new@acme.dev, maya@acme.dev, bad, sam@acme.dev, new@acme.dev, out@else.io"
        members={["maya@acme.dev"]}
        defaultPending={[{ email: "sam@acme.dev", role: "member" }]}
        domain="acme.dev"
        onInvite={onInvite}
      />,
    );
    expect(screen.getByText("Already a member")).toBeInTheDocument();
    expect(screen.getByText("Not a valid email")).toBeInTheDocument();
    expect(screen.getByText("Already invited")).toBeInTheDocument();
    expect(screen.getByText("Listed twice")).toBeInTheDocument();
    expect(screen.getByText("External: outside acme.dev")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Role for out@else.io" }), { target: { value: "viewer" } });
    fireEvent.click(screen.getByRole("button", { name: "Send 2 invites" }));
    expect(onInvite).toHaveBeenCalledWith([
      { email: "new@acme.dev", role: "member" },
      { email: "out@else.io", role: "viewer" },
    ]);
    expect(screen.getByRole("button", { name: "Revoke invite for out@else.io" })).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<InviteMembers />)).toContain("Invite teammates");
  });
});
