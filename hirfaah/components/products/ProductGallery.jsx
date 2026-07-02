"use client";

import { useState } from "react";
import Image from "next/image";
import { FiShoppingBag } from "react-icons/fi";

export default function ProductGallery({ images, name }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex];

  return (
    <div>
      <div className="relative aspect-square w-full overflow-hidden border border-border bg-primary/5">
        {activeImage?.url ? (
          <Image
            src={activeImage.url}
            alt={name}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiShoppingBag size={48} className="text-muted" />
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-3">
          {images.map((image, index) => (
            <button
              key={image.url || index}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`relative aspect-square overflow-hidden border bg-primary/5 transition ${
                index === activeIndex ? "border-primary" : "border-border hover:border-primary/50"
              }`}
            >
              <Image
                src={image.url}
                alt={`${name} ${index + 1}`}
                fill
                sizes="(max-width: 1024px) 20vw, 10vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
