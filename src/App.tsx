import { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { BottomTabs } from './components/BottomTabs'
import Home from './screens/Home'
import Calendar from './screens/Calendar'
import Sermon from './screens/Sermon'
import Bible from './screens/Bible'
import Study from './screens/Study'
import Settings from './screens/Settings'
import SermonNew from './screens/SermonNew'
import SermonEdit from './screens/SermonEdit'
import Browser from './screens/Browser'
import { ListenBanner } from './components/ListenBanner'
import { syncReminders } from './lib/reminders'
import { useStore } from './store'
import { Splash } from './components/Splash'
import { Gate } from './components/Gate'
import { Toast } from './components/Toast'

export default function App() {
  const { events, settings } = useStore()
  const key = JSON.stringify([events.map((e) => [e.id, e.date, e.time, e.repeat, e.title, e.place]), settings.reminderOffsets, settings.reminderSound, settings.reminderVibrate])
  useEffect(() => { const id = setTimeout(() => { void syncReminders(events, settings) }, 800); return () => clearTimeout(id) }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Splash>
    <Gate>
    <BrowserRouter>
      <main className="mx-auto h-full max-w-xl overflow-y-auto pb-24 pt-[env(safe-area-inset-top)]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/sermon" element={<Sermon />} />
          <Route path="/sermon/new" element={<SermonNew />} />
          <Route path="/sermon/:id" element={<SermonEdit />} />
          <Route path="/browser" element={<Browser />} />
          <Route path="/bible" element={<Bible />} />
          <Route path="/study" element={<Study />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
      <ListenBanner />
      <BottomTabs />
    </BrowserRouter>
    <Toast />
    </Gate>
    </Splash>
  )
}
