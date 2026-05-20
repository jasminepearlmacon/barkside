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
    name: 'Fourth of July 🇺🇸',
    emoji: '🇺🇸',
    accentColor: '#1d4ed8',
    boneName: 'Patriot Bone',
    boneEmoji: '🎆',
    gradientBone: 'linear-gradient(135deg, #1d4ed8 0%, #dc2626 50%, #1d4ed8 100%)',
    hintPrefix: "It's hidden somewhere red, white, and BEAUTIFUL...",
    decorations: 'stars-confetti',
    nikoOverlay: 'bandana',
    bannerText: '🇺🇸 Happy 4th of July! Stay safe out there pups! 🎆',
    bannerBg: 'bg-blue-950',
    bannerText2: 'text-blue-100',
    fireworks: true,
    mapFlag: '🇺🇸',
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

export const profileThemes = {
  classic:    { name: 'Classic',          bg: '#ffffff',  style: {} },
  galaxy:     { name: 'Galaxy',           bg: '#0f0c29',  style: { background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' } },
  'paw-prints':{ name: 'Paw Prints',      bg: '#f0faf5',  style: { background: '#f0faf5' } },
  bones:      { name: 'Bones',            bg: '#fffbf0',  style: { background: '#fffbf0' } },
  rainbow:    { name: 'Rainbow',          bg: '#fce7f3',  style: { background: 'linear-gradient(160deg, #ff6b6b, #ffd93d, #6bcf7f, #4ecdc4, #a29bfe)' } },
  forest:     { name: 'Forest',           bg: '#1a3a2a',  style: { background: 'linear-gradient(135deg, #1a3a2a, #2d6a4f)' } },
  beach:      { name: 'Beach',            bg: '#e0f7fa',  style: { background: 'linear-gradient(160deg, #87ceeb, #f4e0b0)' } },
  snow:       { name: 'Snow',             bg: '#e8f4fd',  style: { background: 'linear-gradient(160deg, #e8f4fd, #dbeafe)' } },
  sunset:     { name: 'Sunset',           bg: '#fff3cd',  style: { background: 'linear-gradient(160deg, #ff6b35, #f7c59f, #ffd700)' } },
  mountains:  { name: 'Denver Mountains', bg: '#1a3a4a',  style: { background: 'linear-gradient(160deg, #1a3a4a, #2c5f7a, #87ceeb)' } },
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
