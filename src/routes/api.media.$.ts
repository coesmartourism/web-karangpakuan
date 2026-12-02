import { createFileRoute } from '@tanstack/react-router'
import { env } from 'cloudflare:workers'

export const Route = createFileRoute('/api/media/$')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const key = params._splat
        if (!key) {
          return new Response('File key required', { status: 400 })
        }

        const bucket = (env as unknown as { MEDIA?: R2Bucket }).MEDIA
        if (!bucket) {
          return new Response('R2 MEDIA binding not configured', { status: 500 })
        }

        const object = await bucket.get(key)
        if (!object) {
          return new Response('Media not found', { status: 404 })
        }

        const headers = new Headers()
        object.writeHttpMetadata(headers)
        headers.set('etag', object.httpEtag)
        headers.set('cache-control', 'public, max-age=31536000, immutable')

        return new Response(object.body, {
          headers,
        })
      },
    },
  },
})