/**
 * Server-safe HTML sanitizer using sanitize-html.
 * Works in all Node.js environments including Vercel serverless.
 *
 * isomorphic-dompurify depends on jsdom which fails in serverless runtimes.
 * sanitize-html is pure JavaScript — no native dependencies.
 */

import sanitize from 'sanitize-html'

const SANITIZE_OPTIONS: sanitize.IOptions = {
  allowedTags: sanitize.defaults.allowedTags.concat([
    'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'figure', 'figcaption', 'video', 'source', 'iframe',
    'mark', 'sub', 'sup', 'details', 'summary',
  ]),
  allowedAttributes: {
    ...sanitize.defaults.allowedAttributes,
    '*': ['class', 'style', 'id'],
    img: ['src', 'alt', 'width', 'height', 'loading'],
    a: ['href', 'target', 'rel', 'title'],
    iframe: ['src', 'width', 'height', 'frameborder', 'allow', 'allowfullscreen'],
    video: ['src', 'controls', 'width', 'height'],
    source: ['src', 'type'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
}

export function sanitizeHtml(dirty: string): string {
  return sanitize(dirty, SANITIZE_OPTIONS)
}
