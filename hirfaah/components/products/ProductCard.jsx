"use client";

import Link from "next/link";
import { FiShoppingBag, FiShoppingCart, FiZap } from "react-icons/fi";
import { useCart } from "@/context/CartContext";

export default function ProductCard({ product }) {
  const { addToCart, buyNow } = useCart();
  const image = product.images?.[0]?.url;

  return (
    <div className="group flex flex-col overflow-hidden border border-border bg-white transition hover:border-primary">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative h-44 w-full overflow-hidden bg-primary/10">
          {image ? (
            <img
              src={image}
              alt={product.name}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <FiShoppingBag size={28} className="text-text" />
            </div>
          )}
        </div>

        <div className="p-4 pb-2">
          <h3 className="truncate text-base font-semibold text-text">
            {product.name}
          </h3>
          <p className="mt-1 text-sm font-medium text-secondary">
            {product.price} EGP
          </p>
        </div>
      </Link>

      <div className="mt-auto flex gap-2 p-4 pt-2">
        <button
          onClick={() => addToCart(product)}
          className="flex flex-1 items-center justify-center gap-1.5 border border-border py-2 text-xs font-medium text-text transition hover:border-primary hover:text-primary"
        >
          <FiShoppingCart size={14} />
          Add to Cart
        </button>

        <button
          onClick={() => buyNow(product)}
          className="flex flex-1 items-center justify-center gap-1.5 bg-primary py-2 text-xs font-semibold text-white transition hover:opacity-90"
        >
          <FiZap size={14} />
          Buy Now
        </button>
      </div>
    </div>
  );
}
