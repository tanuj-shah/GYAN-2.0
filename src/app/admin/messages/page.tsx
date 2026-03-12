/**
 * Admin Contact Messages Page
 * Replaces: public/admin/messages.php
 */

import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import MessagesPanel from '@/components/admin/MessagesPanel'

export const metadata: Metadata = { title: 'Contact Messages — Admin' }

export default async function AdminMessagesPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false })

  const messages = data ?? []
  const newCount = messages.filter(m => m.status === 'new').length

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-black text-[#003893] uppercase tracking-widest mb-2">Admin Panel</p>
        <h1 className="text-3xl font-black text-gray-900">Contact Messages</h1>
        <p className="text-gray-500 mt-1 font-medium">
          {messages.length} message{messages.length !== 1 ? 's' : ''}
          {newCount > 0 && (
            <span className="ml-2 inline-flex items-center gap-1 text-green-600 font-black">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              {newCount} new
            </span>
          )}
        </p>
      </div>

      <MessagesPanel messages={messages} />
    </div>
  )
}
