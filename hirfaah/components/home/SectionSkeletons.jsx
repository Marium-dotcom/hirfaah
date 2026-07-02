function CardSkeleton({ imageHeight }) {
  return (
    <div className="overflow-hidden border border-border bg-white">
      <div className={`${imageHeight} w-full animate-pulse bg-primary/10`} />
      <div className="space-y-2 p-4">
        <div className="h-4 w-32 animate-pulse bg-primary/20" />
        <div className="h-3 w-24 animate-pulse bg-primary/10" />
      </div>
    </div>
  );
}

function SectionSkeleton({ count, imageHeight, gridClass }) {
  return (
    <section className="bg-bg py-10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-6 space-y-2">
          <div className="h-7 w-48 animate-pulse bg-primary/20" />
          <div className="h-4 w-72 animate-pulse bg-primary/10" />
        </div>
        <div className={gridClass}>
          {[...Array(count)].map((_, i) => (
            <CardSkeleton key={i} imageHeight={imageHeight} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function CategoriesSkeleton() {
  return (
    <SectionSkeleton
      count={4}
      imageHeight="h-40"
      gridClass="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    />
  );
}

export function ProductsSkeleton() {
  return (
    <SectionSkeleton
      count={8}
      imageHeight="h-44"
      gridClass="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
    />
  );
}

export function StoresSkeleton() {
  return (
    <SectionSkeleton
      count={4}
      imageHeight="h-32"
      gridClass="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    />
  );
}
