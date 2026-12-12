import { act, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { FlyTarget, FlyToCart, useFlyToCart } from "../../src/effects/fly-to-cart";

function Shop() {
  const fly = useFlyToCart();
  const [count, setCount] = useState(0);
  return (
    <>
      <FlyTarget count={count} label="Cart">
        <button type="button">Cart</button>
      </FlyTarget>
      <img alt="Mug" src="/mug.jpg" data-testid="mug" />
      <button
        type="button"
        onClick={() => {
          void fly(document.querySelector("[data-testid=mug]")).then(() => setCount((c) => c + 1));
        }}
      >
        Add to cart
      </button>
    </>
  );
}

describe("FlyToCart", () => {
  it("renders a contents wrapper, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <FlyToCart ref={ref} className="grid">
        <p>Shop</p>
      </FlyToCart>,
    );
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-pui-fly-to-cart");
    expect(root?.className).toContain("grid");
  });

  it("lands, bumps the badge and announces the new count (a11y)", async () => {
    render(
      <MotionConfig reducedMotion="always">
        <FlyToCart>
          <Shop />
        </FlyToCart>
      </MotionConfig>,
    );
    expect(screen.getByRole("button", { name: "Cart" })).toBeVisible();
    await act(async () => {
      screen.getByRole("button", { name: "Add to cart" }).click();
    });
    expect(document.querySelector("[data-pui-fly-badge]")).toHaveTextContent("1");
    expect(screen.getByRole("status")).toHaveTextContent("Cart: 1 item");
  });

  it("resolves at once outside a provider", async () => {
    const landed = vi.fn();
    function Probe() {
      const fly = useFlyToCart();
      return (
        <button type="button" onClick={() => void fly(null).then(landed)}>
          Fly
        </button>
      );
    }
    render(<Probe />);
    await act(async () => {
      screen.getByRole("button", { name: "Fly" }).click();
    });
    expect(landed).toHaveBeenCalledOnce();
  });

  it("renders on the server without the flight layer", () => {
    const html = renderToString(
      <FlyToCart>
        <FlyTarget count={2}>
          <span>Cart</span>
        </FlyTarget>
      </FlyToCart>,
    );
    expect(html).toContain('data-pui-fly-target="cart"');
    expect(html).toContain("2");
  });
});
