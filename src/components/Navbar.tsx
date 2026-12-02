import { useState, useEffect, useRef } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { ChevronDown, Moon, Sun, Menu, X } from 'lucide-react'

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isDark, setIsDark] = useState(false)

  const dropdownRef = useRef<HTMLDivElement>(null)
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  const isDestinasiActive = ['/destinasi', '/paket-wisata', '/galeri'].includes(
    pathname,
  )

  // Sinkronkan tema dari localStorage saat komponen dimuat
  useEffect(() => {
    const savedTheme = localStorage.getItem('kp-theme')
    const prefersDark =
      savedTheme === 'dark' ||
      (!savedTheme &&
        window.matchMedia('(prefers-color-scheme: dark)').matches)

    setIsDark(prefersDark)
    if (prefersDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [])

  // Deteksi scroll untuk mengubah background transparan -> solid
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Tutup dropdown jika klik di luar area menu Destinasi
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev
      if (next) {
        document.documentElement.classList.add('dark')
        localStorage.setItem('kp-theme', 'dark')
      } else {
        document.documentElement.classList.remove('dark')
        localStorage.setItem('kp-theme', 'light')
      }
      return next
    })
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 dark:bg-[#081324]/95 backdrop-blur-md shadow-sm border-b border-slate-200/80 dark:border-slate-800 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* KIRI: LOGO & IDENTITAS DESA */}
        <Link to="/" className="flex items-center gap-3.5 group">
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 overflow-hidden transition-all ${
              isScrolled
                ? 'bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700'
                : 'bg-white shadow-md'
            }`}
          >
            <img
              src="/images/logo.png"
              alt="Logo Desa Wisata Karangpakuan"
              className="w-full h-full object-contain p-1"
            />
          </div>

          <div className="flex flex-col">
            <span
              className={`font-serif font-bold text-lg sm:text-xl tracking-wide leading-tight transition-colors ${
                isScrolled ? 'text-slate-900 dark:text-white' : 'text-white'
              }`}
            >
              DESA WISATA
            </span>
            <span
              className={`text-[10px] sm:text-[11px] font-medium tracking-[0.2em] uppercase mt-0.5 transition-colors ${
                isScrolled
                  ? 'text-slate-500 dark:text-slate-300'
                  : 'text-slate-200'
              }`}
            >
              KARANG PAKUAN • SUMEDANG
            </span>
          </div>
        </Link>

        {/* TENGAH: MENU NAVIGASI DESKTOP */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {/* Beranda */}
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="relative py-1.5 transition-colors"
          >
            {({ isActive }) => (
              <>
                <span
                  className={
                    isActive
                      ? isScrolled
                        ? 'text-slate-900 dark:text-white font-semibold'
                        : 'text-white font-semibold'
                      : isScrolled
                        ? 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        : 'text-slate-200 hover:text-white'
                  }
                >
                  Beranda
                </span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-sky-400 rounded-full" />
                )}
              </>
            )}
          </Link>

          {/* Profil */}
          <Link to="/profil" className="relative py-1.5 transition-colors">
            {({ isActive }) => (
              <>
                <span
                  className={
                    isActive
                      ? isScrolled
                        ? 'text-slate-900 dark:text-white font-semibold'
                        : 'text-white font-semibold'
                      : isScrolled
                        ? 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        : 'text-slate-200 hover:text-white'
                  }
                >
                  Profil
                </span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-sky-400 rounded-full" />
                )}
              </>
            )}
          </Link>

          {/* Destinasi (Klik ke /destinasi + Buka Dropdown) */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setIsDropdownOpen(true)}
            onMouseLeave={() => setIsDropdownOpen(false)}
          >
            <Link
              to="/destinasi"
              onClick={() => setIsDropdownOpen(true)}
              className="relative inline-flex items-center gap-1.5 py-1.5 transition-colors"
            >
              <span
                className={
                  isDestinasiActive
                    ? isScrolled
                      ? 'text-slate-900 dark:text-white font-semibold'
                      : 'text-white font-semibold'
                    : isScrolled
                      ? 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      : 'text-slate-200 hover:text-white'
                }
              >
                Destinasi
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isDropdownOpen ? 'rotate-180' : ''
                } ${
                  isDestinasiActive
                    ? isScrolled
                      ? 'text-slate-900 dark:text-white'
                      : 'text-white'
                    : isScrolled
                      ? 'text-slate-600 dark:text-slate-300'
                      : 'text-slate-200'
                }`}
              />
              {isDestinasiActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-sky-400 rounded-full" />
              )}
            </Link>

            {isDropdownOpen && (
              <div className="absolute left-0 top-full pt-2 w-48 z-50">
                <div
                  className={`rounded-2xl backdrop-blur-md border shadow-xl py-2 overflow-hidden ${
                    isScrolled
                      ? 'bg-white/95 dark:bg-[#0d1b2e]/95 border-slate-200/80 dark:border-slate-700'
                      : 'bg-[#0b192c]/95 border-white/15'
                  }`}
                >
                  <Link
                    to="/paket-wisata"
                    onClick={() => setIsDropdownOpen(false)}
                    className={`block px-4 py-2.5 text-sm transition-colors ${
                      isScrolled
                        ? 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                        : 'text-white/90 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    Paket Wisata
                  </Link>
                  <Link
                    to="/galeri"
                    onClick={() => setIsDropdownOpen(false)}
                    className={`block px-4 py-2.5 text-sm transition-colors ${
                      isScrolled
                        ? 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                        : 'text-white/90 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    Galeri
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Produk Lokal */}
          <Link to="/produk-lokal" className="relative py-1.5 transition-colors">
            {({ isActive }) => (
              <>
                <span
                  className={
                    isActive
                      ? isScrolled
                        ? 'text-slate-900 dark:text-white font-semibold'
                        : 'text-white font-semibold'
                      : isScrolled
                        ? 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        : 'text-slate-200 hover:text-white'
                  }
                >
                  Produk Lokal
                </span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-sky-400 rounded-full" />
                )}
              </>
            )}
          </Link>

          {/* Informasi & Kontak */}
          <Link
            to="/informasi-kontak"
            className="relative py-1.5 transition-colors"
          >
            {({ isActive }) => (
              <>
                <span
                  className={
                    isActive
                      ? isScrolled
                        ? 'text-slate-900 dark:text-white font-semibold'
                        : 'text-white font-semibold'
                      : isScrolled
                        ? 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        : 'text-slate-200 hover:text-white'
                  }
                >
                  Informasi &amp; Kontak
                </span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-sky-400 rounded-full" />
                )}
              </>
            )}
          </Link>
        </nav>

        {/* KANAN: TOMBOL DARK MODE */}
        <div className="hidden md:flex items-center">
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Ganti ke Tema Terang' : 'Ganti ke Tema Gelap'}
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
              isScrolled
                ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-amber-300 border-slate-200 dark:border-slate-700'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/15 backdrop-blur-sm'
            }`}
          >
            {isDark ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* TOMBOL HAMBURGER MOBILE */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          className={`md:hidden p-2 rounded-lg transition-colors ${
            isScrolled
              ? 'text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              : 'text-white hover:bg-white/10'
          }`}
          aria-label="Buka Menu"
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* MENU DROPDOWN MOBILE */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-[#0d1b2e] border-t border-slate-200 dark:border-slate-800 shadow-lg px-4 pt-3 pb-5 space-y-1">
          <Link
            to="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Beranda
          </Link>
          <Link
            to="/profil"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Profil
          </Link>
          <div className="px-3 py-2">
            <Link
              to="/destinasi"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-sm font-semibold text-slate-800 dark:text-slate-100 hover:text-sky-700 mb-1.5"
            >
              Destinasi
            </Link>
            <div className="pl-3 space-y-1 border-l-2 border-slate-200 dark:border-slate-700">
              <Link
                to="/paket-wisata"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-sky-700"
              >
                Paket Wisata
              </Link>
              <Link
                to="/galeri"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-sky-700"
              >
                Galeri
              </Link>
            </div>
          </div>
          <Link
            to="/produk-lokal"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Produk Lokal
          </Link>
          <Link
            to="/informasi-kontak"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Informasi &amp; Kontak
          </Link>

          <div className="pt-3 mt-2 border-t border-slate-100 dark:border-slate-800 flex items-center px-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-amber-300 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4" />
                  <span>Mode Terang</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" />
                  <span>Mode Gelap</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  )
}