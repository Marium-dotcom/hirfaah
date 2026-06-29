"use client";

export default function ProductDetailsModal({ product, onClose }) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto border border-border bg-white p-6">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-text">
              {product.name}
            </h3>
            <p className="text-sm text-muted">{product.slug}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="border border-border bg-white px-3 py-1.5 text-sm font-medium text-text transition hover:bg-bg"
          >
            Close
          </button>
        </div>

        {product.images?.length > 0 && (
          <div className="mb-4 flex gap-2 overflow-x-auto">
            {product.images.map((image, index) => (
              <img
                key={image.public_id || index}
                src={image.url}
                alt={`${product.name} ${index + 1}`}
                className="h-24 w-24 shrink-0 border border-border object-cover"
              />
            ))}
          </div>
        )}

        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-muted">Category</dt>
            <dd className="text-text">{product.category?.name || "—"}</dd>
          </div>

          <div>
            <dt className="text-muted">Brand</dt>
            <dd className="text-text">{product.brand || "—"}</dd>
          </div>

          <div>
            <dt className="text-muted">SKU</dt>
            <dd className="text-text">{product.sku || "—"}</dd>
          </div>

          <div>
            <dt className="text-muted">Price</dt>
            <dd className="text-text">
              {product.price}
              {product.compareAtPrice
                ? ` (was ${product.compareAtPrice})`
                : ""}
            </dd>
          </div>

          <div>
            <dt className="text-muted">Stock</dt>
            <dd className="text-text">{product.stock}</dd>
          </div>

          <div>
            <dt className="text-muted">Rating</dt>
            <dd className="text-text">
              {product.averageRating || 0} ({product.totalReviews || 0}{" "}
              reviews)
            </dd>
          </div>

          <div>
            <dt className="text-muted">Sales</dt>
            <dd className="text-text">{product.salesCount || 0}</dd>
          </div>

          <div>
            <dt className="text-muted">Status</dt>
            <dd className="text-text">
              {product.isActive ? "Active" : "Inactive"} /{" "}
              {product.isAccepted ? "Accepted" : "Pending"}
              {product.isFeatured ? " / Featured" : ""}
            </dd>
          </div>

          {product.tags?.length > 0 && (
            <div className="col-span-2">
              <dt className="text-muted">Tags</dt>
              <dd className="text-text">{product.tags.join(", ")}</dd>
            </div>
          )}

          {product.shortDescription && (
            <div className="col-span-2">
              <dt className="text-muted">Short description</dt>
              <dd className="text-text">{product.shortDescription}</dd>
            </div>
          )}

          <div className="col-span-2">
            <dt className="text-muted">Description</dt>
            <dd className="whitespace-pre-wrap text-text">
              {product.description}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
