import { useEffect, useRef, useState } from 'react'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { parsePaketFacilitiesMeta } from '@/queries/paket-wisata'
import {
  Lock,
  LogOut,
  Upload,
  Plus,
  Trash2,
  Pencil,
  CheckCircle2,
  Building2,
  MapPin,
  Image as ImageIcon,
  Briefcase,
  ShoppingBag,
  Newspaper,
  ExternalLink,
  Star,
  Calendar,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading2,
  ImagePlus,
  Share2,
} from 'lucide-react'
import {
  getAdminDashboardData,
  loginAdmin,
  logoutAdmin,
  saveVillageProfile,
  saveVillageVision,
  saveVillageMission,
  deleteVillageMission,
  saveDestination,
  deleteDestination,
  saveGalleryMedia,
  deleteGalleryMedia,
  saveTourPackage,
  deleteTourPackage,
  saveLocalProduct,
  deleteLocalProduct,
  saveNewsArticle,
  deleteNewsArticle,
  saveSocialFeed,
  deleteSocialFeed,
  deleteUploadedMedia,
} from '@/queries/admin'
import { parseStoredArticleContent } from '@/routes/berita.$slug'

type AdminTab =
  | 'profil'
  | 'destinasi'
  | 'galeri'
  | 'paket'
  | 'produk'
  | 'berita'
  | 'sosmed'

type ArticleCategoryType = 'BERITA DESA' | 'AGENDA DESA'

const MONTHS_ID_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MEI',
  'JUN',
  'JUL',
  'AGU',
  'SEP',
  'OKT',
  'NOV',
  'DES',
]

function formatIsoDateToDisplay(isoDate: string): string {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.split('-')
  if (!y || !m || !d) return isoDate
  const monthIdx = Math.max(0, Math.min(11, Number(m) - 1))
  return `${d.padStart(2, '0')} ${MONTHS_ID_SHORT[monthIdx]} ${y}`
}

function parseDisplayDateToIso(displayDate: string): string {
  if (!displayDate) return new Date().toISOString().slice(0, 10)
  if (/^\d{4}-\d{2}-\d{2}$/.test(displayDate.trim())) {
    return displayDate.trim()
  }
  const parts = displayDate.trim().toUpperCase().split(/\s+/)
  if (parts.length >= 3) {
    const day = parts[0].padStart(2, '0')
    const monthIdx = MONTHS_ID_SHORT.indexOf(parts[1].slice(0, 3))
    const year = parts[2]
    if (monthIdx !== -1 && /^\d{4}$/.test(year)) {
      const month = String(monthIdx + 1).padStart(2, '0')
      return `${year}-${month}-${day}`
    }
  }
  return new Date().toISOString().slice(0, 10)
}

function formatTime24To12AmPm(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24
  const [hStr, mStr] = time24.split(':')
  const h = Number(hStr)
  if (Number.isNaN(h)) return time24
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${String(hour12).padStart(2, '0')}:${mStr} ${period}`
}

function parseTimeRangeToInputs(rawTime: string): {
  start: string
  end: string
} {
  const matches = rawTime.match(/(\d{1,2})[:.](\d{2})\s*(AM|PM)?/gi)
  if (!matches || matches.length === 0) {
    return { start: '08:00', end: '' }
  }

  const to24 = (token: string): string => {
    const m = token.match(/(\d{1,2})[:.](\d{2})\s*(AM|PM)?/i)
    if (!m) return '08:00'
    let h = Number(m[1])
    const min = m[2]
    const ampm = (m[3] || '').toUpperCase()
    if (ampm === 'PM' && h < 12) h += 12
    if (ampm === 'AM' && h === 12) h = 0
    return `${String(h).padStart(2, '0')}:${min}`
  }

  return {
    start: to24(matches[0]),
    end: matches[1] ? to24(matches[1]) : '',
  }
}

export const Route = createFileRoute('/admin')({
  loader: async () => await getAdminDashboardData(),
  component: AdminDashboardPage,
})

function RichArticleEditor({
  value,
  onChange,
}: {
  value: string
  onChange: (html: string) => void
}) {
  const editorRef = useRef<HTMLDivElement>(null)
  const [insertingImg, setInsertingImg] = useState(false)

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || ''
    }
  }, [value])

  const execFormat = (command: string, commandValue?: string) => {
    editorRef.current?.focus()
    document.execCommand(command, false, commandValue)
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML)
    }
  }

  const handleInsertImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setInsertingImg(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const json = (await res.json()) as { url?: string; error?: string }
      if (res.ok && json.url) {
        editorRef.current?.focus()
        const imgHtml = `<p><img src="${json.url}" alt="Dokumentasi Artikel" style="max-width:100%;border-radius:12px;margin:12px 0;" /></p><p><br></p>`
        document.execCommand('insertHTML', false, imgHtml)
        if (editorRef.current) {
          onChange(editorRef.current.innerHTML)
        }
      } else {
        alert(json.error || 'Gagal menyisipkan gambar')
      }
    } catch {
      alert('Terjadi kesalahan saat mengunggah gambar ke artikel')
    } finally {
      setInsertingImg(false)
      e.target.value = ''
    }
  }

  return (
    <div className="rounded-xl border border-slate-300 overflow-hidden bg-white focus-within:border-[#0f3456]">
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 bg-slate-50 border-b border-slate-200">
        <button
          type="button"
          title="Tebal (Bold)"
          onClick={() => execFormat('bold')}
          className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700 cursor-pointer"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          title="Miring (Italic)"
          onClick={() => execFormat('italic')}
          className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700 cursor-pointer"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          title="Garis Bawah (Underline)"
          onClick={() => execFormat('underline')}
          className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700 cursor-pointer"
        >
          <Underline className="w-3.5 h-3.5" />
        </button>

        <span className="h-4 w-px bg-slate-300 mx-1" />

        <button
          type="button"
          title="Subjudul"
          onClick={() => execFormat('formatBlock', 'H2')}
          className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700 cursor-pointer"
        >
          <Heading2 className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          title="Daftar Poin (Bullet)"
          onClick={() => execFormat('insertUnorderedList')}
          className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700 cursor-pointer"
        >
          <List className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          title="Daftar Bernomor"
          onClick={() => execFormat('insertOrderedList')}
          className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700 cursor-pointer"
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>

        <span className="h-4 w-px bg-slate-300 mx-1" />

        <label
          title="Sisipkan Gambar ke Isi Artikel"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-100/80 hover:bg-sky-200/80 text-[#0f3456] text-[11px] font-bold cursor-pointer transition-colors"
        >
          <ImagePlus className="w-3.5 h-3.5" />
          <span>{insertingImg ? 'Mengunggah...' : 'Sisipkan Gambar'}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleInsertImage}
            disabled={insertingImg}
            className="hidden"
          />
        </label>
      </div>

      <div
        ref={editorRef}
        contentEditable
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        data-placeholder="Tulis isi lengkap berita di sini... Blok teks lalu klik B / I / U untuk menebalkan atau memiringkan."
        className="min-h-[190px] max-h-[380px] overflow-y-auto px-3.5 py-2.5 text-xs text-slate-800 leading-relaxed focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 [&_h2]:text-base [&_h2]:font-extrabold [&_h2]:text-[#0f3456] [&_h2]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_img]:rounded-xl [&_img]:my-2"
      />
    </div>
  )
}

function ImageUploaderField({
  label,
  value,
  onChange,
  accept = 'image/*,video/*',
}: {
  label: string
  value: string
  onChange: (url: string) => void
  accept?: string
}) {
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const json = (await res.json()) as { url?: string; error?: string }
      if (res.ok && json.url) {
        onChange(json.url)
      } else {
        alert(json.error || 'Gagal mengunggah file')
      }
    } catch {
      alert('Terjadi kesalahan saat mengunggah file')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleRemoveImage = async () => {
    if (!value) return
    setDeleting(true)
    try {
      await deleteUploadedMedia({ data: value })
    } finally {
      onChange('')
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-slate-700">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="URL file atau unggah ke R2..."
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-[#0f3456] focus:outline-none"
        />
        <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0f3456] text-xs font-semibold cursor-pointer transition-colors shrink-0">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Mengunggah...' : 'Upload R2'}</span>
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            disabled={uploading || deleting}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            title="Hapus gambar"
            disabled={deleting}
            onClick={handleRemoveImage}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs font-semibold cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{deleting ? 'Menghapus...' : 'Hapus'}</span>
          </button>
        )}
      </div>
      {value && (
        <div className="pt-1">
          <img
            src={value}
            alt="Preview"
            className="h-20 w-32 object-cover rounded-lg border border-slate-200 bg-slate-100"
          />
        </div>
      )}
    </div>
  )
}

function FileOrLinkUploaderField({
  label,
  value,
  onChange,
  accept,
  placeholder = 'URL file atau unggah ke R2...',
  helperText,
}: {
  label: string
  value: string
  onChange: (url: string) => void
  accept: string
  placeholder?: string
  helperText?: string
}) {
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const json = (await res.json()) as { url?: string; error?: string }
      if (res.ok && json.url) {
        onChange(json.url)
      } else {
        alert(json.error || 'Gagal mengunggah file')
      }
    } catch {
      alert('Terjadi kesalahan saat mengunggah file')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleRemove = async () => {
    if (!value) return
    setDeleting(true)
    try {
      if (value.includes('/api/media/')) {
        await deleteUploadedMedia({ data: value })
      }
    } finally {
      onChange('')
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-slate-700">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-[#0f3456] focus:outline-none bg-white"
        />
        <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0f3456] text-xs font-semibold cursor-pointer transition-colors shrink-0">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Mengunggah...' : 'Upload R2'}</span>
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            disabled={uploading || deleting}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            title="Hapus file"
            disabled={deleting}
            onClick={handleRemove}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs font-semibold cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{deleting ? '...' : 'Hapus'}</span>
          </button>
        )}
      </div>
      {helperText && (
        <p className="text-[11px] text-slate-400">{helperText}</p>
      )}
    </div>
  )
}

function AdminDashboardPage() {
  const data = Route.useLoaderData()
  const router = useRouter()

  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const [activeTab, setActiveTab] = useState<AdminTab>('berita')
  const [toast, setToast] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // 1. Profil
  const [profilForm, setProfilForm] = useState({
    id: data.profil?.id,
    title: data.profil?.title || 'Profil Karang Pakuan',
    description: data.profil?.description || '',
    imageUrl: data.profil?.imageUrl || '',
    shortProfileImage: data.profil?.shortProfileImage || '',
    historyImage: data.profil?.historyImage || '',
    pokdarwisImage: data.profil?.pokdarwisImage || '',
    whatsapp1: data.profil?.whatsapp1 || '6281318375641',
    whatsapp2: data.profil?.whatsapp2 || '',
    instagramHandle: data.profil?.instagramHandle || '@pokdarwis_tembong_agung',
    profilPageText: data.profilPageText,
  })

  useEffect(() => {
    setProfilForm({
      id: data.profil?.id,
      title: data.profil?.title || 'Profil Karang Pakuan',
      description: data.profil?.description || '',
      imageUrl: data.profil?.imageUrl || '',
      shortProfileImage: data.profil?.shortProfileImage || '',
      historyImage: data.profil?.historyImage || '',
      pokdarwisImage: data.profil?.pokdarwisImage || '',
      whatsapp1: data.profil?.whatsapp1 || '6281318375641',
      whatsapp2: data.profil?.whatsapp2 || '',
      instagramHandle: data.profil?.instagramHandle || '@pokdarwis_tembong_agung',
      profilPageText: data.profilPageText,
    })
  }, [data.profil, data.profilPageText])

  // 1b. Visi Desa
  const [visiForm, setVisiForm] = useState({
    id: data.vision?.id,
    period: data.vision?.period || 'Periode 2019–2024',
    visionTitle: data.vision?.visionTitle || 'BERKAH',
    quote:
      data.vision?.quote ||
      '“Berkah adalah bertambahnya kebaikan yang terus menerus, baik kebaikan material (duniawi) maupun kebaikan spiritual (Ukhrawi).”',
  })

  useEffect(() => {
    setVisiForm({
      id: data.vision?.id,
      period: data.vision?.period || 'Periode 2019–2024',
      visionTitle: data.vision?.visionTitle || 'BERKAH',
      quote:
        data.vision?.quote ||
        '“Berkah adalah bertambahnya kebaikan yang terus menerus, baik kebaikan material (duniawi) maupun kebaikan spiritual (Ukhrawi).”',
    })
  }, [data.vision])

  // 1c. Misi Desa
  const emptyMisiForm = {
    id: undefined as number | undefined,
    sortOrder: (data.missions?.length || 0) + 1,
    title: '',
    description: '',
  }
  const [misiForm, setMisiForm] = useState(emptyMisiForm)

  // 2. Destinasi
  const defaultActivitiesList = [
    {
      icon: 'alam' as const,
      judul: 'Wisata Alam',
      deskripsi:
        'Menikmati panorama alam, pemandangan danau, dan suasana pedesaan yang asri.',
    },
    {
      icon: 'outdoor' as const,
      judul: 'Aktivitas Outdoor',
      deskripsi:
        'Trekking, jelajah area perbukitan terbuka, atau beragam aktivitas kelompok.',
    },
    {
      icon: 'edukasi' as const,
      judul: 'Wisata Edukasi',
      deskripsi:
        'Belajar konservasi alam, lingkungan ekowisata, dan kekayaan kearifan lokal.',
    },
    {
      icon: 'komunitas' as const,
      judul: 'Kegiatan Komunitas',
      deskripsi:
        'Ruang berkumpul masyarakat, pentas budaya, dan perhelatan event desa.',
    },
  ]

  const emptyDestForm = {
    id: undefined as number | undefined,
    title: '',
    slug: '',
    badgeLocation: '',
    subLocation: 'Waduk Jatigede, Sumedang',
    isFeatured: 1,
    description: '',
    imageUrl: '',
    locationText: 'Desa Karangpakuan, Sumedang',
    operatingHours: '08.00 – 17.00 WIB',
    ticketPrice: 'Rp10.000',
    ticketUnit: '/ orang',
    highlightsText: 'Wisata Alam, Spot Foto',
    activitiesList: defaultActivitiesList,
    facilitiesText:
      'Area Parkir, Toilet Bersih, Gazebo Santai, Warung Kuliner, Musholla, Fasilitas Lainnya',
  }
  const [destForm, setDestForm] = useState(emptyDestForm)

  // 3. Galeri
  const emptyGaleriForm = {
    id: undefined as number | undefined,
    type: 'foto' as 'foto' | 'video',
    title: '',
    subtitle: '',
    duration: '02:30',
    mediaUrl: '',
    thumbnailUrl: '',
  }
  const [galeriForm, setGaleriForm] = useState(emptyGaleriForm)

  // 4. Paket Wisata
  const emptyPaketForm = {
    id: undefined as number | undefined,
    title: '',
    slug: '',
    categoryBadge: 'EDUKASI & ALAM',
    duration: '1 Hari (08.00 – 16.00)',
    capacity: 'Min. 10 Orang',
    price: 'Rp85.000',
    priceUnit: '/ orang',
    groupPrice: '',
    groupPriceUnit: '/ kelompok',
    isPopular: 0,
    description: '',
    rundownUrl: '',
    facilitiesText: 'Pemandu lokal, Tiket masuk, Makan siang liwet, Dokumentasi',
    commonFacilitiesText: 'Area Parkir, Toilet / WC Umum, Musholla',
    isBarcodeImage: false,
    barcodeMapUrl: '',
    videoUrl: '',
    imageUrl: '',
  }
  const [paketForm, setPaketForm] = useState(emptyPaketForm)

  // 5. Produk Lokal UMKM
  const emptyProdukForm = {
    id: undefined as number | undefined,
    productName: '',
    badge: 'OLAHAN PANGAN',
    badgeColor: 'bg-amber-600 text-white',
    category: 'PRODUK UMKM DESA',
    description: '',
    price: 'Rp15.000 / pack',
    imageUrl: '',
    isFeatured: 1,
  }
  const [produkForm, setProdukForm] = useState(emptyProdukForm)

  // 6. Berita & Agenda
  const todayIso = new Date().toISOString().slice(0, 10)
  const emptyBeritaForm = {
    id: undefined as number | undefined,
    category: 'BERITA DESA' as ArticleCategoryType,
    title: '',
    slug: '',
    dateIso: todayIso,
    summary: '',
    content: '',
    imageCaption: '',
    eventStartTime: '08:00',
    eventEndTime: '16:00',
    eventLocation: 'Kawasan Basisir Muda Demang (BMD)',
    eventDescription: '',
    imageUrl: '',
  }
  const [beritaForm, setBeritaForm] = useState(emptyBeritaForm)

  // 7. Konten Sosial Media (Instagram & TikTok)
  const emptySosmedForm = {
    id: undefined as number | undefined,
    platform: 'instagram' as 'instagram' | 'tiktok',
    postUrl: '',
    thumbnailUrl: '',
    captionOrTitle: '',
    viewsCount: '12,4 rb',
    isCarousel: 1,
    sortOrder: 1,
  }
  const [sosmedForm, setSosmedForm] = useState(emptySosmedForm)

  const notify = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  // ==================== LOGIN VIEW ====================
  if (!data.authenticated) {
    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault()
      setLoggingIn(true)
      setLoginError('')
      try {
        const res = await loginAdmin({ data: password })
        if (res.success) {
          await router.invalidate()
        } else {
          setLoginError(res.message)
        }
      } catch {
        setLoginError('Gagal memproses login')
      } finally {
        setLoggingIn(false)
      }
    }

    return (
      <div className="min-h-screen bg-[#07192c] flex items-center justify-center px-4 pt-8 pb-12">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#0f3456] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#0f3456]">
              Admin Desa Wisata
            </h1>
            <p className="text-xs text-slate-500">
              Masuk untuk mengelola konten database Cloudflare D1 Karang Pakuan
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password Admin
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password admin..."
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-[#0f3456] focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="text-xs font-semibold text-red-600">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-[#0f3456] hover:bg-[#164775] text-white text-sm font-semibold py-3 rounded-xl transition-colors cursor-pointer"
            >
              {loggingIn ? 'Memeriksa...' : 'Masuk ke Dashboard'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  const handleLogout = async () => {
    await logoutAdmin()
    await router.invalidate()
  }

  const featuredProductsCount = data.products.filter(
    (p) => p.isFeatured === 1,
  ).length

  const igFeeds = (data.socialFeeds || []).filter(
    (s) => s.platform === 'instagram',
  )
  const tiktokFeeds = (data.socialFeeds || []).filter(
    (s) => s.platform === 'tiktok',
  )

  const tabs: {
    id: AdminTab
    label: string
    icon: React.ReactNode
    count?: number
  }[] = [
    {
      id: 'berita',
      label: 'Berita & Agenda',
      icon: <Newspaper className="w-4 h-4" />,
      count: data.articles.length,
    },
    {
      id: 'sosmed',
      label: 'Konten Sosmed',
      icon: <Share2 className="w-4 h-4" />,
      count: (data.socialFeeds || []).length,
    },
    {
      id: 'destinasi',
      label: 'Destinasi',
      icon: <MapPin className="w-4 h-4" />,
      count: data.destinations.length,
    },
    {
      id: 'paket',
      label: 'Paket Wisata',
      icon: <Briefcase className="w-4 h-4" />,
      count: data.packages.length,
    },
    {
      id: 'produk',
      label: 'Produk Lokal',
      icon: <ShoppingBag className="w-4 h-4" />,
      count: data.products.length,
    },
    {
      id: 'galeri',
      label: 'Galeri Media',
      icon: <ImageIcon className="w-4 h-4" />,
      count: data.galleries.length,
    },
    {
      id: 'profil',
      label: 'Profil Desa',
      icon: <Building2 className="w-4 h-4" />,
    },
  ]

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Header */}
        <div className="bg-[#0f3456] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
          <div>
            <span className="text-[11px] font-bold tracking-widest uppercase text-sky-300">
              CONTENT MANAGEMENT SYSTEM (D1 + R2)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Dashboard Admin Karang Pakuan
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-1">
              Data yang disimpan di sini langsung tersinkronisasi dengan seluruh
              halaman publik website.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
            >
              <span>Lihat Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-500/90 hover:bg-red-600 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Toast Notifikasi */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        {/* Navigasi Tab */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-2xs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#0f3456] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] ${
                    activeTab === tab.id
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ==================== TAB: KONTEN SOSMED (IG & TIKTOK) ==================== */}
        {activeTab === 'sosmed' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                setSaving(true)
                await saveSocialFeed({ data: sosmedForm })
                setSosmedForm({
                  ...emptySosmedForm,
                  platform: sosmedForm.platform,
                })
                setSaving(false)
                notify(
                  sosmedForm.id
                    ? 'Konten media sosial berhasil diperbarui!'
                    : 'Konten media sosial berhasil ditambahkan ke Beranda!',
                )
                await router.invalidate()
              }}
              className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 self-start"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#0f3456]">
                  {sosmedForm.id
                    ? 'Edit Konten Media Sosial'
                    : 'Tambah Konten Pilihan IG / TikTok'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Cukup tempel (paste) link postingan Instagram atau video
                  TikTok pilihan untuk ditampilkan di Beranda.
                </p>
              </div>

              {/* Pemilih Platform */}
              <div className="grid grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-slate-100 border border-slate-200/80">
                <button
                  type="button"
                  onClick={() =>
                    setSosmedForm({
                      ...sosmedForm,
                      platform: 'instagram',
                    })
                  }
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    sosmedForm.platform === 'instagram'
                      ? 'bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>Instagram (Maks. 6)</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSosmedForm({
                      ...sosmedForm,
                      platform: 'tiktok',
                    })
                  }
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    sosmedForm.platform === 'tiktok'
                      ? 'bg-slate-950 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>TikTok (Maks. 3)</span>
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  {sosmedForm.platform === 'instagram'
                    ? 'Link Postingan / Reels Instagram'
                    : 'Link Video TikTok'}
                </label>
                <input
                  type="url"
                  required
                  value={sosmedForm.postUrl}
                  onChange={(e) =>
                    setSosmedForm({ ...sosmedForm, postUrl: e.target.value })
                  }
                  placeholder={
                    sosmedForm.platform === 'instagram'
                      ? 'https://www.instagram.com/p/XXXXXXX/ atau /reel/XXXXXXX/'
                      : 'https://www.tiktok.com/@desa_karangpakuan/video/7400000000000'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
                <p className="text-[11px] text-slate-400">
                  Gunakan URL langsung ke postingan/video (bukan URL profil) agar
                  embed dapat diputar otomatis.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Judul Singkat / Caption
                </label>
                <input
                  required
                  value={sosmedForm.captionOrTitle}
                  onChange={(e) =>
                    setSosmedForm({
                      ...sosmedForm,
                      captionOrTitle: e.target.value,
                    })
                  }
                  placeholder={
                    sosmedForm.platform === 'instagram'
                      ? 'Contoh: Suasana Sore di Basisir Muda Demang'
                      : 'Contoh: Wisata Perahu Waduk Jatigede Karang Pakuan'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={sosmedForm.sortOrder}
                    onChange={(e) =>
                      setSosmedForm({
                        ...sosmedForm,
                        sortOrder: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>

                {sosmedForm.platform === 'tiktok' ? (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Jumlah Views (Tampilan)
                    </label>
                    <input
                      value={sosmedForm.viewsCount}
                      onChange={(e) =>
                        setSosmedForm({
                          ...sosmedForm,
                          viewsCount: e.target.value,
                        })
                      }
                      placeholder="12,4 rb"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                    />
                  </div>
                ) : (
                  <div className="flex items-end pb-1">
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sosmedForm.isCarousel === 1}
                        onChange={(e) =>
                          setSosmedForm({
                            ...sosmedForm,
                            isCarousel: e.target.checked ? 1 : 0,
                          })
                        }
                      />
                      <span>Tampilkan Ikon Multi-Foto / Reels</span>
                    </label>
                  </div>
                )}
              </div>

              <ImageUploaderField
                label="Thumbnail Cover Custom (Opsional — kosongkan jika ingin embed otomatis)"
                value={sosmedForm.thumbnailUrl}
                accept="image/*"
                onChange={(url) =>
                  setSosmedForm({ ...sosmedForm, thumbnailUrl: url })
                }
              />

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#ea7c1d] hover:bg-[#d66d12] text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {saving
                      ? 'Menyimpan...'
                      : sosmedForm.id
                        ? 'Simpan Perubahan'
                        : 'Tambahkan ke Beranda'}
                  </span>
                </button>
                {sosmedForm.id && (
                  <button
                    type="button"
                    onClick={() => setSosmedForm(emptySosmedForm)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            {/* Daftar Konten IG & TikTok Terdaftar */}
            <div className="lg:col-span-7 space-y-5">
              {/* Daftar Instagram */}
              <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0f3456]">
                    Konten Instagram Terpilih ({igFeeds.length}/6 slot tampil di
                    Beranda)
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    @pokdarwis_tembong_agung
                  </span>
                </div>

                {igFeeds.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center bg-slate-50 rounded-2xl">
                    Belum ada postingan Instagram pilihan. Tambahkan link
                    postingan melalui form di sebelah kiri.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {igFeeds.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                            {item.thumbnailUrl ? (
                              <img
                                src={item.thumbnailUrl}
                                alt={item.captionOrTitle || 'IG'}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span>#{item.sortOrder ?? 1}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#0f3456] truncate">
                              {item.captionOrTitle || 'Postingan Instagram'}
                            </p>
                            <a
                              href={item.postUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-sky-700 hover:underline truncate block"
                            >
                              {item.postUrl}
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            title="Edit"
                            onClick={() =>
                              setSosmedForm({
                                id: item.id,
                                platform: 'instagram',
                                postUrl: item.postUrl,
                                thumbnailUrl: item.thumbnailUrl || '',
                                captionOrTitle: item.captionOrTitle || '',
                                viewsCount: '12,4 rb',
                                isCarousel: item.isCarousel ?? 1,
                                sortOrder: item.sortOrder ?? 1,
                              })
                            }
                            className="p-2 rounded-lg bg-sky-50 text-[#0f3456] hover:bg-sky-100 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Hapus"
                            onClick={async () => {
                              if (!confirm('Hapus postingan Instagram ini?'))
                                return
                              await deleteSocialFeed({ data: item.id })
                              notify('Postingan Instagram dihapus')
                              await router.invalidate()
                            }}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Daftar TikTok */}
              <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0f3456]">
                    Video TikTok Terpilih ({tiktokFeeds.length}/3 slot tampil di
                    Beranda)
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    @desa_karangpakuan
                  </span>
                </div>

                {tiktokFeeds.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center bg-slate-50 rounded-2xl">
                    Belum ada video TikTok pilihan. Tambahkan link video TikTok
                    melalui form di sebelah kiri.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {tiktokFeeds.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-xl bg-slate-950 text-white font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                            {item.thumbnailUrl ? (
                              <img
                                src={item.thumbnailUrl}
                                alt={item.captionOrTitle || 'TikTok'}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span>#{item.sortOrder ?? 1}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-bold text-[#0f3456] truncate">
                                {item.captionOrTitle || 'Video TikTok'}
                              </p>
                              {item.viewsCount && (
                                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600 shrink-0">
                                  {item.viewsCount} views
                                </span>
                              )}
                            </div>
                            <a
                              href={item.postUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-sky-700 hover:underline truncate block"
                            >
                              {item.postUrl}
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            title="Edit"
                            onClick={() =>
                              setSosmedForm({
                                id: item.id,
                                platform: 'tiktok',
                                postUrl: item.postUrl,
                                thumbnailUrl: item.thumbnailUrl || '',
                                captionOrTitle: item.captionOrTitle || '',
                                viewsCount: item.viewsCount || '12,4 rb',
                                isCarousel: 0,
                                sortOrder: item.sortOrder ?? 1,
                              })
                            }
                            className="p-2 rounded-lg bg-sky-50 text-[#0f3456] hover:bg-sky-100 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Hapus"
                            onClick={async () => {
                              if (!confirm('Hapus video TikTok ini?')) return
                              await deleteSocialFeed({ data: item.id })
                              notify('Video TikTok dihapus')
                              await router.invalidate()
                            }}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 1: BERITA & AGENDA ==================== */}
        {activeTab === 'berita' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                setSaving(true)

                const isAgenda = beritaForm.category === 'AGENDA DESA'
                const formattedDate = formatIsoDateToDisplay(beritaForm.dateIso)
                const cleanCaption = beritaForm.imageCaption.trim()

                if (isAgenda) {
                  const startFormatted = formatTime24To12AmPm(
                    beritaForm.eventStartTime,
                  )
                  const endFormatted = beritaForm.eventEndTime
                    ? formatTime24To12AmPm(beritaForm.eventEndTime)
                    : ''
                  const combinedTime = endFormatted
                    ? `${startFormatted} – ${endFormatted}`
                    : startFormatted

                  const headerLines: string[] = []
                  if (cleanCaption) {
                    headerLines.push(`Caption Foto: ${cleanCaption}`)
                  }
                  headerLines.push(`Waktu Pelaksanaan: ${combinedTime}`)
                  headerLines.push(`Lokasi Acara: ${beritaForm.eventLocation}`)

                  await saveNewsArticle({
                    data: {
                      id: beritaForm.id,
                      title: beritaForm.title,
                      slug: beritaForm.slug,
                      category: 'AGENDA DESA',
                      displayDate: formattedDate,
                      summary: beritaForm.eventLocation,
                      content: `${headerLines.join('\n')}\n\n${beritaForm.eventDescription}`,
                      imageUrl: beritaForm.imageUrl,
                    },
                  })
                } else {
                  const finalContent = cleanCaption
                    ? `Caption Foto: ${cleanCaption}\n\n${beritaForm.content}`
                    : beritaForm.content

                  await saveNewsArticle({
                    data: {
                      id: beritaForm.id,
                      title: beritaForm.title,
                      slug: beritaForm.slug,
                      category: 'BERITA DESA',
                      displayDate: formattedDate,
                      summary: beritaForm.summary,
                      content: finalContent,
                      imageUrl: beritaForm.imageUrl,
                    },
                  })
                }

                setBeritaForm(emptyBeritaForm)
                setSaving(false)
                notify(
                  isAgenda
                    ? 'Agenda Desa berhasil disimpan ke D1!'
                    : 'Berita Desa berhasil disimpan ke D1!',
                )
                await router.invalidate()
              }}
              className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 self-start"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#0f3456]">
                  {beritaForm.id
                    ? `Edit ${beritaForm.category === 'AGENDA DESA' ? 'Agenda Desa' : 'Berita Desa'}`
                    : 'Tambah Konten Informasi'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pilih jenis konten terlebih dahulu untuk menyesuaikan format
                  isian.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-slate-100 border border-slate-200/80">
                <button
                  type="button"
                  onClick={() =>
                    setBeritaForm({
                      ...beritaForm,
                      category: 'BERITA DESA',
                    })
                  }
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    beritaForm.category === 'BERITA DESA'
                      ? 'bg-[#0f3456] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Newspaper className="w-3.5 h-3.5" />
                  <span>Berita Desa</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setBeritaForm({
                      ...beritaForm,
                      category: 'AGENDA DESA',
                    })
                  }
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    beritaForm.category === 'AGENDA DESA'
                      ? 'bg-[#ea7c1d] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Agenda Desa</span>
                </button>
              </div>

              {beritaForm.category === 'BERITA DESA' ? (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Judul Berita
                    </label>
                    <input
                      required
                      value={beritaForm.title}
                      onChange={(e) =>
                        setBeritaForm({ ...beritaForm, title: e.target.value })
                      }
                      placeholder="Contoh: Pengembangan Kawasan Ekowisata Basisir Muda Demang"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Tanggal Publikasi (Pilih Kalender)
                    </label>
                    <input
                      type="date"
                      required
                      value={beritaForm.dateIso}
                      onClick={(e) => e.currentTarget.showPicker?.()}
                      onChange={(e) =>
                        setBeritaForm({
                          ...beritaForm,
                          dateIso: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Ringkasan Singkat Berita (Lead)
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={beritaForm.summary}
                      onChange={(e) =>
                        setBeritaForm({
                          ...beritaForm,
                          summary: e.target.value,
                        })
                      }
                      placeholder="Ringkasan 1–2 kalimat yang tampil pada kartu berita..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Isi Artikel Berita Lengkap
                    </label>
                    <RichArticleEditor
                      value={beritaForm.content}
                      onChange={(html) =>
                        setBeritaForm({
                          ...beritaForm,
                          content: html,
                        })
                      }
                    />
                  </div>

                  <ImageUploaderField
                    label="Foto Utama Berita"
                    value={beritaForm.imageUrl}
                    onChange={(url) =>
                      setBeritaForm({ ...beritaForm, imageUrl: url })
                    }
                  />

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Keterangan Foto / Caption (Opsional — tampil di bawah foto)
                    </label>
                    <input
                      value={beritaForm.imageCaption}
                      onChange={(e) =>
                        setBeritaForm({
                          ...beritaForm,
                          imageCaption: e.target.value,
                        })
                      }
                      placeholder="Contoh: Suasana kunjungan wisatawan di pesisir Waduk Jatigede..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Nama Agenda / Kegiatan
                    </label>
                    <input
                      required
                      value={beritaForm.title}
                      onChange={(e) =>
                        setBeritaForm({ ...beritaForm, title: e.target.value })
                      }
                      placeholder="Contoh: Festival Budaya & Parade Perahu Jatigede"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Tanggal Pelaksanaan
                      </label>
                      <input
                        type="date"
                        required
                        value={beritaForm.dateIso}
                        onClick={(e) => e.currentTarget.showPicker?.()}
                        onChange={(e) =>
                          setBeritaForm({
                            ...beritaForm,
                            dateIso: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Jam Mulai (AM/PM)
                      </label>
                      <input
                        type="time"
                        required
                        value={beritaForm.eventStartTime}
                        onClick={(e) => e.currentTarget.showPicker?.()}
                        onChange={(e) =>
                          setBeritaForm({
                            ...beritaForm,
                            eventStartTime: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Jam Selesai (Opsional)
                      </label>
                      <input
                        type="time"
                        value={beritaForm.eventEndTime}
                        onClick={(e) => e.currentTarget.showPicker?.()}
                        onChange={(e) =>
                          setBeritaForm({
                            ...beritaForm,
                            eventEndTime: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Lokasi Pelaksanaan Acara
                    </label>
                    <input
                      required
                      value={beritaForm.eventLocation}
                      onChange={(e) =>
                        setBeritaForm({
                          ...beritaForm,
                          eventLocation: e.target.value,
                        })
                      }
                      placeholder="Contoh: Kawasan Basisir Muda Demang (BMD)"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Deskripsi &amp; Rangkaian Agenda
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={beritaForm.eventDescription}
                      onChange={(e) =>
                        setBeritaForm({
                          ...beritaForm,
                          eventDescription: e.target.value,
                        })
                      }
                      placeholder="Jelaskan tujuan acara, susunan kegiatan, dan peserta yang dapat hadir..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                    />
                  </div>

                  <ImageUploaderField
                    label="Poster / Banner Agenda (Opsional)"
                    value={beritaForm.imageUrl}
                    onChange={(url) =>
                      setBeritaForm({ ...beritaForm, imageUrl: url })
                    }
                  />

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Keterangan Poster / Caption (Opsional)
                    </label>
                    <input
                      value={beritaForm.imageCaption}
                      onChange={(e) =>
                        setBeritaForm({
                          ...beritaForm,
                          imageCaption: e.target.value,
                        })
                      }
                      placeholder="Kosongkan jika tidak perlu keterangan di bawah poster..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#ea7c1d] hover:bg-[#d66d12] text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {saving
                      ? 'Menyimpan...'
                      : beritaForm.id
                        ? 'Simpan Perubahan'
                        : beritaForm.category === 'AGENDA DESA'
                          ? 'Publikasikan Agenda'
                          : 'Publikasikan Berita'}
                  </span>
                </button>
                {beritaForm.id && (
                  <button
                    type="button"
                    onClick={() => setBeritaForm(emptyBeritaForm)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-6 space-y-3">
              {data.articles.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                  Belum ada data di tabel <code>berita</code> D1. Tambahkan
                  Berita Desa atau Agenda Desa lewat form di sebelah kiri.
                </div>
              ) : (
                data.articles.map((item) => {
                  const isAgenda = item.category
                    .toUpperCase()
                    .includes('AGENDA')

                  return (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              isAgenda
                                ? 'bg-orange-100 text-[#ea7c1d]'
                                : 'bg-sky-100 text-[#0f3456]'
                            }`}
                          >
                            {isAgenda ? 'AGENDA DESA' : 'BERITA DESA'}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">
                            {item.displayDate}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#0f3456] truncate">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-500 truncate">
                          {item.summary}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => {
                            const parsed = parseStoredArticleContent(
                              item.content,
                              item.summary,
                            )
                            const dateIso = parseDisplayDateToIso(
                              item.displayDate,
                            )

                            if (isAgenda) {
                              const times = parseTimeRangeToInputs(
                                parsed.eventTime,
                              )
                              setBeritaForm({
                                id: item.id,
                                category: 'AGENDA DESA',
                                title: item.title,
                                slug: item.slug,
                                dateIso,
                                summary: '',
                                content: '',
                                imageCaption: parsed.caption,
                                eventStartTime: times.start,
                                eventEndTime: times.end,
                                eventLocation: parsed.eventLocation,
                                eventDescription: parsed.body,
                                imageUrl: item.imageUrl || '',
                              })
                            } else {
                              setBeritaForm({
                                id: item.id,
                                category: 'BERITA DESA',
                                title: item.title,
                                slug: item.slug,
                                dateIso,
                                summary: item.summary,
                                content: parsed.body,
                                imageCaption: parsed.caption,
                                eventStartTime: '08:00',
                                eventEndTime: '16:00',
                                eventLocation:
                                  'Kawasan Basisir Muda Demang (BMD)',
                                eventDescription: '',
                                imageUrl: item.imageUrl || '',
                              })
                            }
                          }}
                          className="p-2 rounded-lg bg-sky-50 text-[#0f3456] hover:bg-sky-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Hapus"
                          onClick={async () => {
                            if (!confirm('Hapus konten ini?')) return
                            await deleteNewsArticle({ data: item.id })
                            notify('Konten dihapus')
                            await router.invalidate()
                          }}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: DESTINASI ==================== */}
        {activeTab === 'destinasi' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                setSaving(true)
                try {
                  await saveDestination({
                    data: {
                      id: destForm.id,
                      title: destForm.title,
                      slug: destForm.slug,
                      badgeLocation: destForm.badgeLocation,
                      subLocation: destForm.subLocation,
                      isFeatured: destForm.isFeatured,
                      description: destForm.description,
                      imageUrl: destForm.imageUrl,
                      locationText: destForm.locationText,
                      operatingHours: destForm.operatingHours,
                      ticketPrice: destForm.ticketPrice,
                      ticketUnit: destForm.ticketUnit,
                      highlightsText: destForm.highlightsText,
                      activitiesJson: JSON.stringify(destForm.activitiesList),
                      facilitiesText: destForm.facilitiesText,
                    },
                  })
                  setDestForm(emptyDestForm)
                  notify(
                    destForm.id
                      ? 'Perubahan destinasi berhasil disimpan!'
                      : 'Destinasi baru berhasil ditambahkan ke D1!',
                  )
                  await router.invalidate()
                } catch (err) {
                  alert(
                    err instanceof Error
                      ? err.message
                      : 'Gagal menyimpan destinasi ke database.',
                  )
                } finally {
                  setSaving(false)
                }
              }}
              className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 self-start"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#0f3456]">
                  {destForm.id
                    ? 'Edit Konten Halaman Destinasi'
                    : 'Tambah / Atur Konten Destinasi'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Semua keterangan, harga tiket, aktivitas, dan fasilitas di
                  halaman <code>/destinasi</code> dikelola di sini.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Nama Utama Destinasi
                </label>
                <input
                  required
                  value={destForm.title}
                  onChange={(e) =>
                    setDestForm({ ...destForm, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Badge Nama di Foto
                  </label>
                  <input
                    value={destForm.badgeLocation}
                    onChange={(e) =>
                      setDestForm({
                        ...destForm,
                        badgeLocation: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Sub Lokasi (Kanan Bawah Foto)
                  </label>
                  <input
                    value={destForm.subLocation}
                    onChange={(e) =>
                      setDestForm({ ...destForm, subLocation: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Lokasi Teks
                  </label>
                  <input
                    value={destForm.locationText}
                    onChange={(e) =>
                      setDestForm({ ...destForm, locationText: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Jam Operasional
                  </label>
                  <input
                    value={destForm.operatingHours}
                    onChange={(e) =>
                      setDestForm({
                        ...destForm,
                        operatingHours: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Harga Tiket
                  </label>
                  <input
                    value={destForm.ticketPrice}
                    onChange={(e) =>
                      setDestForm({ ...destForm, ticketPrice: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Deskripsi Utama Destinasi
                </label>
                <textarea
                  required
                  rows={4}
                  value={destForm.description}
                  onChange={(e) =>
                    setDestForm({ ...destForm, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Daya Tarik Utama (pisahkan dengan koma)
                </label>
                <input
                  value={destForm.highlightsText}
                  onChange={(e) =>
                    setDestForm({
                      ...destForm,
                      highlightsText: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="space-y-2.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs font-extrabold text-[#0f3456]">
                  4 Kartu &ldquo;Daya Tarik &amp; Aktivitas&rdquo;
                </p>
                {destForm.activitiesList.map((act, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-white p-2.5 rounded-xl border border-slate-200/80"
                  >
                    <input
                      value={act.judul}
                      onChange={(e) => {
                        const updated = [...destForm.activitiesList]
                        updated[idx] = { ...act, judul: e.target.value }
                        setDestForm({ ...destForm, activitiesList: updated })
                      }}
                      className="sm:col-span-4 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                      placeholder="Judul kartu"
                    />
                    <input
                      value={act.deskripsi}
                      onChange={(e) => {
                        const updated = [...destForm.activitiesList]
                        updated[idx] = { ...act, deskripsi: e.target.value }
                        setDestForm({ ...destForm, activitiesList: updated })
                      }}
                      className="sm:col-span-8 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      placeholder="Keterangan singkat aktivitas"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Fasilitas Lengkap (pisahkan dengan koma)
                </label>
                <input
                  value={destForm.facilitiesText}
                  onChange={(e) =>
                    setDestForm({
                      ...destForm,
                      facilitiesText: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={destForm.isFeatured === 1}
                  onChange={(e) =>
                    setDestForm({
                      ...destForm,
                      isFeatured: e.target.checked ? 1 : 0,
                    })
                  }
                />
                <span>Tampilkan sebagai Destinasi Unggulan di Beranda</span>
              </label>

              <ImageUploaderField
                label="Foto Utama Destinasi"
                value={destForm.imageUrl}
                onChange={(url) =>
                  setDestForm({ ...destForm, imageUrl: url })
                }
              />

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#ea7c1d] hover:bg-[#d66d12] text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  {saving
                    ? 'Menyimpan...'
                    : destForm.id
                      ? 'Simpan Perubahan Destinasi'
                      : 'Simpan Destinasi'}
                </button>
                {destForm.id && (
                  <button
                    type="button"
                    onClick={() => setDestForm(emptyDestForm)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-6 space-y-3">
              {data.destinations.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                  Belum ada data destinasi di database D1. Klik{' '}
                  <strong>Simpan Destinasi</strong> di samping untuk menyimpan
                  dan mengganti foto serta keterangannya.
                </div>
              ) : (
                data.destinations.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-sky-700 uppercase">
                        {item.badgeLocation || 'Destinasi'} • {item.ticketPrice}
                      </span>
                      <h3 className="text-sm font-bold text-[#0f3456] truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">
                        {item.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          let parsedActs = defaultActivitiesList
                          try {
                            if (item.activitiesJson) {
                              const arr = JSON.parse(item.activitiesJson)
                              if (Array.isArray(arr) && arr.length > 0) {
                                parsedActs = arr
                              }
                            }
                          } catch {
                            parsedActs = defaultActivitiesList
                          }

                          let parsedFas =
                            'Area Parkir, Toilet Bersih, Gazebo Santai, Warung Kuliner, Musholla, Fasilitas Lainnya'
                          try {
                            if (item.facilitiesJson) {
                              const arr = JSON.parse(item.facilitiesJson)
                              if (Array.isArray(arr) && arr.length > 0) {
                                parsedFas = arr
                                  .map((f: { nama: string }) => f.nama)
                                  .join(', ')
                              }
                            }
                          } catch {
                            // keep default
                          }

                          setDestForm({
                            id: item.id,
                            title: item.title,
                            slug: item.slug,
                            badgeLocation: item.badgeLocation || '',
                            subLocation: item.subLocation || '',
                            isFeatured: item.isFeatured ?? 1,
                            description: item.description,
                            imageUrl: item.imageUrl || '',
                            locationText: item.locationText || '',
                            operatingHours: item.operatingHours || '',
                            ticketPrice: item.ticketPrice || '',
                            ticketUnit: item.ticketUnit || '/ orang',
                            highlightsText: item.highlightsJson
                              ? JSON.parse(item.highlightsJson).join(', ')
                              : '',
                            activitiesList: parsedActs,
                            facilitiesText: parsedFas,
                          })
                        }}
                        className="p-2 rounded-lg bg-sky-50 text-[#0f3456] hover:bg-sky-100 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm('Hapus destinasi ini?')) return
                          await deleteDestination({ data: item.id })
                          notify('Destinasi dihapus')
                          await router.invalidate()
                        }}
                        className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: PAKET WISATA ==================== */}
        {activeTab === 'paket' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                setSaving(true)
                await saveTourPackage({ data: paketForm })
                setPaketForm(emptyPaketForm)
                setSaving(false)
                notify('Paket wisata berhasil disimpan!')
                await router.invalidate()
              }}
              className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 self-start"
            >
              <h2 className="text-lg font-extrabold text-[#0f3456]">
                {paketForm.id ? 'Edit Paket Wisata' : 'Tambah Paket Wisata'}
              </h2>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Nama Paket
                </label>
                <input
                  required
                  value={paketForm.title}
                  onChange={(e) =>
                    setPaketForm({ ...paketForm, title: e.target.value })
                  }
                  placeholder="Contoh: Paket Half-Day Karangpakuan"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Badge Kategori
                </label>
                <input
                  required
                  value={paketForm.categoryBadge}
                  onChange={(e) =>
                    setPaketForm({
                      ...paketForm,
                      categoryBadge: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              {/* Harga Utama & Satuan */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Harga Utama
                  </label>
                  <input
                    required
                    value={paketForm.price}
                    onChange={(e) =>
                      setPaketForm({ ...paketForm, price: e.target.value })
                    }
                    placeholder="Rp85.000"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Satuan Harga Utama
                  </label>
                  <input
                    required
                    value={paketForm.priceUnit}
                    onChange={(e) =>
                      setPaketForm({ ...paketForm, priceUnit: e.target.value })
                    }
                    placeholder="/ orang"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Harga Kelompok / Alternatif (Opsional) */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                <p className="text-[11px] font-extrabold text-[#0f3456]">
                  Harga Kelompok / Paket Alternatif (Opsional)
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">
                      Nominal Harga
                    </label>
                    <input
                      value={paketForm.groupPrice}
                      onChange={(e) =>
                        setPaketForm({
                          ...paketForm,
                          groupPrice: e.target.value,
                        })
                      }
                      placeholder="Contoh: Rp750.000"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">
                      Satuan (Bebas)
                    </label>
                    <input
                      value={paketForm.groupPriceUnit}
                      onChange={(e) =>
                        setPaketForm({
                          ...paketForm,
                          groupPriceUnit: e.target.value,
                        })
                      }
                      placeholder="/ kelompok (10 org)"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Durasi
                  </label>
                  <input
                    required
                    value={paketForm.duration}
                    onChange={(e) =>
                      setPaketForm({ ...paketForm, duration: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Kapasitas
                  </label>
                  <input
                    required
                    value={paketForm.capacity}
                    onChange={(e) =>
                      setPaketForm({ ...paketForm, capacity: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Deskripsi Paket
                </label>
                <textarea
                  required
                  rows={4}
                  value={paketForm.description}
                  onChange={(e) =>
                    setPaketForm({ ...paketForm, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              {/* Input Rundown Kegiatan (PDF / Word) */}
              <FileOrLinkUploaderField
                label="File Rundown Kegiatan (PDF / Word .doc / .docx — Opsional)"
                value={paketForm.rundownUrl}
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                placeholder="Unggah file PDF/Word rundown atau tempel link..."
                helperText="Jika diisi, tombol 'Buka Rundown Acara' akan muncul di bawah deskripsi paket."
                onChange={(url) =>
                  setPaketForm({ ...paketForm, rundownUrl: url })
                }
              />

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Fasilitas Lengkap (pisahkan dengan koma)
                </label>
                <input
                  required
                  value={paketForm.facilitiesText}
                  onChange={(e) =>
                    setPaketForm({
                      ...paketForm,
                      facilitiesText: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Fasilitas Umum (pisahkan dengan koma)
                </label>
                <input
                  value={paketForm.commonFacilitiesText}
                  onChange={(e) =>
                    setPaketForm({
                      ...paketForm,
                      commonFacilitiesText: e.target.value,
                    })
                  }
                  placeholder="Contoh: Area Parkir, Toilet, Masjid / Musholla, Gazebo"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={paketForm.isPopular === 1}
                  onChange={(e) =>
                    setPaketForm({
                      ...paketForm,
                      isPopular: e.target.checked ? 1 : 0,
                    })
                  }
                />
                <span>Tandai sebagai Paket Terpopuler</span>
              </label>

              <ImageUploaderField
                label="Foto / Gambar QR Code Paket Wisata"
                value={paketForm.imageUrl}
                accept="image/*"
                onChange={(url) =>
                  setPaketForm({ ...paketForm, imageUrl: url })
                }
              />

              {/* Opsi Keterangan QR Code / Barcode & Link Maps Detail Destinasi */}
              <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200/80 space-y-2.5">
                <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={paketForm.isBarcodeImage}
                    onChange={(e) =>
                      setPaketForm({
                        ...paketForm,
                        isBarcodeImage: e.target.checked,
                      })
                    }
                    className="mt-0.5 accent-[#0f3456]"
                  />
                  <div>
                    <span className="font-bold text-[#0f3456] block">
                      Gambar di atas adalah QR Code / Barcode Rute Destinasi
                      (Opsional)
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Centang jika gambar paket berupa QR Code agar muncul
                      panduan scan &amp; tombol link detail rute/maps.
                    </span>
                  </div>
                </label>

                {paketForm.isBarcodeImage && (
                  <div className="space-y-1 pt-1">
                    <label className="text-[11px] font-bold text-slate-700">
                      Link Detail Destinasi / Google Maps
                    </label>
                    <input
                      type="url"
                      value={paketForm.barcodeMapUrl}
                      onChange={(e) =>
                        setPaketForm({
                          ...paketForm,
                          barcodeMapUrl: e.target.value,
                        })
                      }
                      placeholder="https://maps.google.com/... atau link itinerary QR"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                    />
                  </div>
                )}
              </div>

              {/* Opsi Video Tutorial Paket Wisata */}
              <FileOrLinkUploaderField
                label="Video Tutorial / Panduan Paket (Opsional — Upload R2 atau Link Video)"
                value={paketForm.videoUrl}
                accept="video/*"
                placeholder="Unggah file video (.mp4) atau tempel link YouTube / video..."
                helperText="Jika diisi, tombol 'Tonton Video Tutorial' akan muncul dan diputar via popup modal."
                onChange={(url) =>
                  setPaketForm({ ...paketForm, videoUrl: url })
                }
              />

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#ea7c1d] hover:bg-[#d66d12] text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  {saving
                    ? 'Menyimpan...'
                    : paketForm.id
                      ? 'Simpan Perubahan'
                      : 'Simpan Paket Wisata'}
                </button>
                {paketForm.id && (
                  <button
                    type="button"
                    onClick={() => setPaketForm(emptyPaketForm)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-6 space-y-3">
              {data.packages.map((item) => {
                const meta = parsePaketFacilitiesMeta(item.facilitiesJson)
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <span className="text-[10px] font-bold text-[#ea7c1d] uppercase">
                        {item.categoryBadge} • {item.price} {item.priceUnit}
                        {meta.groupPrice
                          ? ` | ${meta.groupPrice} ${meta.groupPriceUnit || ''}`
                          : ''}
                      </span>
                      <h3 className="text-sm font-bold text-[#0f3456] truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">
                        {item.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {meta.rundownUrl && (
                          <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 text-[10px] font-semibold">
                            Rundown Terlampir
                          </span>
                        )}
                        {meta.isBarcodeImage && (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                            QR Code + Maps
                          </span>
                        )}
                        {meta.videoUrl && (
                          <span className="px-2 py-0.5 rounded bg-orange-50 text-[#ea7c1d] text-[10px] font-semibold">
                            Video Tutorial
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const parsedMeta = parsePaketFacilitiesMeta(
                            item.facilitiesJson,
                          )
                          setPaketForm({
                            id: item.id,
                            title: item.title,
                            slug: item.slug,
                            categoryBadge: item.categoryBadge,
                            duration: item.duration,
                            capacity: item.capacity,
                            price: item.price,
                            priceUnit: item.priceUnit || '/ orang',
                            groupPrice: parsedMeta.groupPrice || '',
                            groupPriceUnit:
                              parsedMeta.groupPriceUnit || '/ kelompok',
                            isPopular: item.isPopular ?? 0,
                            description: item.description,
                            rundownUrl: parsedMeta.rundownUrl || '',
                            facilitiesText: parsedMeta.facilities.join(', '),
                            commonFacilitiesText:
                              parsedMeta.commonFacilities.join(', '),
                            isBarcodeImage: Boolean(parsedMeta.isBarcodeImage),
                            barcodeMapUrl: parsedMeta.barcodeMapUrl || '',
                            videoUrl: parsedMeta.videoUrl || '',
                            imageUrl: item.imageUrl || '',
                          })
                        }}
                        className="p-2 rounded-lg bg-sky-50 text-[#0f3456] hover:bg-sky-100 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm('Hapus paket wisata ini?')) return
                          await deleteTourPackage({ data: item.id })
                          notify('Paket wisata dihapus')
                          await router.invalidate()
                        }}
                        className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: PRODUK LOKAL UMKM ==================== */}
        {activeTab === 'produk' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                setSaving(true)
                await saveLocalProduct({ data: produkForm })
                setProdukForm(emptyProdukForm)
                setSaving(false)
                notify(
                  produkForm.id
                    ? 'Perubahan produk lokal berhasil disimpan!'
                    : 'Produk lokal baru berhasil ditambahkan!',
                )
                await router.invalidate()
              }}
              className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 self-start"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#0f3456]">
                  {produkForm.id
                    ? 'Edit Produk Lokal UMKM'
                    : 'Tambah Produk Lokal UMKM'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Semua produk tampil di halaman <code>/produk-lokal</code>.
                  Produk dengan tanda unggulan juga tampil di Beranda.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Nama Produk
                </label>
                <input
                  required
                  value={produkForm.productName}
                  onChange={(e) =>
                    setProdukForm({
                      ...produkForm,
                      productName: e.target.value,
                    })
                  }
                  placeholder="Contoh: Keripik Singkong"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Label Jenis
                  </label>
                  <input
                    required
                    value={produkForm.badge}
                    onChange={(e) =>
                      setProdukForm({ ...produkForm, badge: e.target.value })
                    }
                    placeholder="OLAHAN PANGAN"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Kategori UMKM
                  </label>
                  <input
                    required
                    value={produkForm.category}
                    onChange={(e) =>
                      setProdukForm({ ...produkForm, category: e.target.value })
                    }
                    placeholder="PRODUK UMKM DESA"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Harga &amp; Satuan
                </label>
                <input
                  required
                  value={produkForm.price}
                  onChange={(e) =>
                    setProdukForm({ ...produkForm, price: e.target.value })
                  }
                  placeholder="Rp15.000 / pack"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Deskripsi Produk
                </label>
                <textarea
                  required
                  rows={3}
                  value={produkForm.description}
                  onChange={(e) =>
                    setProdukForm({
                      ...produkForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Jelaskan keunikan, bahan baku lokal, dan rasa produk..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={produkForm.isFeatured === 1}
                  onChange={(e) =>
                    setProdukForm({
                      ...produkForm,
                      isFeatured: e.target.checked ? 1 : 0,
                    })
                  }
                  className="mt-0.5 accent-amber-600"
                />
                <div>
                  <span className="font-bold text-amber-900 block">
                    ★ Tampilkan sebagai Produk Unggulan di Beranda
                  </span>
                  <span className="text-[11px] text-amber-800/80">
                    Produk ini akan muncul di section &ldquo;Produk Lokal
                    Unggulan&rdquo; pada halaman utama (maks. 3 produk).
                  </span>
                </div>
              </label>

              <ImageUploaderField
                label="Foto Produk"
                value={produkForm.imageUrl}
                onChange={(url) =>
                  setProdukForm({ ...produkForm, imageUrl: url })
                }
              />

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#ea7c1d] hover:bg-[#d66d12] text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {saving
                      ? 'Menyimpan...'
                      : produkForm.id
                        ? 'Simpan Perubahan'
                        : 'Simpan Produk'}
                  </span>
                </button>

                {produkForm.id && (
                  <button
                    type="button"
                    onClick={() => setProdukForm(emptyProdukForm)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-600">
                  Total Produk:{' '}
                  <strong className="text-[#0f3456]">
                    {data.products.length}
                  </strong>
                </p>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>
                    Ditampilkan di Beranda: {featuredProductsCount} produk
                  </span>
                </span>
              </div>

              {data.products.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                  Belum ada produk lokal di database D1. Tambahkan produk
                  pertama melalui form di sebelah kiri.
                </div>
              ) : (
                data.products.map((item) => {
                  const isFeatured = item.isFeatured === 1

                  return (
                    <div
                      key={item.id}
                      className={`bg-white rounded-2xl border p-4 flex items-center justify-between gap-4 transition-all ${
                        isFeatured
                          ? 'border-amber-300 shadow-2xs'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-16 h-16 rounded-xl bg-slate-900 overflow-hidden shrink-0 border border-slate-200">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.productName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                              No Img
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {isFeatured && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-extrabold text-amber-900">
                                <Star className="w-3 h-3 fill-amber-500 text-amber-600" />
                                <span>Unggulan Beranda</span>
                              </span>
                            )}
                            <span className="text-[10px] font-bold text-emerald-700 uppercase">
                              {item.badge}
                              {item.price ? ` • ${item.price}` : ''}
                            </span>
                          </div>

                          <h3 className="text-sm font-bold text-[#0f3456] truncate">
                            {item.productName}
                          </h3>
                          <p className="text-xs text-slate-500 truncate">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          title={
                            isFeatured
                              ? 'Hapus dari Produk Unggulan Beranda'
                              : 'Tampilkan di Produk Unggulan Beranda'
                          }
                          onClick={async () => {
                            await saveLocalProduct({
                              data: {
                                id: item.id,
                                productName: item.productName,
                                badge: item.badge,
                                badgeColor:
                                  item.badgeColor || 'bg-amber-600 text-white',
                                category: item.category,
                                description: item.description,
                                price: item.price || '',
                                imageUrl: item.imageUrl || '',
                                isFeatured: isFeatured ? 0 : 1,
                              },
                            })
                            notify(
                              isFeatured
                                ? `"${item.productName}" dilepas dari Unggulan Beranda`
                                : `"${item.productName}" ditandai sebagai Unggulan Beranda!`,
                            )
                            await router.invalidate()
                          }}
                          className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                            isFeatured
                              ? 'bg-amber-100 border-amber-300 text-amber-700 hover:bg-amber-200'
                              : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-amber-600 hover:bg-amber-50'
                          }`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              isFeatured ? 'fill-amber-500' : ''
                            }`}
                          />
                        </button>

                        <button
                          type="button"
                          title="Edit Produk"
                          onClick={() =>
                            setProdukForm({
                              id: item.id,
                              productName: item.productName,
                              badge: item.badge,
                              badgeColor:
                                item.badgeColor || 'bg-amber-600 text-white',
                              category: item.category,
                              description: item.description,
                              price: item.price || '',
                              imageUrl: item.imageUrl || '',
                              isFeatured: item.isFeatured ?? 1,
                            })
                          }
                          className="p-2 rounded-lg bg-sky-50 text-[#0f3456] hover:bg-sky-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          title="Hapus Produk"
                          onClick={async () => {
                            if (!confirm('Hapus produk ini?')) return
                            await deleteLocalProduct({ data: item.id })
                            notify('Produk dihapus')
                            await router.invalidate()
                          }}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 5: GALERI MEDIA ==================== */}
        {activeTab === 'galeri' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                setSaving(true)
                await saveGalleryMedia({ data: galeriForm })
                setGaleriForm(emptyGaleriForm)
                setSaving(false)
                notify(
                  galeriForm.id
                    ? 'Media galeri berhasil diperbarui!'
                    : 'Media galeri berhasil ditambahkan!',
                )
                await router.invalidate()
              }}
              className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 self-start"
            >
              <h2 className="text-lg font-extrabold text-[#0f3456]">
                {galeriForm.id
                  ? 'Edit Foto / Video Galeri'
                  : 'Tambah Foto / Video Galeri'}
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Tipe Media
                  </label>
                  <select
                    value={galeriForm.type}
                    onChange={(e) =>
                      setGaleriForm({
                        ...galeriForm,
                        type: e.target.value as 'foto' | 'video',
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                  >
                    <option value="foto">Foto</option>
                    <option value="video">Video</option>
                  </select>
                </div>

                {galeriForm.type === 'video' && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Durasi Video
                    </label>
                    <input
                      value={galeriForm.duration}
                      onChange={(e) =>
                        setGaleriForm({
                          ...galeriForm,
                          duration: e.target.value,
                        })
                      }
                      placeholder="03:24"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Judul Media
                </label>
                <input
                  required
                  value={galeriForm.title}
                  onChange={(e) =>
                    setGaleriForm({ ...galeriForm, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  {galeriForm.type === 'foto'
                    ? 'Lokasi Foto (misal: Telaga Biru Pakuan)'
                    : 'Deskripsi Singkat Video'}
                </label>
                <input
                  value={galeriForm.subtitle}
                  onChange={(e) =>
                    setGaleriForm({ ...galeriForm, subtitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <ImageUploaderField
                label={
                  galeriForm.type === 'foto' ? 'File Foto' : 'File Video / URL'
                }
                value={galeriForm.mediaUrl}
                onChange={(url) =>
                  setGaleriForm({ ...galeriForm, mediaUrl: url })
                }
              />

              {galeriForm.type === 'video' && (
                <ImageUploaderField
                  label="Thumbnail Cover Video (Opsional)"
                  value={galeriForm.thumbnailUrl}
                  accept="image/*"
                  onChange={(url) =>
                    setGaleriForm({ ...galeriForm, thumbnailUrl: url })
                  }
                />
              )}

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#ea7c1d] hover:bg-[#d66d12] text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  {saving
                    ? 'Menyimpan...'
                    : galeriForm.id
                      ? 'Simpan Perubahan'
                      : 'Tambahkan ke Galeri'}
                </button>
                {galeriForm.id && (
                  <button
                    type="button"
                    onClick={() => setGaleriForm(emptyGaleriForm)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 self-start">
              {data.galleries.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-14 rounded-xl bg-slate-900 overflow-hidden shrink-0 border border-slate-200">
                      {item.thumbnailUrl || item.mediaUrl ? (
                        <img
                          src={item.thumbnailUrl || item.mediaUrl || ''}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                          {item.type.toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase text-sky-700">
                        {item.type} {item.duration ? `• ${item.duration}` : ''}
                      </span>
                      <h3 className="text-xs font-bold text-[#0f3456] truncate">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      title="Edit Media"
                      onClick={() =>
                        setGaleriForm({
                          id: item.id,
                          type:
                            item.type === 'video' ? 'video' : ('foto' as const),
                          title: item.title,
                          subtitle: item.subtitle || '',
                          duration: item.duration || '02:30',
                          mediaUrl: item.mediaUrl || '',
                          thumbnailUrl: item.thumbnailUrl || '',
                        })
                      }
                      className="p-2 rounded-lg bg-sky-50 text-[#0f3456] hover:bg-sky-100 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Hapus Media"
                      onClick={async () => {
                        if (!confirm('Hapus media galeri ini?')) return
                        await deleteGalleryMedia({ data: item.id })
                        notify('Media dihapus')
                        await router.invalidate()
                      }}
                      className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 6: PROFIL DESA & HALAMAN /PROFIL ==================== */}
        {activeTab === 'profil' && (
          <div className="space-y-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                setSaving(true)
                await saveVillageProfile({ data: profilForm })
                setSaving(false)
                notify(
                  'Seluruh teks & gambar Beranda serta Halaman /profil disimpan!',
                )
                await router.invalidate()
              }}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#0f3456]">
                  Pengaturan Keterangan &amp; Gambar Beranda + Halaman /profil
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Edit foto maupun paragraf teks yang tampil di halaman utama (
                  <code>/</code>) dan halaman profil lengkap (
                  <code>/profil</code>).
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                <h3 className="text-sm font-extrabold text-[#0f3456]">
                  A. Bagian Profil di Halaman Beranda (/) &amp; Kontak WhatsApp
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Judul Profil (Beranda)
                      </label>
                      <input
                        required
                        value={profilForm.title}
                        onChange={(e) =>
                          setProfilForm({
                            ...profilForm,
                            title: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Deskripsi Profil (Beranda)
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={profilForm.description}
                        onChange={(e) =>
                          setProfilForm({
                            ...profilForm,
                            description: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">
                          WhatsApp Utama
                        </label>
                        <input
                          value={profilForm.whatsapp1}
                          onChange={(e) =>
                            setProfilForm({
                              ...profilForm,
                              whatsapp1: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">
                          WhatsApp Cadangan
                        </label>
                        <input
                          value={profilForm.whatsapp2}
                          onChange={(e) =>
                            setProfilForm({
                              ...profilForm,
                              whatsapp2: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <ImageUploaderField
                      label="Foto Profil di Halaman Beranda (/)"
                      value={profilForm.imageUrl}
                      onChange={(url) =>
                        setProfilForm({ ...profilForm, imageUrl: url })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                <h3 className="text-sm font-extrabold text-[#0f3456]">
                  B. Section &ldquo;Profil Singkat Karang Pakuan&rdquo; (Halaman
                  /profil)
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Judul Utama Profil Singkat
                      </label>
                      <input
                        value={profilForm.profilPageText.shortProfileHeading}
                        onChange={(e) =>
                          setProfilForm({
                            ...profilForm,
                            profilPageText: {
                              ...profilForm.profilPageText,
                              shortProfileHeading: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Paragraf 1 (Letak &amp; Luas Wilayah)
                      </label>
                      <textarea
                        rows={3}
                        value={profilForm.profilPageText.shortProfileP1}
                        onChange={(e) =>
                          setProfilForm({
                            ...profilForm,
                            profilPageText: {
                              ...profilForm.profilPageText,
                              shortProfileP1: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Paragraf 2 (Potensi Ekonomi &amp; Kelembagaan)
                      </label>
                      <textarea
                        rows={3}
                        value={profilForm.profilPageText.shortProfileP2}
                        onChange={(e) =>
                          setProfilForm({
                            ...profilForm,
                            profilPageText: {
                              ...profilForm.profilPageText,
                              shortProfileP2: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Paragraf 3 (Daya Tarik Waduk Jatigede &amp; BMD)
                      </label>
                      <textarea
                        rows={3}
                        value={profilForm.profilPageText.shortProfileP3}
                        onChange={(e) =>
                          setProfilForm({
                            ...profilForm,
                            profilPageText: {
                              ...profilForm.profilPageText,
                              shortProfileP3: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <ImageUploaderField
                      label="Foto 'Profil Singkat Desa' (Halaman /profil)"
                      value={profilForm.shortProfileImage}
                      onChange={(url) =>
                        setProfilForm({
                          ...profilForm,
                          shortProfileImage: url,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                <h3 className="text-sm font-extrabold text-[#0f3456]">
                  C. Section &ldquo;Sejarah &amp; Identitas Desa&rdquo; (Halaman
                  /profil)
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2 space-y-1">
                        <label className="text-xs font-bold text-slate-700">
                          Judul Banner Foto Sejarah
                        </label>
                        <input
                          value={profilForm.profilPageText.historyImageTitle}
                          onChange={(e) =>
                            setProfilForm({
                              ...profilForm,
                              profilPageText: {
                                ...profilForm.profilPageText,
                                historyImageTitle: e.target.value,
                              },
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">
                          Tahun Berdiri
                        </label>
                        <input
                          value={profilForm.profilPageText.historyEstYear}
                          onChange={(e) =>
                            setProfilForm({
                              ...profilForm,
                              profilPageText: {
                                ...profilForm.profilPageText,
                                historyEstYear: e.target.value,
                              },
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Paragraf Sejarah 1 (Pemekaran Desa)
                      </label>
                      <textarea
                        rows={4}
                        value={profilForm.profilPageText.historyP1}
                        onChange={(e) =>
                          setProfilForm({
                            ...profilForm,
                            profilPageText: {
                              ...profilForm.profilPageText,
                              historyP1: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Paragraf Sejarah 2 (Perjuangan &amp; Nilai Identitas)
                      </label>
                      <textarea
                        rows={4}
                        value={profilForm.profilPageText.historyP2}
                        onChange={(e) =>
                          setProfilForm({
                            ...profilForm,
                            profilPageText: {
                              ...profilForm.profilPageText,
                              historyP2: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Kutipan Bawah Sejarah
                      </label>
                      <input
                        value={profilForm.profilPageText.historyQuote}
                        onChange={(e) =>
                          setProfilForm({
                            ...profilForm,
                            profilPageText: {
                              ...profilForm.profilPageText,
                              historyQuote: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <ImageUploaderField
                      label="Foto Bagian 'Sejarah Desa' (Halaman /profil)"
                      value={profilForm.historyImage}
                      onChange={(url) =>
                        setProfilForm({ ...profilForm, historyImage: url })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                <h3 className="text-sm font-extrabold text-[#0f3456]">
                  D. Section &ldquo;Pokdarwis &amp; Pengelola&rdquo; (Halaman
                  /profil)
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2 space-y-1">
                        <label className="text-xs font-bold text-slate-700">
                          Judul Banner Pokdarwis
                        </label>
                        <input
                          value={profilForm.profilPageText.pokdarwisTitle}
                          onChange={(e) =>
                            setProfilForm({
                              ...profilForm,
                              profilPageText: {
                                ...profilForm.profilPageText,
                                pokdarwisTitle: e.target.value,
                              },
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">
                          Badge Kanan
                        </label>
                        <input
                          value={profilForm.profilPageText.pokdarwisBadge}
                          onChange={(e) =>
                            setProfilForm({
                              ...profilForm,
                              profilPageText: {
                                ...profilForm.profilPageText,
                                pokdarwisBadge: e.target.value,
                              },
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Deskripsi Pokdarwis &amp; Pengelola
                      </label>
                      <textarea
                        rows={5}
                        value={profilForm.profilPageText.pokdarwisDescription}
                        onChange={(e) =>
                          setProfilForm({
                            ...profilForm,
                            profilPageText: {
                              ...profilForm.profilPageText,
                              pokdarwisDescription: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <ImageUploaderField
                      label="Foto Bagian 'Struktur Pokdarwis' (Halaman /profil)"
                      value={profilForm.pokdarwisImage}
                      onChange={(url) =>
                        setProfilForm({ ...profilForm, pokdarwisImage: url })
                      }
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="bg-[#0f3456] hover:bg-[#164775] text-white text-xs font-bold px-6 py-3 rounded-xl cursor-pointer"
              >
                {saving
                  ? 'Menyimpan...'
                  : 'Simpan Semua Gambar & Keterangan Profil'}
              </button>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  setSaving(true)
                  await saveVillageVision({ data: visiForm })
                  setSaving(false)
                  notify('Visi Desa di halaman /profil diperbarui!')
                  await router.invalidate()
                }}
                className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 self-start"
              >
                <h3 className="text-base font-extrabold text-[#0f3456]">
                  Visi Desa (Halaman /profil)
                </h3>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Periode
                  </label>
                  <input
                    required
                    value={visiForm.period}
                    onChange={(e) =>
                      setVisiForm({ ...visiForm, period: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Judul Visi
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={visiForm.visionTitle}
                    onChange={(e) =>
                      setVisiForm({ ...visiForm, visionTitle: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Kutipan Visi
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={visiForm.quote}
                    onChange={(e) =>
                      setVisiForm({ ...visiForm, quote: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-[#ea7c1d] hover:bg-[#d66d12] text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Visi Desa'}
                </button>
              </form>

              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-[#0f3456]">
                    {misiForm.id
                      ? 'Edit Misi Desa'
                      : 'Daftar Misi Desa (Halaman /profil)'}
                  </h3>
                  {misiForm.id && (
                    <button
                      type="button"
                      onClick={() => setMisiForm(emptyMisiForm)}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault()
                    setSaving(true)
                    await saveVillageMission({ data: misiForm })
                    setMisiForm({
                      id: undefined,
                      sortOrder: (data.missions?.length || 0) + 2,
                      title: '',
                      description: '',
                    })
                    setSaving(false)
                    notify(
                      misiForm.id
                        ? 'Perubahan Misi Desa disimpan!'
                        : 'Misi Desa baru disimpan!',
                    )
                    await router.invalidate()
                  }}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80"
                >
                  <input
                    type="number"
                    min={1}
                    value={misiForm.sortOrder}
                    onChange={(e) =>
                      setMisiForm({
                        ...misiForm,
                        sortOrder: Number(e.target.value),
                      })
                    }
                    className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                    placeholder="No"
                  />
                  <input
                    required
                    value={misiForm.title}
                    onChange={(e) =>
                      setMisiForm({ ...misiForm, title: e.target.value })
                    }
                    className="sm:col-span-4 rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                    placeholder="Judul Misi"
                  />
                  <input
                    required
                    value={misiForm.description}
                    onChange={(e) =>
                      setMisiForm({ ...misiForm, description: e.target.value })
                    }
                    className="sm:col-span-4 rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                    placeholder="Deskripsi singkat"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="sm:col-span-2 bg-[#0f3456] hover:bg-[#164775] text-white text-xs font-bold py-2 rounded-xl cursor-pointer"
                  >
                    {misiForm.id ? 'Update' : 'Simpan'}
                  </button>
                </form>

                <div className="space-y-2.5">
                  {data.missions?.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0f3456]">
                          {m.sortOrder}. {m.title}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {m.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          title="Edit Misi"
                          onClick={() =>
                            setMisiForm({
                              id: m.id,
                              sortOrder: m.sortOrder,
                              title: m.title,
                              description: m.description,
                            })
                          }
                          className="p-2 rounded-lg bg-sky-50 text-[#0f3456] hover:bg-sky-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Hapus Misi"
                          onClick={async () => {
                            if (!confirm('Hapus misi ini?')) return
                            await deleteVillageMission({ data: m.id })
                            notify('Misi dihapus')
                            await router.invalidate()
                          }}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}