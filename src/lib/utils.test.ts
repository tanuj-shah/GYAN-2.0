import { describe, it, expect } from 'vitest'
import {
  slugify,
  sanitize,
  formatDate,
  calculateReadTime,
  generateExcerpt,
  calculateProfileStrength,
  formatFileSize,
  isValidHttpUrl,
  validatePassword,
  isValidEmail,
  hasAllowedImageExtension,
  countWords,
  cn,
} from './utils'

// ── slugify ──────────────────────────────────────────────────────────────────

describe('slugify', () => {
  it('converts basic text to slug', () => {
    expect(slugify('Hello World')).toBe('hello-world')
  })

  it('removes special characters', () => {
    expect(slugify('GYAN: Vision 2035!')).toBe('gyan-vision-2035')
  })

  it('handles multiple spaces and hyphens', () => {
    expect(slugify('  multiple   spaces  ')).toBe('multiple-spaces')
  })

  it('returns empty string for empty input', () => {
    expect(slugify('')).toBe('')
  })
})

// ── sanitize ─────────────────────────────────────────────────────────────────

describe('sanitize', () => {
  it('escapes HTML entities', () => {
    expect(sanitize('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    )
  })

  it('escapes ampersands', () => {
    expect(sanitize('Tom & Jerry')).toBe('Tom &amp; Jerry')
  })

  it('trims whitespace', () => {
    expect(sanitize('  hello  ')).toBe('hello')
  })
})

// ── formatDate ───────────────────────────────────────────────────────────────

describe('formatDate', () => {
  it('formats ISO date string', () => {
    expect(formatDate('2026-03-17T00:00:00Z')).toBe('March 17, 2026')
  })

  it('returns original string on invalid date', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date')
  })
})

// ── calculateReadTime ────────────────────────────────────────────────────────

describe('calculateReadTime', () => {
  it('returns 1 for very short content', () => {
    expect(calculateReadTime('Hello world')).toBe(1)
  })

  it('calculates correct time for longer content', () => {
    const words = Array(400).fill('word').join(' ')
    expect(calculateReadTime(words)).toBe(2)
  })

  it('strips HTML tags before counting', () => {
    const html = '<p>' + Array(200).fill('word').join(' ') + '</p>'
    expect(calculateReadTime(html)).toBe(1)
  })
})

// ── generateExcerpt ──────────────────────────────────────────────────────────

describe('generateExcerpt', () => {
  it('returns full text if under max length', () => {
    expect(generateExcerpt('Short text')).toBe('Short text')
  })

  it('truncates and adds ellipsis', () => {
    const long = 'word '.repeat(50)
    const excerpt = generateExcerpt(long, 20)
    expect(excerpt.endsWith('...')).toBe(true)
    expect(excerpt.length).toBeLessThanOrEqual(25)
  })

  it('strips HTML tags', () => {
    expect(generateExcerpt('<b>Bold</b> text')).toBe('Bold text')
  })
})

// ── calculateProfileStrength ─────────────────────────────────────────────────

describe('calculateProfileStrength', () => {
  it('returns 0 for empty profile', () => {
    expect(calculateProfileStrength({})).toBe(0)
  })

  it('returns 100 for complete profile', () => {
    expect(calculateProfileStrength({
      photo_url: 'https://example.com/photo.jpg',
      bio: 'Hello',
      profession: 'Engineer',
      country: 'Nepal',
      skills: 'JS',
      social_links: { twitter: 'https://twitter.com/user' },
    })).toBe(100)
  })

  it('returns partial score', () => {
    expect(calculateProfileStrength({ bio: 'Hi', country: 'Nepal' })).toBe(40)
  })
})

// ── formatFileSize ───────────────────────────────────────────────────────────

describe('formatFileSize', () => {
  it('formats bytes', () => {
    expect(formatFileSize(500)).toBe('500 B')
  })

  it('formats kilobytes', () => {
    expect(formatFileSize(2048)).toBe('2.0 KB')
  })

  it('formats megabytes', () => {
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB')
  })
})

// ── isValidHttpUrl ───────────────────────────────────────────────────────────

describe('isValidHttpUrl', () => {
  it('accepts https URLs', () => {
    expect(isValidHttpUrl('https://example.com')).toBe(true)
  })

  it('accepts http URLs', () => {
    expect(isValidHttpUrl('http://example.com')).toBe(true)
  })

  it('rejects javascript: URLs', () => {
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false)
  })

  it('rejects data: URLs', () => {
    expect(isValidHttpUrl('data:text/html,<h1>hi</h1>')).toBe(false)
  })

  it('rejects invalid URLs', () => {
    expect(isValidHttpUrl('not-a-url')).toBe(false)
  })
})

// ── validatePassword ─────────────────────────────────────────────────────────

describe('validatePassword', () => {
  it('accepts valid password', () => {
    expect(validatePassword('MyPass123')).toBeNull()
  })

  it('rejects short password', () => {
    expect(validatePassword('Ab1')).toContain('at least 8')
  })

  it('rejects password without uppercase', () => {
    expect(validatePassword('lowercase123')).toContain('uppercase')
  })

  it('rejects password without lowercase', () => {
    expect(validatePassword('UPPERCASE123')).toContain('lowercase')
  })

  it('rejects password without number', () => {
    expect(validatePassword('NoNumbers!')).toContain('number')
  })
})

// ── isValidEmail ─────────────────────────────────────────────────────────────

describe('isValidEmail', () => {
  it('accepts valid email', () => {
    expect(isValidEmail('user@example.com')).toBe(true)
  })

  it('rejects email without @', () => {
    expect(isValidEmail('notanemail')).toBe(false)
  })

  it('rejects email without domain', () => {
    expect(isValidEmail('user@')).toBe(false)
  })
})

// ── countWords ───────────────────────────────────────────────────────────────

describe('countWords', () => {
  it('counts plain text words', () => {
    expect(countWords('one two three')).toBe(3)
  })

  it('strips HTML before counting', () => {
    expect(countWords('<p>one <b>two</b> three</p>')).toBe(3)
  })

  it('returns 0 for empty string', () => {
    expect(countWords('')).toBe(0)
  })
})

// ── cn ───────────────────────────────────────────────────────────────────────

describe('cn', () => {
  it('joins class names', () => {
    expect(cn('a', 'b', 'c')).toBe('a b c')
  })

  it('filters falsy values', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b')
  })
})
