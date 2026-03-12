/**
 * Admin Users Management Page
 * Replaces: public/admin/users.php
 */

import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import UsersTable from '@/components/admin/UsersTable'

export const metadata: Metadata = { title: 'Member Management — Admin' }

export default async function AdminUsersPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  const users = data ?? []

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-black text-[#003893] uppercase tracking-widest mb-2">Admin Panel</p>
        <h1 className="text-3xl font-black text-gray-900">Member Management</h1>
        <p className="text-gray-500 mt-1 font-medium">
          {users.length} member{users.length !== 1 ? 's' : ''} registered.
        </p>
      </div>

      <UsersTable users={users} />
    </div>
  )
}
