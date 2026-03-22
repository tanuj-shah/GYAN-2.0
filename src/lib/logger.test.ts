import { describe, it, expect, vi } from 'vitest'
import { logRouteError } from './logger'

describe('logRouteError', () => {
  it('logs Error message without stack trace', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    logRouteError('test/route', new Error('something broke'))
    expect(spy).toHaveBeenCalledWith('[test/route]', 'something broke')
    spy.mockRestore()
  })

  it('logs "Unknown error" for non-Error values', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    logRouteError('test/route', 'string error')
    expect(spy).toHaveBeenCalledWith('[test/route]', 'Unknown error')
    spy.mockRestore()
  })

  it('logs "Unknown error" for null', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    logRouteError('test/route', null)
    expect(spy).toHaveBeenCalledWith('[test/route]', 'Unknown error')
    spy.mockRestore()
  })

  it('extracts .message from Supabase-style error objects', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    logRouteError('test/route', { message: 'relation "table" does not exist', code: '42P01' })
    expect(spy).toHaveBeenCalledWith('[test/route]', 'relation "table" does not exist')
    spy.mockRestore()
  })
})
