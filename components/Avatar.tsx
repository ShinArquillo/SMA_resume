import { useId } from 'react'

/** A small drawn portrait: big straw hat, dark waves, black coat. */
export default function Avatar({ className = '', wave }: { className?: string; wave?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={`avatar ${className}`}>
      <defs>
        <clipPath id={`${id}disc`}>
          <circle cx="50" cy="56" r="42" />
        </clipPath>
        <linearGradient id={`${id}straw`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3cf8e" />
          <stop offset="1" stopColor="#dda75c" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="56" r="42" fill="#ffd968" />
      <g clipPath={`url(#${id}disc)`}>
        {/* Hair behind */}
        <path
          d="M50 27C28 27 21 42 21 56c0 8-6 11-5 20s9 9 9 16h50c0-7 8-7 9-16s-5-12-5-20c0-14-7-29-29-29Z"
          fill="#33231f"
        />
        {/* Coat, neck and collar */}
        <path d="M18 104c0-14 11-20 25-21h14c14 1 25 7 25 21Z" fill="#33323e" />
        <path d="M44 74h12v9c0 4-3 6-6 8-3-2-6-4-6-8Z" fill="#eab089" />
        <path d="m43 81-9 4 10 12 6-7Zm14 0 9 4-10 12-6-7Z" fill="#4a4957" />
        {/* Face */}
        <path d="M28 55c0-14 9-22 22-22s22 8 22 22c0 13-9 22-22 22s-22-9-22-22Z" fill="#fbcfaa" />
        {/* Hair in front, parted to the side */}
        <path d="M57 30c-3 11-12 18-30 23-2-17 7-27 23-27Zm-1 0c2 10 8 17 17 22 1-16-6-25-19-26Z" fill="#33231f" />
        <ellipse cx="34.500" cy="65" rx="4.800" ry="3.300" fill="#ff9c8c" opacity="0.6" />
        <ellipse cx="65.500" cy="65" rx="4.800" ry="3.300" fill="#ff9c8c" opacity="0.6" />
        <g className="avatar-eyes">
          <ellipse cx="41" cy="58" rx="3.700" ry="4.800" fill="#33231f" />
          <ellipse cx="59" cy="58" rx="3.700" ry="4.800" fill="#33231f" />
          <circle cx="42.400" cy="56" r="1.500" fill="#fff" />
          <circle cx="60.400" cy="56" r="1.500" fill="#fff" />
          <circle cx="39.700" cy="60.300" r="0.800" fill="#fff" />
          <circle cx="57.700" cy="60.300" r="0.800" fill="#fff" />
        </g>
        <path
          d="M46.500 66.500c1.800 2.600 5.200 2.600 7 0"
          fill="none"
          stroke="#c4524f"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="27.500" cy="67" r="2.200" fill="#e0a22f" />
        <circle cx="72.500" cy="67" r="2.200" fill="#e0a22f" />
      </g>
      {wave && (
        <g className="avatar-wave">
          <path
            d="M76 91c5-1 9-4 11-10"
            fill="none"
            stroke="#33323e"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <ellipse cx="82.500" cy="71" rx="2.600" ry="4.600" transform="rotate(-42 82.500 71)" fill="#fbcfaa" />
          <ellipse cx="89.500" cy="69" rx="6" ry="8" transform="rotate(12 89.500 69)" fill="#fbcfaa" />
          <path
            d="m89.500 62.500-.7 4M92.800 63.500l-1 3.800"
            stroke="#e5a47c"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>
      )}
      {/* The hat is wider than the disc on purpose */}
      <g className="avatar-hat">
        <ellipse cx="50" cy="35" rx="47" ry="10.5" fill={`url(#${id}straw)`} />
        <path d="M10 38c12 6 68 6 80 0-14 9-66 9-80 0Z" fill="#b97f3d" opacity="0.45" />
        <path d="M28 33C28 14 37 5 50 5s22 9 22 28c-10 4-34 4-44 0Z" fill={`url(#${id}straw)`} />
        <path d="M28 33c0-3 .2-5.600.7-8 11 3.600 31.600 3.600 42.600 0 .5 2.400.7 5 .7 8-10 4-34 4-44 0Z" fill="#2c2b35" />
      </g>
    </svg>
  )
}
