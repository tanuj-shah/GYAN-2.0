/**
 * Admin Contact Messages Page
 * Replaces: public/admin/messages.php
 */

import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import MessagesPanel from '@/components/admin/MessagesPanel'
import Pagination from '@/components/ui/Pagination'

export const metadata: Metadata = { title: 'Contact Messages — Admin' }

const PAGE_SIZE = 50

interface Props {
  searchParams: Promise<{ page?: string }>
}

export default async function AdminMessagesPage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams
  const currentPage = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)
  const from = (currentPage - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const supabase = await createClient()

  const { data, count } = await supabase
    .from('contact_messages')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  const messages = data ?? []
  const total = count ?? 0
  const totalPages = Math.ceil(total / PAGE_SIZE)
  const newCount = messages.filter(m => m.status === 'new').length

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-black text-secondary uppercase tracking-widest mb-2">Admin Panel</p>
        <h1 className="text-3xl font-black text-gray-900">Contact Messages</h1>
        <p className="text-gray-500 mt-1 font-medium">
          {total} message{total !== 1 ? 's' : ''}
          {newCount > 0 && (
            <span className="ml-2 inline-flex items-center gap-1 text-green-600 font-black">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              {newCount} new
            </span>
          )}
        </p>
      </div>

      <MessagesPanel messages={messages} />
      <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/admin/messages" />
    </div>
  )
}
