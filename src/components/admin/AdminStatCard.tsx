/**
 * AdminStatCard — Reusable stat card for admin dashboard.
 * Server-renderable (no 'use client').
 */

interface AdminStatCardProps {
  label: string
  value: number | string
  icon: React.ReactNode
  accentColor?: string
  pulse?: boolean
  href?: string
}

export default function AdminStatCard({
  label,
  value,
  icon,
  accentColor = '#003893',
  pulse = false,
}: AdminStatCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">{label}</p>
          <div className="flex items-center gap-2">
            <p className="text-3xl font-black text-gray-900">{value}</p>
            {pulse && (value as number) > 0 && (
              <span className="flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-[#DC143C] opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#DC143C]" />
              </span>
            )}
          </div>
        </div>
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${accentColor}18` }}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke={accentColor} strokeWidth={2}>
            {icon}
          </svg>
        </div>
      </div>
    </div>
  )
}
