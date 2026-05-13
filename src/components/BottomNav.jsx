import { NavLink } from 'react-router-dom'
import { HomeIcon, MapIcon, DogIcon, TwoDogsIcon, DogMeIcon } from './Icons'

const navItems = [
  { to: '/home', label: 'BarkSpace', Icon: HomeIcon },
  { to: '/map', label: 'Map', Icon: MapIcon },
  { to: '/pals', label: 'Pals', Icon: TwoDogsIcon },
  { to: '/dogs', label: 'Dogs', Icon: DogIcon },
  { to: '/me', label: 'Me', Icon: DogMeIcon },
]

export default function BottomNav() {
  return (
    <nav className="flex-shrink-0 bg-white border-t border-gray-100 flex items-center justify-around px-1 pt-2 pb-3">
      {navItems.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-colors ${
              isActive ? 'text-[#1D9E75]' : 'text-gray-400'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[#1D9E75]' : ''}`} />
              <span className={`text-[10px] font-medium ${isActive ? 'text-[#1D9E75]' : 'text-gray-400'}`}>
                {label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
