import { createFileRoute } from '@tanstack/react-router'
import { env } from 'cloudflare:workers'

function inferContentTypeFromKey(key: string): string {
  const lower = key.toLowerCase()
  if (lower.endsWith('.pdf')) return 'application/pdf'
  if (lower.endsWith('.doc')) return 'application/msword'
  if (lower.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  }
  if (lower.endsWith('.mp4')) return 'video/mp4'
  if (lower.endsWith('.webm')) return 'video/webm'
  if (lower.endsWith('.mov')) return 'video/quicktime'
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg'
  if (lower.endsWith('.svg')) return 'image/svg+xml'
  return 'application/octet-stream'
}

export const Route = createFileRoute('/api/media/$')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const key = params._splat
        if (!key) {
          return new Response('File key required', { status: 400 })
        }

        const bucket = (env as unknown as { MEDIA?: R2Bucket }).MEDIA
        if (!bucket) {
          return new Response('R2 MEDIA binding not configured', { status: 500 })
        }

        const rangeHeader = request.headers.get('range')
        const object = await bucket.get(key, {
          range: rangeHeader ? request.headers : undefined,
        })

        if (!object) {
          return new Response('Media not found', { status: 404 })
        }

        const headers = new Headers()
        object.writeHttpMetadata(headers)
        if (!headers.get('content-type')) {
          headers.set('content-type', inferContentTypeFromKey(key))
        }
        headers.set('etag', object.httpEtag)
        headers.set('accept-ranges', 'bytes')
        headers.set('cache-control', 'public, max-age=31536000, immutable')

        if (rangeHeader && object.range) {
          const offset =
            'offset' in object.range && typeof object.range.offset === 'number'
              ? object.range.offset
              : 0
          const length =
            'length' in object.range && typeof object.range.length === 'number'
              ? object.range.length
              : object.size
          const end = offset + length - 1

          headers.set('content-range', `bytes ${offset}-${end}/${object.size}`)
          headers.set('content-length', String(length))

          return new Response(object.body, {
            status: 206,
            headers,
          })
        }

        headers.set('content-length', String(object.size))

        return new Response(object.body, {
          status: 200,
          headers,
        })
      },
    },
  },
})