export function getMD(date = new Date()) {
  return `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function isHalloween(date = new Date()) { return getMD(date) === '10-31' }
export function isOctober(date = new Date()) { return date.getMonth() === 9 }
export function isChristmas(date = new Date()) { return getMD(date) === '12-25' }
export function isDecember(date = new Date()) { return date.getMonth() === 11 }
export function isNewYearsEve(date = new Date()) { return getMD(date) === '12-31' }
export function isNewYearsDay(date = new Date()) { return getMD(date) === '01-01' }
export function isNewYearsEveAfternoon(date = new Date()) { return isNewYearsEve(date) && date.getHours() >= 18 }
export function isValentinesDay(date = new Date()) { return getMD(date) === '02-14' }
export function isFourthOfJuly(date = new Date()) { return getMD(date) === '07-04' }
export function isStPatricksDay(date = new Date()) { return getMD(date) === '03-17' }

export function isThanksgiving(date = new Date()) {
  if (date.getMonth() !== 10) return false
  const d = new Date(date.getFullYear(), 10, 1)
  const firstThursday = ((4 - d.getDay() + 7) % 7) + 1
  return date.getDate() === firstThursday + 21
}

export function isEaster(date = new Date()) {
  const y = date.getFullYear()
  const a = y % 19, b = Math.floor(y / 100), c = y % 100
  const d = Math.floor(b / 4), e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4), k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return date.getMonth() === month && date.getDate() === day
}

export function isDoubleBoneTuesday(date = new Date()) { return date.getDay() === 2 }

export function isGoldenBoneDay(date = new Date()) {
  return date.getDay() === 6 && date.getDate() <= 7
}

export function isFireworksDay(date = new Date()) {
  return isFourthOfJuly(date) || isNewYearsEve(date) || isNewYearsDay(date)
}

// Returns the holiday badge key(s) for today — returns array
export function getHolidayBadgesForToday(date = new Date()) {
  const badges = []
  if (isHalloween(date)) badges.push('halloween')
  if (isChristmas(date)) badges.push('christmas')
  if (isNewYearsDay(date)) badges.push('new-year-pup') // general badge; first-pup-of-year handled in CheckIn
  if (isNewYearsEve(date)) badges.push('last-pup-of-year')
  if (isValentinesDay(date)) badges.push('valentines')
  if (isFourthOfJuly(date)) badges.push('patriot-pup')
  if (isThanksgiving(date)) badges.push('thanksgiving')
  if (isEaster(date)) badges.push('easter')
  if (isStPatricksDay(date)) badges.push('st-patricks')
  return badges
}

// Legacy single-badge version for backward compat
export function getHolidayBadgeForToday(date = new Date()) {
  const badges = getHolidayBadgesForToday(date)
  return badges[0] ?? null
}

// Returns the season/holiday theme key active right now
export function getActiveTheme(date = new Date()) {
  if (isNewYearsDay(date)) return 'new-years-day'
  if (isOctober(date) || isHalloween(date)) return 'halloween'
  if (isNewYearsEve(date)) return 'nye'
  if (isDecember(date)) return 'christmas'
  if (isValentinesDay(date)) return 'valentines'
  if (isFourthOfJuly(date)) return 'fourth-of-july'
  return 'default'
}

// Friendship tiers — returns tier info or null
export function getFriendshipTier(count) {
  if (count >= 100) return { tier: 'legendary-bond',      label: 'Legendary Bond',       emoji: '👑💛', threshold: 100 }
  if (count >= 50)  return { tier: 'soul-pals',           label: 'Soul Pals',            emoji: '💛💛💛', threshold: 50 }
  if (count >= 25)  return { tier: 'best-friends-forever',label: 'Best Friends Forever', emoji: '💛💛', threshold: 25 }
  if (count >= 10)  return { tier: 'friends-for-life',    label: 'Friends for Life',     emoji: '💛',  threshold: 10 }
  return null
}

export function friendKey(id1, id2) {
  return [id1, id2].sort().join('-')
}

// Generates a fun personalized title for Barkside Wrapped
export function getWrappedTitle(dog, stats) {
  if ((stats.zoomies ?? 0) > 50) return "Denver's Zoomie Royalty"
  if ((stats.boneFinds ?? 0) > 5) return 'The Bone Hunter'
  if ((stats.visits ?? 0) > 80) return 'The Park Legend'
  if ((stats.pals ?? 0) > 8) return 'The Pack Leader'
  if ((stats.parks ?? 0) > 6) return 'The Denver Explorer'
  if ((stats.barks ?? 0) > 20) return 'The Fan Favorite'
  const positiveTraits = (dog.personality ?? []).filter(p => p.type === 'positive')
  if (positiveTraits.some(p => p.label.toLowerCase().includes('social'))) return 'The Social Butterfly'
  if (positiveTraits.some(p => p.label.toLowerCase().includes('fetch') || p.label.toLowerCase().includes('ball'))) return 'The Ball Chaser'
  if (positiveTraits.some(p => p.label.toLowerCase().includes('smart') || p.label.toLowerCase().includes('agil'))) return 'The Genius Pup'
  return 'Denver Legend'
}

export const themeConfig = {
  default: {
    name: 'Default',
    emoji: '🐾',
    accentColor: '#1D9E75',
    boneName: 'Bone of the Day',
    boneEmoji: '🦴',
    gradientBone: 'linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%)',
    decorations: null,
    nikoOverlay: null,
  },
  halloween: {
    name: 'Halloween 🎃',
    emoji: '🎃',
    accentColor: '#f97316',
    boneName: 'Spooky Bone',
    boneEmoji: '💀',
    gradientBone: 'linear-gradient(135deg, #7c3aed 0%, #4c1d95 50%, #1c1917 100%)',
    hintPrefix: 'Something WICKED is buried...',
    decorations: 'bats',
    nikoOverlay: 'witch',
    bannerText: '🎃 Happy Halloween, Barkside! Spooky bone is buried tonight...',
    bannerBg: 'bg-orange-950',
    bannerText2: 'text-orange-200',
  },
  christmas: {
    name: 'Christmas 🎄',
    emoji: '🎄',
    accentColor: '#C41E3A',
    boneName: 'Gift of the Day',
    boneEmoji: '🎁',
    gradientBone: 'linear-gradient(135deg, #C41E3A 0%, #8b0000 50%, #166534 100%)',
    decorations: 'snowflakes',
    nikoOverlay: 'santa',
    bannerText: '🎄 Merry Christmas, Barkside! Niko left a gift at the park...',
    bannerBg: 'bg-red-900',
    bannerText2: 'text-red-100',
  },
  valentines: {
    name: "Valentine's Day 💝",
    emoji: '💝',
    accentColor: '#ec4899',
    boneName: 'Bone of the Day',
    boneEmoji: '💝',
    gradientBone: 'linear-gradient(135deg, #f43f5e 0%, #ec4899 50%, #be185d 100%)',
    decorations: 'hearts',
    nikoOverlay: null,
    bannerText: "💝 Happy Valentine's Day! Love is in the park air...",
    bannerBg: 'bg-pink-900',
    bannerText2: 'text-pink-100',
  },
  'fourth-of-july': {
    name: 'Fourth of July 🎆',
    emoji: '🎆',
    accentColor: '#1d4ed8',
    boneName: 'Patriot Bone',
    boneEmoji: '🎆',
    gradientBone: 'linear-gradient(135deg, #1d4ed8 0%, #dc2626 50%, #1d4ed8 100%)',
    hintPrefix: "It's hidden somewhere red, white, and BEAUTIFUL...",
    decorations: null,
    nikoOverlay: 'bandana',
    bannerText: 'Happy 4th of July! Stay safe out there pups! 🎆',
    bannerBg: 'bg-blue-950',
    bannerText2: 'text-blue-100',
    fireworks: true,
    mapFlag: '🎆',
  },
  nye: {
    name: "New Year's Eve 🥂",
    emoji: '🥂',
    accentColor: '#d4af37',
    boneName: 'Last Bone of the Year',
    boneEmoji: '🥂',
    gradientBone: 'linear-gradient(135deg, #d4af37 0%, #c0c0c0 50%, #b8860b 100%)',
    hintPrefix: "Last bone of the year is hidden somewhere magical...",
    decorations: 'bubbles',
    nikoOverlay: null,
    bannerText: '🥂 Last day of the year! What a year for Denver pups!',
    bannerBg: 'bg-yellow-950',
    bannerText2: 'text-yellow-100',
    countdown: true,
    fireworks: true,
  },
  'new-years-day': {
    name: "New Year's Day 🎆",
    emoji: '🎆',
    accentColor: '#d4af37',
    boneName: 'First Bone of the Year',
    boneEmoji: '🎆',
    gradientBone: 'linear-gradient(135deg, #d4af37 0%, #ffd700 50%, #b8860b 100%)',
    hintPrefix: 'First bone of the new year is waiting somewhere magical...',
    decorations: 'gold-confetti',
    nikoOverlay: null,
    bannerText: `🎆 Happy New Year! First park day of ${new Date().getFullYear()}!`,
    bannerBg: 'bg-yellow-900',
    bannerText2: 'text-yellow-100',
    fireworks: true,
  },
}

// ─── Profile background themes ───────────────────────────────────────────────
// Each theme: { name, category, style (CSS object for the hero div) }
export const profileThemes = {
  // ── Classic & Clean ───────────────────────────────────────────────────────
  classic:        { name: 'Pure White',       category: 'Classic',  style: { background: '#ffffff' } },
  'soft-cream':   { name: 'Soft Cream',       category: 'Classic',  style: { background: '#fffdf5' } },
  'light-gray':   { name: 'Light Gray',       category: 'Classic',  style: { background: '#f3f4f6' } },
  midnight:       { name: 'Midnight',         category: 'Classic',  style: { background: '#0f172a' } },
  // ── Solid Colors ─────────────────────────────────────────────────────────
  'solid-forest': { name: 'Forest Green',     category: 'Solid',    style: { background: '#166534' } },
  'solid-ocean':  { name: 'Ocean Blue',       category: 'Solid',    style: { background: '#1e40af' } },
  'solid-purple': { name: 'Purple',           category: 'Solid',    style: { background: '#7c3aed' } },
  'solid-coral':  { name: 'Coral Pink',       category: 'Solid',    style: { background: '#f43f5e' } },
  'solid-golden': { name: 'Golden Yellow',    category: 'Solid',    style: { background: '#d97706' } },
  'solid-cherry': { name: 'Cherry Red',       category: 'Solid',    style: { background: '#dc2626' } },
  'solid-sky':    { name: 'Sky Blue',         category: 'Solid',    style: { background: '#0ea5e9' } },
  'solid-sage':   { name: 'Sage Green',       category: 'Solid',    style: { background: '#6b8f71' } },
  // ── Gradients (Lisa Frank inspired) ───────────────────────────────────────
  rainbow:        { name: 'Rainbow',          category: 'Gradient', style: { background: 'linear-gradient(160deg, #ff6b6b, #ffd93d, #6bcf7f, #4ecdc4, #a29bfe)' } },
  sunset:         { name: 'Warm Sunset',      category: 'Gradient', style: { background: 'linear-gradient(160deg, #ff6b35, #f7c59f, #ffd700)' } },
  galaxy:         { name: 'Galaxy',           category: 'Gradient', style: { background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' } },
  beach:          { name: 'Beach',            category: 'Gradient', style: { background: 'linear-gradient(160deg, #87ceeb, #f4e0b0)' } },
  'cotton-candy': { name: 'Cotton Candy',     category: 'Gradient', style: { background: 'linear-gradient(160deg, #f9a8d4, #c4b5fd, #a5f3fc)' } },
  aurora:         { name: 'Aurora',           category: 'Gradient', style: { background: 'linear-gradient(160deg, #10b981, #8b5cf6, #ec4899)' } },
  'neon-lights':  { name: 'Neon Lights',      category: 'Gradient', style: { background: 'linear-gradient(160deg, #ec4899, #8b5cf6, #06b6d4)' } },
  'golden-hour':  { name: 'Golden Hour',      category: 'Gradient', style: { background: 'linear-gradient(160deg, #fde047, #f97316, #ec4899)' } },
  watermelon:     { name: 'Watermelon',       category: 'Gradient', style: { background: 'linear-gradient(160deg, #22c55e, #86efac, #fb7185)' } },
  mermaid:        { name: 'Mermaid',          category: 'Gradient', style: { background: 'linear-gradient(160deg, #14b8a6, #8b5cf6, #ec4899)' } },
  'ocean-deep':   { name: 'Ocean Deep',       category: 'Gradient', style: { background: 'linear-gradient(160deg, #0d9488, #0369a1, #1e1b4b)' } },
  // ── Nature & Outdoors ─────────────────────────────────────────────────────
  mountains:      { name: 'Denver Mountains', category: 'Nature',   style: { background: 'linear-gradient(160deg, #1a3a4a, #2c5f7a, #87ceeb)' } },
  forest:         { name: 'Pine Forest',      category: 'Nature',   style: { background: 'linear-gradient(135deg, #052e16, #14532d, #166534)' } },
  snow:           { name: 'Snowy Peaks',      category: 'Nature',   style: { background: 'linear-gradient(160deg, #bfdbfe, #e0f2fe, #f8fafc)' } },
  'mountain-sunset':{ name: 'Colorado Sunset',category: 'Nature',   style: { background: 'linear-gradient(160deg, #1a1a4a, #6b21a8, #ea580c, #fde68a)' } },
  'desert-sand':  { name: 'Desert Sand',      category: 'Nature',   style: { background: 'linear-gradient(160deg, #fde68a, #d97706, #92400e)' } },
  wildflower:     { name: 'Wildflower Meadow',category: 'Nature',   style: { background: 'linear-gradient(160deg, #166534, #4ade80, #c084fc)' } },
  'golden-wheat': { name: 'Golden Wheat',     category: 'Nature',   style: { background: 'linear-gradient(160deg, #fef9c3, #fde68a, #f59e0b)' } },
  // ── Fun & Expressive ─────────────────────────────────────────────────────
  camo:           { name: 'Camo',             category: 'Fun',      style: { backgroundColor: '#4b5320', backgroundImage: 'radial-gradient(ellipse 55% 40% at 20% 30%, #2d3b22 0%, transparent 100%), radial-gradient(ellipse 50% 35% at 72% 65%, #3c4d2f 0%, transparent 100%), radial-gradient(ellipse 40% 30% at 50% 82%, #1e2b15 0%, transparent 100%), radial-gradient(ellipse 45% 38% at 82% 25%, #5a6b48 0%, transparent 100%)' } },
  'pink-camo':    { name: 'Pink Camo',        category: 'Fun',      style: { backgroundColor: '#e879a0', backgroundImage: 'radial-gradient(ellipse 55% 40% at 20% 30%, #be185d 0%, transparent 100%), radial-gradient(ellipse 50% 35% at 72% 65%, #fce7f3 0%, transparent 100%), radial-gradient(ellipse 40% 30% at 50% 82%, #9d174d 0%, transparent 100%), radial-gradient(ellipse 45% 38% at 82% 25%, #fbcfe8 0%, transparent 100%)' } },
  'digital-camo': { name: 'Digital Camo',     category: 'Fun',      style: { backgroundColor: '#6b7280', backgroundImage: 'radial-gradient(ellipse 55% 40% at 25% 35%, #374151 0%, transparent 100%), radial-gradient(ellipse 50% 35% at 65% 55%, #9ca3af 0%, transparent 100%), radial-gradient(ellipse 40% 30% at 45% 75%, #1f2937 0%, transparent 100%), radial-gradient(ellipse 45% 38% at 80% 25%, #d1d5db 0%, transparent 100%)' } },
  'tie-dye':      { name: 'Tie Dye',          category: 'Fun',      style: { background: 'conic-gradient(from 0deg at 50% 50%, #ff6b6b 0deg, #ffd93d 51deg, #6bcf7f 102deg, #4ecdc4 153deg, #a29bfe 204deg, #f472b6 255deg, #ff6b6b 306deg, #ffd93d 360deg)' } },
  'red-plaid':    { name: 'Red Plaid',        category: 'Fun',      style: { backgroundColor: '#f7f0f0', backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 11px, rgba(160,20,20,0.38) 11px, rgba(160,20,20,0.38) 13px, transparent 13px, transparent 26px, rgba(160,20,20,0.16) 26px, rgba(160,20,20,0.16) 40px), repeating-linear-gradient(90deg, transparent, transparent 11px, rgba(160,20,20,0.38) 11px, rgba(160,20,20,0.38) 13px, transparent 13px, transparent 26px, rgba(160,20,20,0.16) 26px, rgba(160,20,20,0.16) 40px)' } },
  'blue-plaid':   { name: 'Blue Plaid',       category: 'Fun',      style: { backgroundColor: '#f0f4ff', backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 11px, rgba(30,64,175,0.38) 11px, rgba(30,64,175,0.38) 13px, transparent 13px, transparent 26px, rgba(30,64,175,0.16) 26px, rgba(30,64,175,0.16) 40px), repeating-linear-gradient(90deg, transparent, transparent 11px, rgba(30,64,175,0.38) 11px, rgba(30,64,175,0.38) 13px, transparent 13px, transparent 26px, rgba(30,64,175,0.16) 26px, rgba(30,64,175,0.16) 40px)' } },
  'green-plaid':  { name: 'Green Plaid',      category: 'Fun',      style: { backgroundColor: '#f0f7f0', backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 11px, rgba(22,101,52,0.38) 11px, rgba(22,101,52,0.38) 13px, transparent 13px, transparent 26px, rgba(22,101,52,0.16) 26px, rgba(22,101,52,0.16) 40px), repeating-linear-gradient(90deg, transparent, transparent 11px, rgba(22,101,52,0.38) 11px, rgba(22,101,52,0.38) 13px, transparent 13px, transparent 26px, rgba(22,101,52,0.16) 26px, rgba(22,101,52,0.16) 40px)' } },
  denim:          { name: 'Denim',            category: 'Fun',      style: { backgroundImage: 'repeating-linear-gradient(135deg, #4a7baa 0px, #4a7baa 1px, #5a8fc2 1px, #5a8fc2 6px)' } },
  bandana:        { name: 'Bandana',          category: 'Fun',      style: { backgroundColor: '#c0392b', backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.12) 0, rgba(255,255,255,0.12) 2px, transparent 2px, transparent 9px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.12) 0, rgba(255,255,255,0.12) 2px, transparent 2px, transparent 9px)' } },
  // ── Dog Lover Themes ──────────────────────────────────────────────────────
  'paw-prints':   { name: 'Paw Prints',       category: 'Dog',      style: { backgroundColor: '#f0fdf8', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='70'%3E%3Cg fill='%231D9E75' fill-opacity='0.18'%3E%3Cellipse cx='30' cy='44' rx='10' ry='8'/%3E%3Ccircle cx='17' cy='30' r='5'/%3E%3Ccircle cx='26' cy='25' r='5'/%3E%3Ccircle cx='36' cy='25' r='5'/%3E%3Ccircle cx='44' cy='30' r='5'/%3E%3C/g%3E%3C/svg%3E\")", backgroundSize: '60px 70px' } },
  bones:          { name: 'Bones',            category: 'Dog',      style: { backgroundColor: '#fffbf0', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='70' height='42'%3E%3Cg fill='%23d97706' fill-opacity='0.18'%3E%3Crect x='17' y='18' width='36' height='7' rx='3.5'/%3E%3Ccircle cx='13' cy='16' r='6'/%3E%3Ccircle cx='13' cy='27' r='6'/%3E%3Ccircle cx='57' cy='16' r='6'/%3E%3Ccircle cx='57' cy='27' r='6'/%3E%3C/g%3E%3C/svg%3E\")", backgroundSize: '70px 42px' } },
  'tennis-balls': { name: 'Tennis Balls',     category: 'Dog',      style: { backgroundColor: '#f7fee7', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Ccircle cx='30' cy='30' r='18' fill='%2384cc16' fill-opacity='0.25'/%3E%3Cpath d='M15 22 Q30 12 45 22' stroke='%23fff' stroke-width='2.5' fill='none' stroke-opacity='0.5'/%3E%3Cpath d='M15 38 Q30 48 45 38' stroke='%23fff' stroke-width='2.5' fill='none' stroke-opacity='0.5'/%3E%3C/svg%3E\")", backgroundSize: '60px 60px' } },
  'treats':       { name: 'Dog Treats',       category: 'Dog',      style: { backgroundColor: '#fdf6ec', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='70' height='70'%3E%3Cellipse cx='20' cy='18' rx='11' ry='7' fill='%23b45309' fill-opacity='0.15' transform='rotate(-30 20 18)'/%3E%3Cellipse cx='52' cy='40' rx='10' ry='6.5' fill='%23b45309' fill-opacity='0.15' transform='rotate(20 52 40)'/%3E%3Cellipse cx='30' cy='56' rx='9' ry='6' fill='%23b45309' fill-opacity='0.15' transform='rotate(-10 30 56)'/%3E%3C/svg%3E\")", backgroundSize: '70px 70px' } },
  'park-scene':   { name: 'Dog Park',         category: 'Dog',      style: { background: 'linear-gradient(to bottom, #87ceeb 0%, #87ceeb 55%, #4ade80 55%, #22c55e 100%)' } },
  // ── Seasonal ─────────────────────────────────────────────────────────────
  'fall-leaves':  { name: 'Fall Leaves',      category: 'Seasonal', style: { background: 'linear-gradient(160deg, #7c2d12, #c2410c, #d97706, #fbbf24)' } },
  'winter-snow':  { name: 'Winter',           category: 'Seasonal', style: { background: 'linear-gradient(160deg, #0c1445, #1e40af, #93c5fd)' } },
  'spring-blooms':{ name: 'Spring Flowers',   category: 'Seasonal', style: { background: 'linear-gradient(160deg, #fce7f3, #fbcfe8, #86efac, #d9f99d)' } },
  'summer-sun':   { name: 'Summer Sunshine',  category: 'Seasonal', style: { background: 'linear-gradient(160deg, #fef08a, #fde047, #f59e0b, #f97316)' } },
}

// ─── Profile overlay patterns ─────────────────────────────────────────────────
// Applied as a semi-transparent layer on top of the base background
export const profileOverlays = {
  'paw-overlay':  { name: '🐾 Paw Prints', style: { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='70'%3E%3Cg fill='%23000' fill-opacity='0.1'%3E%3Cellipse cx='30' cy='44' rx='10' ry='8'/%3E%3Ccircle cx='17' cy='30' r='5'/%3E%3Ccircle cx='26' cy='25' r='5'/%3E%3Ccircle cx='36' cy='25' r='5'/%3E%3Ccircle cx='44' cy='30' r='5'/%3E%3C/g%3E%3C/svg%3E\")", backgroundSize: '60px 70px', backgroundRepeat: 'repeat' } },
  'bone-overlay': { name: '🦴 Tiny Bones',  style: { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='30'%3E%3Cg fill='%23000' fill-opacity='0.1'%3E%3Crect x='12' y='12' width='26' height='6' rx='3'/%3E%3Ccircle cx='9' cy='11' r='4.5'/%3E%3Ccircle cx='9' cy='20' r='4.5'/%3E%3Ccircle cx='41' cy='11' r='4.5'/%3E%3Ccircle cx='41' cy='20' r='4.5'/%3E%3C/g%3E%3C/svg%3E\")", backgroundSize: '50px 30px', backgroundRepeat: 'repeat' } },
  'heart-overlay':{ name: '❤️ Hearts',      style: { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpath d='M20 32 C20 32 8 22 8 14 C8 9.6 11.6 6 16 6 C18.2 6 20 8 20 8 C20 8 21.8 6 24 6 C28.4 6 32 9.6 32 14 C32 22 20 32 20 32Z' fill='%23000' fill-opacity='0.1'/%3E%3C/svg%3E\")", backgroundSize: '40px 40px', backgroundRepeat: 'repeat' } },
  'star-overlay': { name: '⭐ Stars',        style: { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpolygon points='20,4 24,15 36,15 27,22 30,34 20,27 10,34 13,22 4,15 16,15' fill='%23000' fill-opacity='0.1'/%3E%3C/svg%3E\")", backgroundSize: '40px 40px', backgroundRepeat: 'repeat' } },
  'dot-overlay':  { name: '• Polka Dots',   style: { backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.12) 2.5px, transparent 2.5px)', backgroundSize: '20px 20px' } },
  'sparkle-overlay':{ name: '✨ Sparkles',  style: { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='50'%3E%3Cg fill='%23000' fill-opacity='0.12'%3E%3Cpolygon points='25,10 26.5,22 38,25 26.5,28 25,40 23.5,28 12,25 23.5,22'/%3E%3Ccircle cx='10' cy='10' r='1.5'/%3E%3Ccircle cx='40' cy='40' r='1.5'/%3E%3Ccircle cx='40' cy='10' r='1'/%3E%3Ccircle cx='10' cy='40' r='1'/%3E%3C/g%3E%3C/svg%3E\")", backgroundSize: '50px 50px', backgroundRepeat: 'repeat' } },
}

export const accentColors = [
  { name: 'Barkside Green', value: '#1D9E75' },
  { name: 'Sky Blue',       value: '#0284c7' },
  { name: 'Purple',         value: '#7c3aed' },
  { name: 'Pink',           value: '#ec4899' },
  { name: 'Amber',          value: '#d97706' },
  { name: 'Red',            value: '#dc2626' },
  { name: 'Indigo',         value: '#4f46e5' },
  { name: 'Teal',           value: '#0d9488' },
]
