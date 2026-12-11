import { useState } from 'react'
import { ArrowUpRight, Play, X, ExternalLink, Eye } from 'lucide-react'

export interface InstagramPostItem {
  id: number
  imageUrl?: string | null
  postUrl: string
  caption: string
  isCarousel?: boolean
}

export interface TikTokPostItem {
  id: number
  thumbnailUrl?: string | null
  videoUrl: string
  views: string
  title: string
}

interface KontenTerbaruProps {
  instagramPosts?: InstagramPostItem[]
  tiktokPosts?: TikTokPostItem[]
}

const defaultInstagramPosts: InstagramPostItem[] = [
  {
    id: 1,
    imageUrl: null,
    postUrl: 'https://www.instagram.com/pokdarwis_tembong_agung/',
    caption: 'Postingan Instagram 1',
    isCarousel: true,
  },
  {
    id: 2,
    imageUrl: null,
    postUrl: 'https://www.instagram.com/pokdarwis_tembong_agung/',
    caption: 'Postingan Instagram 2',
    isCarousel: true,
  },
  {
    id: 3,
    imageUrl: null,
    postUrl: 'https://www.instagram.com/pokdarwis_tembong_agung/',
    caption: 'Postingan Instagram 3',
    isCarousel: true,
  },
  {
    id: 4,
    imageUrl: null,
    postUrl: 'https://www.instagram.com/pokdarwis_tembong_agung/',
    caption: 'Postingan Instagram 4',
    isCarousel: true,
  },
  {
    id: 5,
    imageUrl: null,
    postUrl: 'https://www.instagram.com/pokdarwis_tembong_agung/',
    caption: 'Postingan Instagram 5',
    isCarousel: true,
  },
  {
    id: 6,
    imageUrl: null,
    postUrl: 'https://www.instagram.com/pokdarwis_tembong_agung/',
    caption: 'Postingan Instagram 6',
    isCarousel: true,
  },
]

const defaultTikTokPosts: TikTokPostItem[] = [
  {
    id: 1,
    thumbnailUrl: null,
    videoUrl: 'https://www.tiktok.com/@desa_karangpakuan',
    views: '12,4 rb',
    title: 'Video TikTok 1',
  },
  {
    id: 2,
    thumbnailUrl: null,
    videoUrl: 'https://www.tiktok.com/@desa_karangpakuan',
    views: '8,7 rb',
    title: 'Video TikTok 2',
  },
  {
    id: 3,
    thumbnailUrl: null,
    videoUrl: 'https://www.tiktok.com/@desa_karangpakuan',
    views: '15,1 rb',
    title: 'Video TikTok 3',
  },
]

function getInstagramEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim())
    const match = parsed.pathname.match(/\/(p|reel|reels|tv)\/([^/?#]+)/i)
    if (!match) return null
    const rawType = match[1].toLowerCase()
    const type = rawType === 'reels' ? 'reel' : rawType
    const shortcode = match[2]
    return `https://www.instagram.com/${type}/${shortcode}/embed/captioned/`
  } catch {
    return null
  }
}

function getTikTokEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim())
    const match = parsed.pathname.match(/\/video\/(\d+)/i)
    if (!match) return null
    return `https://www.tiktok.com/embed/v2/${match[1]}`
  } catch {
    return null
  }
}

export function KontenTerbaruSection({
  instagramPosts = defaultInstagramPosts,
  tiktokPosts = defaultTikTokPosts,
}: KontenTerbaruProps) {
  const [activeEmbed, setActiveEmbed] = useState<{
    platform: 'instagram' | 'tiktok'
    embedUrl: string
    originalUrl: string
    title: string
  } | null>(null)

  const handleOpenPost = (
    platform: 'instagram' | 'tiktok',
    postUrl: string,
    title: string,
  ) => {
    const embedUrl =
      platform === 'instagram'
        ? getInstagramEmbedUrl(postUrl)
        : getTikTokEmbedUrl(postUrl)

    if (embedUrl) {
      setActiveEmbed({
        platform,
        embedUrl,
        originalUrl: postUrl,
        title,
      })
    } else {
      window.open(postUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <section id="galeri" className="py-20 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.18em] uppercase bg-sky-100 text-[#0f3456]">
            RAGAM PENGALAMAN
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0f3456]">
            Konten Terbaru
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Konten pilihan terbaru dari Instagram &amp; TikTok Desa Wisata Karang
            Pakuan
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* KARTU INSTAGRAM (6 SLOT KOTAK 3x2) */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 flex items-center justify-center text-white shadow-sm shrink-0">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-6 h-6"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base leading-tight">
                    Instagram
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    @pokdarwis_tembong_agung
                  </p>
                </div>
              </div>

              <a
                href="https://www.instagram.com/pokdarwis_tembong_agung/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#0f3456] hover:bg-[#164775] text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full transition-colors"
              >
                <span>Kunjungi di Instagram</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {instagramPosts.slice(0, 6).map((post) => {
                const embedUrl = getInstagramEmbedUrl(post.postUrl)

                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() =>
                      handleOpenPost('instagram', post.postUrl, post.caption)
                    }
                    className="group relative aspect-square rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/70 block cursor-pointer text-left"
                  >
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt={post.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : embedUrl ? (
                      <>
                        <iframe
                          src={embedUrl.replace('/captioned/', '/')}
                          title={post.caption}
                          loading="lazy"
                          className="w-[126%] h-[128%] -ml-[10%] -mt-[3%] border-0 pointer-events-none select-none"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent group-hover:from-black/85 transition-colors" />
                      </>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#0f3456] to-slate-950 p-3 flex flex-col justify-end">
                        <span className="text-[11px] font-semibold text-white/90 line-clamp-2">
                          {post.caption}
                        </span>
                      </div>
                    )}

                    <div className="absolute inset-0 flex flex-col justify-between p-2.5">
                      <div className="flex justify-end">
                        {post.isCarousel && (
                          <div className="w-6 h-6 rounded-md bg-black/40 backdrop-blur-xs text-white flex items-center justify-center">
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              className="w-3.5 h-3.5"
                            >
                              <rect width="18" height="18" x="3" y="3" rx="4" />
                              <circle cx="12" cy="12" r="3.5" />
                            </svg>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-white text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                          <Eye className="w-3 h-3" />
                          <span>Lihat Postingan</span>
                        </span>
                        <p className="text-[11px] font-medium text-white line-clamp-1 drop-shadow">
                          {post.caption}
                        </p>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* KARTU TIKTOK (3 SLOT MEMANJANG 9:16) */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-slate-950 flex items-center justify-center text-white shadow-sm shrink-0">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base leading-tight">
                    TikTok
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    @desa_karangpakuan
                  </p>
                </div>
              </div>

              <a
                href="https://www.tiktok.com/@desa_karangpakuan"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#0f3456] hover:bg-[#164775] text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full transition-colors"
              >
                <span>Kunjungi di TikTok</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {tiktokPosts.slice(0, 3).map((video) => {
                const embedUrl = getTikTokEmbedUrl(video.videoUrl)

                return (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() =>
                      handleOpenPost('tiktok', video.videoUrl, video.title)
                    }
                    className="group relative aspect-[9/16] rounded-2xl overflow-hidden bg-neutral-950 border border-slate-200/70 block cursor-pointer text-left"
                  >
                    {video.thumbnailUrl ? (
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : embedUrl ? (
                      <iframe
                        src={embedUrl}
                        title={video.title}
                        loading="lazy"
                        className="w-full h-full border-0 pointer-events-none select-none"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-b from-slate-900 via-slate-950 to-black" />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-xs border border-white/30 text-white flex items-center justify-center group-hover:scale-110 group-hover:bg-[#ea7c1d] group-hover:border-[#ea7c1d] transition-all">
                        <Play className="w-4 h-4 fill-white ml-0.5" />
                      </div>
                    </div>

                    <div className="absolute bottom-2.5 left-2.5 right-2.5 space-y-1">
                      <p className="text-[11px] font-semibold text-white line-clamp-1">
                        {video.title}
                      </p>
                      <div className="flex items-center gap-1 text-white/90 text-[11px] font-medium">
                        <Play className="w-3 h-3 fill-white" />
                        <span>{video.views}</span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* POP-UP / MODAL PEMUTAR KONTEN DI DALAM WEBSITE */}
      {activeEmbed && (
        <div
          onClick={() => setActiveEmbed(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <div className="min-w-0 pr-3">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 block">
                  {activeEmbed.platform === 'instagram'
                    ? 'Instagram Post / Reels'
                    : 'TikTok Video'}
                </span>
                <p className="text-xs font-bold text-slate-900 truncate">
                  {activeEmbed.title}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activeEmbed.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0f3456] text-white text-[11px] font-semibold hover:bg-[#164775]"
                >
                  <span>Buka Asli</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setActiveEmbed(null)}
                  className="p-1.5 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              className={`w-full bg-neutral-950 ${
                activeEmbed.platform === 'tiktok'
                  ? 'h-[580px]'
                  : 'h-[540px]'
              }`}
            >
              <iframe
                src={activeEmbed.embedUrl}
                title={activeEmbed.title}
                className="w-full h-full border-0"
                allow="autoplay; encrypted-media; fullscreen"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}