"use client";

import { UploadButton } from "@/lib/uploadthing";

export default function SingleImageUploader({ endpoint, value, onChange, aspectClass = "h-32" }) {
  return (
    <div className="flex flex-col gap-2">
      {value ? (
        <div className="relative w-full">
          <img
            src={value}
            alt="Preview"
            className={`w-full border border-border object-cover ${aspectClass}`}
          />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center border border-border bg-white text-xs text-muted hover:border-red-300 hover:text-red-500"
          >
            ✕
          </button>
        </div>
      ) : null}

      <UploadButton
        endpoint={endpoint}
        onClientUploadComplete={(res) => {
          if (res?.[0]) onChange(res[0].ufsUrl);
        }}
        onUploadError={(err) => alert(`Upload failed: ${err.message}`)}
        appearance={{
          button:
            "border border-border bg-white px-4 py-2 text-sm text-muted hover:border-primary hover:text-primary ut-uploading:opacity-70",
          allowedContent: "text-xs text-muted",
        }}
      />
    </div>
  );
}
