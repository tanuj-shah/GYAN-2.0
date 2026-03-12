'use client'

/**
 * DirectorySearchForm — Search/filter form for the community directory.
 * Navigates via URL query params (GET) for server-side filtering.
 */

import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface DirectorySearchFormProps {
  defaultQ?: string
  defaultCountry?: string
  defaultProfession?: string
}

export default function DirectorySearchForm({
  defaultQ = '',
  defaultCountry = '',
  defaultProfession = '',
}: DirectorySearchFormProps) {
  const router = useRouter()
  const [q, setQ] = useState(defaultQ)
  const [country, setCountry] = useState(defaultCountry)
  const [profession, setProfession] = useState(defaultProfession)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (q.trim()) params.set('q', q.trim())
    if (country.trim()) params.set('country', country.trim())
    if (profession.trim()) params.set('profession', profession.trim())
    router.push(`/directory${params.toString() ? `?${params}` : ''}`)
  }

  function handleReset() {
    setQ('')
    setCountry('')
    setProfession('')
    router.push('/directory')
  }

  const inputClass = 'block w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#DC143C]/20 focus:border-[#DC143C] transition-all text-sm'

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-[2rem] border-[3px] border-[#8B0000] shadow-xl p-6 md:p-8">
      <div className="grid md:grid-cols-3 gap-4">
        {/* Name / Skills */}
        <div className="md:col-span-1">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input type="text" value={q} onChange={e => setQ(e.target.value)}
              placeholder="Search by name or skills..." className={inputClass} />
          </div>
        </div>

        {/* Country */}
        <div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <input type="text" value={country} onChange={e => setCountry(e.target.value)}
              placeholder="Filter by country..." className={inputClass} />
          </div>
        </div>

        {/* Profession + Button */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <input type="text" value={profession} onChange={e => setProfession(e.target.value)}
              placeholder="Filter by profession..." className={inputClass} />
          </div>
          <button type="submit"
            className="bg-[#DC143C] hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs px-6 py-3 rounded-2xl shadow-lg transition-all flex-shrink-0">
            Search
          </button>
        </div>
      </div>

      {/* Active filters + clear */}
      {(defaultQ || defaultCountry || defaultProfession) && (
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Active filters:</span>
          {defaultQ && <span className="px-3 py-1 bg-red-50 text-[#DC143C] text-xs font-bold rounded-full">{defaultQ}</span>}
          {defaultCountry && <span className="px-3 py-1 bg-red-50 text-[#DC143C] text-xs font-bold rounded-full">{defaultCountry}</span>}
          {defaultProfession && <span className="px-3 py-1 bg-red-50 text-[#DC143C] text-xs font-bold rounded-full">{defaultProfession}</span>}
          <button type="button" onClick={handleReset}
            className="text-xs text-gray-400 hover:text-[#DC143C] font-bold transition-colors">
            Clear all ×
          </button>
        </div>
      )}
    </form>
  )
}
