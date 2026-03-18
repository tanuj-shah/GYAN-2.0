/**
 * Server-rendered pagination links.
 * Uses Next.js Link for navigation without client-side state.
 */

import Link from 'next/link'

interface PaginationProps {
  currentPage: number
  totalPages: number
  /** Base path without query params, e.g. "/admin/users" */
  basePath: string
  /** Existing search params to preserve (e.g. filters) */
  searchParams?: Record<string, string>
}

export default function Pagination({ currentPage, totalPages, basePath, searchParams = {} }: PaginationProps) {
  if (totalPages <= 1) return null

  function buildHref(page: number) {
    const params = new URLSearchParams(searchParams)
    if (page > 1) {
      params.set('page', String(page))
    } else {
      params.delete('page')
    }
    const qs = params.toString()
    return qs ? `${basePath}?${qs}` : basePath
  }

  return (
    <div className="flex items-center justify-center gap-3 mt-8">
      {currentPage > 1 ? (
        <Link
          href={buildHref(currentPage - 1)}
          className="px-4 py-2 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Previous
        </Link>
      ) : (
        <span className="px-4 py-2 text-sm font-bold text-gray-300 bg-gray-50 border border-gray-100 rounded-lg cursor-not-allowed">
          Previous
        </span>
      )}

      <span className="text-sm text-gray-500 font-medium">
        Page {currentPage} of {totalPages}
      </span>

      {currentPage < totalPages ? (
        <Link
          href={buildHref(currentPage + 1)}
          className="px-4 py-2 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Next
        </Link>
      ) : (
        <span className="px-4 py-2 text-sm font-bold text-gray-300 bg-gray-50 border border-gray-100 rounded-lg cursor-not-allowed">
          Next
        </span>
      )}
    </div>
  )
}
