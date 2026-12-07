import { createServerFn } from '@tanstack/react-start'
import { asc, desc } from 'drizzle-orm'
import { getDrizzle } from '@/lib/bindings'
import { villageMission, villageProfile, villageVision } from '@/db/schema'
import { DEFAULT_WHATSAPP } from '@/queries/shared'
import { defaultProfilPageText, parseProfilExtraText } from '@/queries/admin'

interface MisiItem {
  id: number
  sortOrder: number
  title: string
  description: string
}

interface PilarItem {
  huruf: string
  judul: string
  deskripsi: string
}

const defaultPilarBerkah: PilarItem[] = [
  {
    huruf: 'B',
    judul: 'Bersih',
    deskripsi:
      'kondisi di mana penyelenggaraan pemerintahan dilaksanakan secara bersih (clean governance) dengan mengacu pada peraturan perundang-undangan yang berlaku.',
  },
  {
    huruf: 'B',
    judul: 'Berbudaya',
    deskripsi:
      'kondisi masyarakat yang berperilaku sesuai dengan norma-norma yang berlaku di masyarakat, agama, dan hukum negara serta menghormati, menghargai, dan menjaga nilai-nilai budaya warisan leluhur.',
  },
  {
    huruf: 'E',
    judul: 'Ekonomis',
    deskripsi:
      'kondisi di mana semua kegiatan penyelenggaraan pemerintahan harus berorientasi dan berdampak secara ekonomis kepada masyarakat dalam rangka menyejahterakan kehidupan Desa Karangpakuan.',
  },
  {
    huruf: 'R',
    judul: 'Rapih',
    deskripsi:
      'Adalah kondisi di mana kehidupan masyarakat dari mulai rumah tangga, RT, RW, Dusun sampai tingkat Desa senantiasa menjaga kebersihan dan kerapihan sebagai perwujudan masyarakat beragama.',
  },
  {
    huruf: 'K',
    judul: 'Kreatif',
    deskripsi:
      'Adalah kondisi di mana masyarakat Desa Karangpakuan mempunyai banyak gagasan dan ide-ide kreatif untuk membangun Desa bersama-sama dengan pemerintah Desa dalam segala bidang pembangunan.',
  },
  {
    huruf: 'A',
    judul: 'Agamis',
    deskripsi:
      'Nilai agama menjadi landasan tata kelola dan perilaku keseharian sehingga tercipta masyarakat Baldatun Toyyibatun Warabbun Ghafur (Desa yang Baik, Sejahtera, dan Diridhoi Allah SWT).',
  },
  {
    huruf: 'H',
    judul: 'Harmonis',
    deskripsi:
      'Adalah sebuah kondisi di mana masyarakat hidup rukun, damai, saling menghormati dan menghargai, bergotong royong, serta berkomitmen menciptakan ketertiban dan keamanan di Desa Karangpakuan.',
  },
]

const defaultMisiList: MisiItem[] = [
  {
    id: 1,
    sortOrder: 1,
    title: 'Tata Kelola Pemerintahan & Pelayanan',
    description:
      'Menciptakan tata kelola pemerintahan yang baik (good governance) dan bersih (clean governance) berdasarkan demokratisasi, transparansi, penegakan hukum, berkeadilan, kesetaraan gender, dan mengutamakan pelayanan kepada masyarakat.',
  },
  {
    id: 2,
    sortOrder: 2,
    title: 'Efektivitas Pelayanan Publik',
    description:
      'Meningkatkan pelayanan publik (Administrasi Kependudukan, Pertanahan, Pendidikan, Kesehatan) kepada masyarakat Desa secara efektif dan efisien.',
  },
  {
    id: 3,
    sortOrder: 3,
    title: 'SDM & Kelembagaan Masyarakat',
    description:
      'Meningkatkan kualitas Sumber Daya Manusia dan Fasilitas Lembaga Kemasyarakatan Desa (LPM, RT, RW, Karangtaruna, Masyarakat Adat, MUI Desa, Dewan Masjid Desa, Linmas, PKK, Posyandu, KWT, Gapoktan) sebagai lembaga mitra pemerintah Desa dalam rangka membangun Desa Karangpakuan.',
  },
  {
    id: 4,
    sortOrder: 4,
    title: 'Infrastruktur & Lingkungan Berkelanjutan',
    description:
      'Meningkatkan pembangunan infrastruktur Desa untuk meningkatkan kesejahteraan masyarakat serta penanggulangan kemiskinan melalui pemenuhan kebutuhan dasar, pembangunan sarana dan prasarana Desa, pengembangan potensi ekonomi lokal, serta pemanfaatan SDA dan lingkungan secara berkelanjutan.',
  },
  {
    id: 5,
    sortOrder: 5,
    title: 'Penguatan Ekonomi BUMD',
    description:
      'Mendirikan dan mengembangkan Badan Usaha Milik Desa (BUMDesa) yang profesional sebagai pilar kegiatan ekonomi masyarakat di Desa Karangpakuan yang berfungsi sebagai lembaga sosial (Social Institution) dan lembaga komersial (Commercial Institution).',
  },
  {
    id: 6,
    sortOrder: 6,
    title: 'Pemberdayaan KUKM & Usaha Bersama',
    description:
      'Melakukan pemberdayaan Kelompok Usaha Kecil dan Menengah (KUKM) / Kelompok Usaha Bersama BUMDesa dari mulai produksi sampai pemasaran dalam rangka meningkatkan potensi ekonomi masyarakat Desa.',
  },
  {
    id: 7,
    sortOrder: 7,
    title: 'Peningkatan Keagamaan & Guru Ngaji',
    description:
      'Meningkatkan bidang keagamaan melalui peningkatan kualitas Sumber Daya Manusia (SDM) dan kesejahteraan Guru Ngaji serta meningkatkan kualitas sarana peribadatan (Masjid dan Mushola).',
  },
  {
    id: 8,
    sortOrder: 8,
    title: 'Pelestarian Seni Budaya Sunda (SPBS)',
    description:
      'Meningkatkan kegiatan kebudayaan Sunda dalam rangka menunjang Kebudayaan Nasional dengan nilai-nilai luhur dan beradab serta mendukung program Sumedang Puseur Budaya Sunda (SPBS).',
  },
]

export const getProfilPageData = createServerFn({ method: 'GET' }).handler(
  async () => {
    try {
      const db = getDrizzle()
      const [imagesRows, visiRows, misiList] = await Promise.all([
        db
          .select({
            shortProfileImage: villageProfile.shortProfileImage,
            historyImage: villageProfile.historyImage,
            pokdarwisImage: villageProfile.pokdarwisImage,
            whatsappNumber: villageProfile.whatsapp1,
            extraTextJson: villageProfile.tiktokHandle,
          })
          .from(villageProfile)
          .limit(1),
        db
          .select({
            period: villageVision.period,
            visionTitle: villageVision.visionTitle,
            quote: villageVision.quote,
            pillarsJson: villageVision.pillarsJson,
          })
          .from(villageVision)
          .orderBy(desc(villageVision.id))
          .limit(1),
        db
          .select({
            id: villageMission.id,
            sortOrder: villageMission.sortOrder,
            title: villageMission.title,
            description: villageMission.description,
          })
          .from(villageMission)
          .orderBy(asc(villageMission.sortOrder), asc(villageMission.id)),
      ])

      const imagesRow = imagesRows[0]
      const visiRow = visiRows[0]

      let parsedPilar: PilarItem[] = defaultPilarBerkah
      if (visiRow?.pillarsJson) {
        try {
          const parsed = JSON.parse(visiRow.pillarsJson)
          if (Array.isArray(parsed) && parsed.length > 0) {
            parsedPilar = parsed
          }
        } catch {
          parsedPilar = defaultPilarBerkah
        }
      }

      return {
        whatsappNumber: imagesRow?.whatsappNumber || DEFAULT_WHATSAPP,
        imageProfilSingkat: imagesRow?.shortProfileImage ?? null,
        imageSejarah: imagesRow?.historyImage ?? null,
        imagePokdarwis: imagesRow?.pokdarwisImage ?? null,
        pageText: parseProfilExtraText(imagesRow?.extraTextJson),
        visi: {
          periode: visiRow?.period || 'Periode 2019–2024',
          judulVisi: visiRow?.visionTitle || 'BERKAH',
          kutipan:
            visiRow?.quote ||
            '“Berkah adalah bertambahnya kebaikan yang terus menerus, baik kebaikan material (duniawi) maupun kebaikan spiritual (Ukhrawi).”',
          pilarList: parsedPilar,
        },
        misiList: misiList.length > 0 ? misiList : defaultMisiList,
      }
    } catch {
      return {
        whatsappNumber: DEFAULT_WHATSAPP,
        imageProfilSingkat: null,
        imageSejarah: null,
        imagePokdarwis: null,
        pageText: defaultProfilPageText,
        visi: {
          periode: 'Periode 2019–2024',
          judulVisi: 'BERKAH',
          kutipan:
            '“Berkah adalah bertambahnya kebaikan yang terus menerus, baik kebaikan material (duniawi) maupun kebaikan spiritual (Ukhrawi).”',
          pilarList: defaultPilarBerkah,
        },
        misiList: defaultMisiList,
      }
    }
  },
)