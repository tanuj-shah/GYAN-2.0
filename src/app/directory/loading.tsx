/**
 * Directory Loading Skeleton
 * Shown by Next.js while the server component fetches member data.
 */

export default function DirectoryLoading() {
  return (
    <div className="min-h-screen">
      {/* Hero skeleton */}
      <div className="bg-gray-100 animate-pulse h-[200px]" />

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search form skeleton */}
          <div className="mb-10 h-12 bg-gray-100 rounded-lg animate-pulse" />

          {/* Results header skeleton */}
          <div className="flex items-center justify-between mb-8">
            <div className="h-3 w-32 bg-gray-200 rounded animate-pulse" />
          </div>

          {/* Members grid skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse">
                <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4" />
                <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2" />
                <div className="h-3 bg-gray-200 rounded w-1/2 mx-auto mb-2" />
                <div className="h-3 bg-gray-200 rounded w-2/3 mx-auto" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
