export function JobCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 skeleton" />
        <div className="w-8 h-8 skeleton" />
      </div>
      <div className="h-5 w-3/4 skeleton mb-2" />
      <div className="h-4 w-1/2 skeleton mb-4" />
      <div className="flex gap-3 mb-4">
        <div className="h-4 w-24 skeleton" />
        <div className="h-4 w-20 skeleton" />
      </div>
      <div className="flex justify-between">
        <div className="h-6 w-20 skeleton" />
        <div className="h-4 w-28 skeleton" />
      </div>
    </div>
  );
}

export function JobCardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <JobCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function BlogCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="h-48 skeleton rounded-none" />
      <div className="p-6">
        <div className="h-4 w-24 skeleton mb-3" />
        <div className="h-5 w-full skeleton mb-2" />
        <div className="h-4 w-full skeleton mb-1" />
        <div className="h-4 w-3/4 skeleton mb-4" />
        <div className="flex justify-between">
          <div className="h-4 w-20 skeleton" />
          <div className="h-4 w-16 skeleton" />
        </div>
      </div>
    </div>
  );
}
