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
    <div className="bg-white rounded-2xl border-[3px] border-[#8B0000] shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 overflow-hidden group flex flex-col h-full">
      {/* Gradient Banner */}
      <div className="relative h-24 bg-gradient-to-br from-[#DC143C] via-[#B01030] to-[#8B0000] flex-shrink-0">
        {/* Decorative pattern overlay */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
            <circle cx="350" cy="20" r="60" fill="white" />
            <circle cx="50" cy="80" r="40" fill="white" />
          </svg>
        </div>
      </div>

      {/* Avatar — overlaps banner */}
      <div className="flex justify-center -mt-14 relative z-10 flex-shrink-0">
        {member.photo_url ? (
          <Image
            src={member.photo_url}
            alt={member.full_name}
            width={112}
            height={112}
            className="w-28 h-28 rounded-2xl object-cover ring-4 ring-white shadow-lg group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-[#DC143C] to-[#8B0000] flex items-center justify-center ring-4 ring-white shadow-lg group-hover:scale-105 transition-transform duration-300">
            <span className="text-white font-black text-3xl">
              {getInitials(member.full_name)}
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="px-5 pt-4 pb-2 text-center flex-1 flex flex-col">
        {/* Name */}
        <h3 className="font-black text-gray-900 text-lg uppercase tracking-tight leading-tight group-hover:text-[#DC143C] transition-colors duration-300">
          {member.full_name}
        </h3>

        {/* Profession badge */}
        {member.profession && (
          <div className="mt-2">
            <span className="inline-block bg-[#D4AF37]/15 text-[#8B6914] text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-[#D4AF37]/30">
              {member.profession}
            </span>
          </div>
        )}

        {/* Bio */}
        {member.bio && (
          <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 mt-3">
            {member.bio}
          </p>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 justify-center mt-3">
            {skills.map(skill => (
              <span key={skill} className="px-2.5 py-1 bg-red-50 border border-red-200 text-[#DC143C] text-[10px] font-bold uppercase tracking-wider rounded-full">
                {skill}
              </span>
            ))}
          </div>
        )}

        {/* Spacer to push footer down */}
        <div className="flex-1" />
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 px-5 py-3 flex items-center justify-between mt-2">
        {/* Country */}
        <div className="flex items-center gap-1.5 text-xs text-gray-500 font-bold truncate">
          {member.country && (
            <>
              <svg className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="truncate">{member.country}</span>
            </>
          )}
        </div>

        {/* Social Links */}
        <div className="flex gap-2.5 flex-shrink-0">
          {social.linkedin && (
            <a href={social.linkedin} target="_blank" rel="noopener noreferrer"
              className="text-gray-300 hover:text-[#0077B5] transition-colors">
              <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
          )}
          {social.facebook && (
            <a href={social.facebook} target="_blank" rel="noopener noreferrer"
              className="text-gray-300 hover:text-[#1877F2] transition-colors">
              <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </a>
          )}
          {social.twitter && (
            <a href={social.twitter} target="_blank" rel="noopener noreferrer"
              className="text-gray-300 hover:text-gray-900 transition-colors">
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
