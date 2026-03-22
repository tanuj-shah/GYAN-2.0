/**
 * Tests for the shared getAdminUser() admin authentication helper.
 * Verifies that admin access logic is correct for all account states.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getAdminUser } from './admin-auth'

// Mock the Supabase server client so tests don't require a real DB connection
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

import { createClient } from '@/lib/supabase/server'

// Helper to build a mock Supabase client
function buildMockClient(user: unknown, profile: unknown) {
  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user } }),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn().mockResolvedValue({ data: profile }),
        })),
      })),
    })),
  }
}

describe('getAdminUser', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns isAdmin: false when no user is logged in', async () => {
    vi.mocked(createClient).mockResolvedValue(buildMockClient(null, null) as never)

    const result = await getAdminUser()

    expect(result.isAdmin).toBe(false)
    expect(result.user).toBeNull()
  })

  it('returns isAdmin: false when user has role "user"', async () => {
    const mockUser = { id: 'user-123' }
    vi.mocked(createClient).mockResolvedValue(
      buildMockClient(mockUser, { role: 'user', status: 'active' }) as never
    )

    const result = await getAdminUser()

    expect(result.isAdmin).toBe(false)
    expect(result.user).toEqual(mockUser)
  })

  it('returns isAdmin: true when user is an active admin', async () => {
    const mockUser = { id: 'admin-123' }
    vi.mocked(createClient).mockResolvedValue(
      buildMockClient(mockUser, { role: 'admin', status: 'active' }) as never
    )

    const result = await getAdminUser()

    expect(result.isAdmin).toBe(true)
    expect(result.user).toEqual(mockUser)
  })

  it('returns isAdmin: false when admin account is suspended', async () => {
    const mockUser = { id: 'admin-123' }
    vi.mocked(createClient).mockResolvedValue(
      buildMockClient(mockUser, { role: 'admin', status: 'suspended' }) as never
    )

    const result = await getAdminUser()

    expect(result.isAdmin).toBe(false)
  })

  it('returns isAdmin: false when admin account is pending', async () => {
    const mockUser = { id: 'admin-123' }
    vi.mocked(createClient).mockResolvedValue(
      buildMockClient(mockUser, { role: 'admin', status: 'pending' }) as never
    )

    const result = await getAdminUser()

    expect(result.isAdmin).toBe(false)
  })

  it('returns isAdmin: false when profile is null (deleted user)', async () => {
    const mockUser = { id: 'user-orphan' }
    vi.mocked(createClient).mockResolvedValue(
      buildMockClient(mockUser, null) as never
    )

    const result = await getAdminUser()

    expect(result.isAdmin).toBe(false)
    expect(result.user).toEqual(mockUser)
  })

  it('returns the supabase client for downstream use', async () => {
    const mockClient = buildMockClient(null, null)
    vi.mocked(createClient).mockResolvedValue(mockClient as never)

    const result = await getAdminUser()

    expect(result.supabase).toBeDefined()
  })
})
