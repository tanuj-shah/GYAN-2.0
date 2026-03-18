/**
 * Admin Users Management Page
 * Replaces: public/admin/users.php
 */

import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import UsersTable from '@/components/admin/UsersTable'
import Pagination from '@/components/ui/Pagination'

export const metadata: Metadata = { title: 'Member Management — Admin' }

const PAGE_SIZE = 50

interface Props {
  searchParams: Promise<{ page?: string }>
}

export default async function AdminUsersPage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams
  const currentPage = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)
  const from = (currentPage - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const supabase = await createClient()

  const { data, count } = await supabase
    .from('profiles')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  const users = data ?? []
  const total = count ?? 0
  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-black text-secondary uppercase tracking-widest mb-2">Admin Panel</p>
        <h1 className="text-3xl font-black text-gray-900">Member Management</h1>
        <p className="text-gray-500 mt-1 font-medium">
          {total} member{total !== 1 ? 's' : ''} registered.
        </p>
      </div>

      <UsersTable users={users} />
      <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/admin/users" />
    </div>
  )
}
