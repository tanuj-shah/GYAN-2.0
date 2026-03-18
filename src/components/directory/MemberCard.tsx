/**
 * MemberCard — Professional member profile card for the Community Directory.
 * Matches the design language of BlogCard / EventCard (gradient header, badges, hover effects).
 */

import Image from 'next/image'
import type { Profile, SocialLinks } from '@/types'

export type PublicProfile = Pick<Profile, 'user_id' | 'full_name' | 'profession' | 'country' | 'skills' | 'photo_url' | 'social_links' | 'bio'>

interface MemberCardProps {
  member: PublicProfile
}

function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

export default function MemberCard({ member }: MemberCardProps) {
  const skills = member.skills
    ? member.skills.split(',').map(s => s.trim()).filter(Boolean).slice(0, 3)
    : []
  const social = (member.social_links ?? {}) as SocialLinks

  return (
    <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group flex flex-col h-full">
      {/* Gradient Banner */}
      <div className="relative h-24 bg-gradient-to-r from-blue-50 via-slate-50 to-indigo-50 flex-shrink-0 border-b border-slate-100">
        {/* Decorative pattern overlay */}
        <div className="absolute inset-0 opacity-40">
          <svg className="w-full h-full text-slate-200" viewBox="0 0 400 100" preserveAspectRatio="none" fill="currentColor">
            <circle cx="350" cy="20" r="60" />
            <circle cx="50" cy="80" r="40" />
          </svg>
        </div>
      </div>

      {/* Avatar — overlaps banner */}
      <div className="flex justify-center -mt-12 relative z-10 flex-shrink-0">
        {member.photo_url ? (
          <Image
            src={member.photo_url}
            alt={member.full_name}
            width={96}
            height={96}
            className="w-24 h-24 rounded-full object-cover ring-4 ring-white shadow-sm group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center ring-4 ring-white shadow-sm group-hover:scale-105 transition-transform duration-300 border border-slate-200">
            <span className="text-slate-500 font-bold text-2xl tracking-tight">
              {getInitials(member.full_name)}
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="px-6 pt-5 pb-4 text-center flex-1 flex flex-col">
        {/* Name */}
        <h3 className="font-semibold text-slate-900 text-lg leading-tight group-hover:text-blue-600 transition-colors duration-300">
          {member.full_name}
        </h3>

        {/* Profession badge */}
        {member.profession && (
          <div className="mt-2">
            <span className="inline-block text-slate-500 text-[11px] font-medium tracking-wide">
              {member.profession}
            </span>
          </div>
        )}

        {/* Bio */}
        {member.bio && (
          <p className="text-slate-500 text-sm leading-relaxed line-clamp-2 mt-4 flex-1">
            {member.bio}
          </p>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 justify-center mt-4">
            {skills.map(skill => (
              <span key={skill} className="px-3 py-1 bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-medium tracking-wide rounded-full">
                {skill}
              </span>
            ))}
          </div>
        )}
        
        {/* Spacer to push footer down */}
        {!member.bio && <div className="flex-1" />}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-100/80 bg-slate-50/50 px-6 py-4 flex items-center justify-between">
        {/* Country */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium truncate max-w-[60%]">
          {member.country && (
            <>
              <svg className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="truncate">{member.country}</span>
            </>
          )}
        </div>

        {/* Social Links */}
        <div className="flex gap-3 flex-shrink-0">
          {social.linkedin && (
            <a href={social.linkedin} target="_blank" rel="noopener noreferrer"
              className="text-slate-400 hover:text-[#0077B5] transition-colors">
              <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
          )}
          {social.facebook && (
            <a href={social.facebook} target="_blank" rel="noopener noreferrer"
              className="text-slate-400 hover:text-[#1877F2] transition-colors">
              <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </a>
          )}
          {social.twitter && (
            <a href={social.twitter} target="_blank" rel="noopener noreferrer"
              className="text-slate-400 hover:text-slate-900 transition-colors">
              <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
