import { fireEvent, render, screen, within } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SocialPost, tokenizePost } from "../../src/components/social-post";

describe("SocialPost", () => {
  it("picks out links, mentions and hashtags but not emails or URL fragments", () => {
    expect(tokenizePost("Thanks @ada.dev! Mail me at me@site.com, see https://ex.com/a#b. #ship #42")).toEqual([
      { kind: "text", value: "Thanks " },
      { kind: "mention", value: "ada.dev" },
      { kind: "text", value: "! Mail me at me@site.com, see " },
      { kind: "url", value: "https://ex.com/a#b" },
      { kind: "text", value: ". " },
      { kind: "tag", value: "ship" },
      { kind: "text", value: " #42" },
    ]);
  });

  it("renders a named article with a verified mark, links, counts and media, and forwards the ref (a11y)", () => {
    const ref = createRef<HTMLElement>();
    const onMediaClick = vi.fn();
    render(
      <SocialPost
        ref={ref}
        className="max-w-md"
        author={{ name: "Ada Park", handle: "adapark", verified: true }}
        text="Shipped it with @lee. Notes: https://example.com/notes #launch"
        createdAt="2026-11-12T12:00:00Z"
        stats={{ replies: 12, likes: 12_480 }}
        media={[
          { src: "a.png", alt: "First" },
          { src: "b.png", alt: "Second" },
        ]}
        onMediaClick={onMediaClick}
        mentionHref={(h) => `/u/${h}`}
        href="https://example.com/p/1"
      />,
    );
    const article = screen.getByRole("article", { name: "Ada Park" });
    expect(ref.current).toBe(article);
    expect(article.className).toContain("max-w-md");
    expect(screen.getByRole("img", { name: "Verified account" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "@lee" })).toHaveAttribute("href", "/u/lee");
    expect(screen.getByRole("link", { name: "example.com/notes" })).toHaveAttribute("rel", "noopener noreferrer nofollow ugc");
    expect(screen.getByText("#launch").tagName).toBe("SPAN");
    const counts = screen.getByRole("list", { name: "Engagement" });
    expect(within(counts).getByText("12.5K likes")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Second" }));
    expect(onMediaClick).toHaveBeenCalledWith(1);
    expect(screen.getByRole("link", { name: "View post" })).toHaveAttribute("href", "https://example.com/p/1");
    expect(article.querySelector("time")).toHaveAttribute("dateTime", "2026-11-12T12:00:00.000Z");
  });

  it("adds a +N tile when there are more than four images", () => {
    const media = Array.from({ length: 6 }, (_, i) => ({ src: `${i}.png`, alt: `Photo ${i + 1}` }));
    render(<SocialPost author={{ name: "Trail Notes" }} text="Photos" media={media} />);
    expect(screen.getAllByRole("img", { name: /Photo/ })).toHaveLength(4);
    expect(screen.getByText("+2 more")).toBeInTheDocument();
  });

  it("renders on the server with an absolute date", () => {
    const html = renderToString(<SocialPost author={{ name: "Server" }} text="Hello #ssr" createdAt="2026-01-05T09:00:00Z" />);
    expect(html).toContain("Jan 5, 2026");
    expect(html).toContain("#ssr");
  });
});
