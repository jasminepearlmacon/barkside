/**
 * Alaskan Klee Kai face icon — breed-accurate design.
 *
 * Layering (back to front):
 *   1. Ear bodies — tall narrow triangles
 *   2. Cheek ruff — spiky shapes wider than the head oval
 *   3. Head oval
 *   4. Inner ear highlights
 *   5. Dark mask patches — the defining AKK feature, flanking the blaze
 *   6. White blaze — forehead to muzzle, narrows at nose-bridge
 *   7. Almond eyes inside the dark mask
 *   8. Nose at muzzle tip
 */
export default function AkkIcon({ className = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 36 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* ── Ears — tall and pointy ── */}
      <path d="M8 21 L10 3 L17 14 Z"  fill="#0369a1" />
      <path d="M28 21 L26 3 L19 14 Z" fill="#0369a1" />

      {/* ── Cheek ruff — puffs out ~4px wider than the head on each side ── */}
      <path d="M7 17 L3 21 L2 27 L5 31 L8 27 L9 19 Z"  fill="#0369a1" />
      <path d="M29 17 L33 21 L34 27 L31 31 L28 27 L27 19 Z" fill="#0369a1" />

      {/* ── Head oval ── */}
      <ellipse cx="18" cy="23" rx="11" ry="10.5" fill="#0369a1" />

      {/* ── Inner ear highlights ── */}
      <path d="M10 19 L11.5 7 L15.5 14 Z"  fill="#bfdbfe" />
      <path d="M26 19 L24.5 7 L20.5 14 Z"  fill="#bfdbfe" />

      {/* ── Dark mask patches — near-black to contrast white blaze ── */}
      {/* Left mask: sweeps from outer cheek up through brow, meets blaze edge */}
      <path
        d="M7 22
           C 7 17, 10 13, 14 13
           C 17.5 13, 17.5 16.5, 16.5 21.5
           C 16 25, 13 27, 10 26
           C 8 25, 7 24, 7 22 Z"
        fill="#071628"
      />
      {/* Right mask: mirror */}
      <path
        d="M29 22
           C 29 17, 26 13, 22 13
           C 18.5 13, 18.5 16.5, 19.5 21.5
           C 20 25, 23 27, 26 26
           C 28 25, 29 24, 29 22 Z"
        fill="#071628"
      />

      {/* ── White blaze — wide at forehead, pinches at nose-bridge, widens at muzzle ── */}
      <path
        d="M14.5 13
           C 13 15, 15 18.5, 15.5 21
           C 16 23.5, 15 26, 14.5 29
           C 14 31.5, 15 33.5, 18 33.5
           C 21 33.5, 22 31.5, 21.5 29
           C 21 26, 20 23.5, 20.5 21
           C 21 18.5, 23 15, 21.5 13
           C 20 12, 16 12, 14.5 13 Z"
        fill="white"
      />

      {/* ── Almond eyes — tilted, outer corner slightly higher ── */}
      {/* Left eye */}
      <path
        d="M9.5 21.5
           C 10.5 19 13.5 18.5 14.5 21
           C 13.5 23 10.5 23 9.5 21.5 Z"
        fill="#040d1a"
      />
      <circle cx="11" cy="20.5" r="0.6" fill="white" opacity="0.8" />

      {/* Right eye */}
      <path
        d="M26.5 21.5
           C 25.5 19 22.5 18.5 21.5 21
           C 22.5 23 25.5 23 26.5 21.5 Z"
        fill="#040d1a"
      />
      <circle cx="25" cy="20.5" r="0.6" fill="white" opacity="0.8" />

      {/* ── Nose ── */}
      <ellipse cx="18" cy="30.5" rx="2.2" ry="1.5" fill="#040d1a" />
    </svg>
  )
}
