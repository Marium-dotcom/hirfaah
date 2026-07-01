"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getMyProductById } from "@/lib/api/products";
import EditProductForm from "@/components/seller/EditProductForm";

export default function EditProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyProductById(id).then((data) => {
      if (data) {
        setProduct(data);
      } else {
        setError("Product not found or you do not have permission to edit it.");
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return <p className="text-sm text-muted">Loading product...</p>;
  }

  if (error) {
    return (
      <div className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return <EditProductForm product={product} />;
}
