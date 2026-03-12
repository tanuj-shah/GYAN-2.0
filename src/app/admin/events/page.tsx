/**
 * Admin Events Page — Two-column: Create form + Events list
 * Replaces: public/admin/events.php
 */

import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import EventCreateForm from '@/components/admin/EventCreateForm'
import EventsList from '@/components/admin/EventsList'

export const metadata: Metadata = { title: 'Events Management — Admin' }

export default async function AdminEventsPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('events')
    .select('*')
    .order('event_date', { ascending: false })

  const events = data ?? []

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-black text-[#003893] uppercase tracking-widest mb-2">Admin Panel</p>
        <h1 className="text-3xl font-black text-gray-900">Events Management</h1>
        <p className="text-gray-500 mt-1 font-medium">Create and manage platform events.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <EventCreateForm />
        <EventsList initialEvents={events} />
      </div>
    </div>
  )
}
