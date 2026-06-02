import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { NikoProvider } from './context/NikoContext'
import { AppProvider } from './context/AppContext'
import { SeasonProvider } from './context/SeasonContext'
import BottomNav from './components/BottomNav'
import Home from './screens/Home'
import Map from './screens/Map'
import DogProfile from './screens/DogProfile'
import CheckIn from './screens/CheckIn'
import Pals from './screens/Pals'
import Dogs from './screens/Dogs'
import Me from './screens/Me'
import NikoAdmin from './screens/NikoAdmin'
import Notifications from './screens/Notifications'
import Onboarding from './screens/Onboarding'
import Playdates from './screens/Playdates'
import Splash from './screens/Splash'
import { useApp } from './context/AppContext'

function Shell() {
  const { pathname } = useLocation()
  const isAdmin = pathname === '/niko-admin'

  return (
    <div className="w-full max-w-[390px] bg-gray-50 flex flex-col" style={{ height: '100dvh' }}>
      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/map" element={<Map />} />
          <Route path="/dog/:id" element={<DogProfile />} />
          <Route path="/checkin" element={<CheckIn />} />
          <Route path="/pals" element={<Pals />} />
          <Route path="/dogs" element={<Dogs />} />
          <Route path="/me" element={<Me />} />
          <Route path="/niko-admin" element={<NikoAdmin />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/playdates" element={<Playdates />} />
        </Routes>
      </main>
      {!isAdmin && <BottomNav />}
    </div>
  )
}

function AppInner({ splashMounted, splashVisible }) {
  const { onboardingComplete } = useApp()

  return (
    <>
      <div className="min-h-screen bg-gray-200 flex justify-center">
        <Shell />
      </div>
      {splashMounted && <Splash visible={splashVisible} />}
      {!onboardingComplete && <Onboarding />}
    </>
  )
}

export default function App() {
  const [splashVisible, setSplashVisible] = useState(true)
  const [splashMounted, setSplashMounted] = useState(true)

  useEffect(() => {
    // Start fade-out at 2.5s, unmount at 3.2s
    const fadeTimer = setTimeout(() => setSplashVisible(false), 2500)
    const unmountTimer = setTimeout(() => setSplashMounted(false), 3200)
    return () => { clearTimeout(fadeTimer); clearTimeout(unmountTimer) }
  }, [])

  return (
    <BrowserRouter>
      <SeasonProvider>
      <NikoProvider>
        <AppProvider>
          <AppInner splashMounted={splashMounted} splashVisible={splashVisible} />
        </AppProvider>
      </NikoProvider>
      </SeasonProvider>
    </BrowserRouter>
  )
}
