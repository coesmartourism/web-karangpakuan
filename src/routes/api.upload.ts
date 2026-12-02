import { createFileRoute } from '@tanstack/react-router'
import { env } from 'cloudflare:workers'

export const Route = createFileRoute('/api/upload')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const cookieHeader = request.headers.get('cookie') || ''
          if (!cookieHeader.includes('kp_admin_auth=1')) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 })
          }

          const formData = await request.formData()
          const file = formData.get('file')

          if (!file || !(file instanceof File)) {
            return Response.json(
              { error: 'File gambar tidak ditemukan' },
              { status: 400 },
            )
          }

          const bucket = (env as unknown as { MEDIA?: R2Bucket }).MEDIA
          if (!bucket) {
            return Response.json(
              { error: 'Binding R2 MEDIA belum tersedia' },
              { status: 500 },
            )
          }

          const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
          const key = `uploads/${Date.now()}-${safeName}`
          const arrayBuffer = await file.arrayBuffer()

          await bucket.put(key, arrayBuffer, {
            httpMetadata: {
              contentType: file.type || 'image/jpeg',
            },
          })

          return Response.json({
            url: `/api/media/${key}`,
            key,
          })
        } catch (error) {
          console.error('Upload R2 gagal:', error)
          return Response.json(
            { error: 'Gagal mengunggah file ke R2' },
            { status: 500 },
          )
        }
      },
    },
  },
})