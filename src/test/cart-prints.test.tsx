import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CartProvider, useCart } from "@/lib/cart";

function CartProbe() {
  const { items, add, open } = useCart();
  const item = {
    productId: "naruto-white",
    name: "Naruto",
    color: "white" as const,
    size: "M",
    image: "art.jpg",
  };
  return (
    <>
      <button onClick={() => add({ ...item, printSize: "Small" })}>Small</button>
      <button onClick={() => add({ ...item, printSize: "Medium" })}>Medium</button>
      <button onClick={() => add({ ...item, printSize: "Small" }, { openCart: false })}>
        Buy Now
      </button>
      <output data-testid="open">{String(open)}</output>
      <output data-testid="items">
        {JSON.stringify(items.map((i) => ({ printSize: i.printSize, qty: i.qty })))}
      </output>
    </>
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});
describe("print variants in cart", () => {
  it("adds a Buy Now selection without opening the cart and keeps existing items", () => {
    render(
      <CartProvider>
        <CartProbe />
      </CartProvider>,
    );
    fireEvent.click(screen.getByText("Medium"));
    expect(screen.getByTestId("open").textContent).toBe("true");
    fireEvent.click(screen.getByText("Buy Now"));
    expect(screen.getByTestId("open").textContent).toBe("false");
    expect(JSON.parse(screen.getByTestId("items").textContent ?? "[]")).toEqual([
      { printSize: "Medium", qty: 1 },
      { printSize: "Small", qty: 1 },
    ]);
  });
  it("keeps different print sizes separate and merges matching choices", () => {
    localStorage.clear();
    render(
      <CartProvider>
        <CartProbe />
      </CartProvider>,
    );
    fireEvent.click(screen.getByText("Small"));
    fireEvent.click(screen.getByText("Medium"));
    fireEvent.click(screen.getByText("Small"));
    expect(JSON.parse(screen.getByTestId("items").textContent ?? "[]")).toEqual([
      { printSize: "Small", qty: 2 },
      { printSize: "Medium", qty: 1 },
    ]);
  });
});
