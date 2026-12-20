import { useEffect, useRef, useState } from 'react'

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()

/**
 * Komponen Google Sign-In terintegrasi dengan Google Identity Services (`gsi/client`).
 * - Jika `VITE_GOOGLE_CLIENT_ID` terisi, otomatis merender tombol resmi Google yang
 *   membuka popup pilih akun dan mengembalikan `idToken` (JWT credential) ke `onCredential`.
 * - Jika belum dikonfigurasi, menampilkan tombol fallback yang memanggil `onClick`.
 */
export default function GoogleSignInButton({
  label = 'Continue with Google',
  mode = 'signin', // 'signin' | 'signup'
  disabled = false,
  onCredential,
  onClick,
}) {
  const containerRef = useRef(null)
  const callbackRef = useRef(onCredential)
  const [gsiReady, setGsiReady] = useState(false)

  useEffect(() => {
    callbackRef.current = onCredential
  }, [onCredential])

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return

    let cancelled = false
    let attempts = 0

    const initGsi = () => {
      if (cancelled) return
      const googleId = window.google?.accounts?.id
      if (!googleId || !containerRef.current) {
        if (attempts < 25) {
          attempts += 1
          setTimeout(initGsi, 200)
        }
        return
      }

      googleId.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response?.credential && callbackRef.current) {
            callbackRef.current(response.credential)
          }
        },
      })

      containerRef.current.innerHTML = ''
      const width = Math.min(400, containerRef.current.offsetWidth || 360)
      googleId.renderButton(containerRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        text: mode === 'signup' ? 'signup_with' : 'continue_with',
        width,
        logo_alignment: 'center',
      })
      setGsiReady(true)
    }

    initGsi()
    return () => {
      cancelled = true
    }
  }, [mode])

  if (GOOGLE_CLIENT_ID) {
    return (
      <div className={disabled ? 'pointer-events-none opacity-60' : ''}>
        <div ref={containerRef} className="flex w-full justify-center" />
        {!gsiReady && (
          <div className="h-10 w-full animate-pulse rounded-av-sm bg-surface-soft" />
        )}
      </div>
    )
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full items-center justify-center gap-3 rounded-av-sm border border-surface-border bg-surface-white px-4 py-2.5 text-body-sm font-semibold text-ink-base shadow-av-card transition hover:border-brand-pink hover:bg-surface-soft focus-visible:outline-none focus-visible:shadow-av-focus disabled:cursor-not-allowed disabled:opacity-55"
    >
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
        />
      </svg>
      <span>{label}</span>
    </button>
  )
}
