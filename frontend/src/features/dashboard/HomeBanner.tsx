import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { fileUrl } from '@/features/files/api'
import { useVision } from '@/features/vision/hooks'

/** Shown while there is no picture of the user's own. */
function Landscape() {
  return (
    <svg
      viewBox="0 0 1200 240"
      preserveAspectRatio="xMidYMax slice"
      className="h-full w-full"
      aria-hidden
    >
      <defs>
        <linearGradient id="banner-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3efe2" />
          <stop offset="1" stopColor="#f6dfc0" />
        </linearGradient>
      </defs>
      <rect width="1200" height="240" fill="url(#banner-sky)" />
      <circle cx="560" cy="132" r="34" fill="#fff6e2" />
      <path d="M0 150c140-50 250-40 380-8s240 20 380-22 290-30 440 14v106H0Z" fill="#ccd4bd" />
      <path d="M0 184c170-46 300-30 450-4s290 12 430-22 220-14 320 8v74H0Z" fill="#a3af8d" />
      <path d="M0 214c200-34 350-22 540-6s420 4 660-26v58H0Z" fill="#76805f" />
      <g fill="#4b573a">
        <path d="M150 212c-13-22-9-52 3-76 13 24 16 54 3 76Z" />
        <path d="M184 213c-9-15-6-36 2-52 9 16 11 37 2 52Z" />
        <path d="M118 214c-8-13-6-31 2-45 8 14 10 32 2 45Z" />
        <path d="M1050 198c-11-19-8-44 3-64 11 20 13 45 2 64Z" />
        <path d="M1082 195c-7-12-5-29 2-42 7 13 8 30 1 42Z" />
      </g>
    </svg>
  )
}

/** The picture of the vision board on top of the home screen, when the board is switched on. */
export function HomeBanner({ board }: { board: boolean }) {
  const { t } = useTranslation()
  const { data } = useVision(board)
  const image = board ? data?.boardImageFileId : null
  return (
    <div className="relative h-32 overflow-hidden rounded-2xl bg-sage-soft md:h-40">
      {image && <img src={fileUrl(image)} alt="" className="h-full w-full object-cover" />}
      {image === null && <Landscape />}
      {board && (
        <Link
          to="/vision-board"
          className="absolute bottom-3 right-3 rounded-xl bg-white/90 px-3 py-1.5 text-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-accent"
        >
          {t('dashboard.openBoard')}
        </Link>
      )}
    </div>
  )
}
