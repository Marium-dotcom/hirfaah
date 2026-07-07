"use client";

import { UploadButton } from "@/lib/uploadthing";

export default function ProductImageUploader({ images, onChange }) {
  const handleUploadComplete = (res) => {
    const newImages = res.map((file) => ({
      url: file.ufsUrl,
      public_id: file.key,
    }));
    onChange([...images, ...newImages]);
  };

  const removeImage = (index) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col gap-3">
      {images.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {images.map((img, index) => (
            <div key={index} className="group relative">
              <img
                src={img.url}
                alt={`Product image ${index + 1}`}
                className="h-24 w-24 rounded-lg border border-border object-cover shadow-sm"
              />
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-white text-xs text-muted shadow-sm transition hover:border-red-300 hover:bg-red-50 hover:text-red-500"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <UploadButton
        endpoint="productImage"
        onClientUploadComplete={handleUploadComplete}
        onUploadError={(err) => alert(`Upload failed: ${err.message}`)}
        appearance={{
          button:
            "rounded-lg border border-primary/50 bg-primary/10 px-4 py-2 text-sm font-medium text-text transition hover:border-primary hover:bg-primary/20 ut-uploading:opacity-70",
          allowedContent: "text-xs text-muted",
        }}
      />
    </div>
  );
}
