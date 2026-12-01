import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { BottomTabs } from './components/BottomTabs'
import Home from './screens/Home'
import Calendar from './screens/Calendar'
import Sermon from './screens/Sermon'
import Bible from './screens/Bible'
import Study from './screens/Study'
import Settings from './screens/Settings'
import { Splash } from './components/Splash'
import { Gate } from './components/Gate'
import { Toast } from './components/Toast'

export default function App() {
  return (
    <Splash>
    <Gate>
    <BrowserRouter>
      <main className="mx-auto h-full max-w-xl overflow-y-auto pb-24 pt-[env(safe-area-inset-top)]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/sermon" element={<Sermon />} />
          <Route path="/bible" element={<Bible />} />
          <Route path="/study" element={<Study />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
      <BottomTabs />
    </BrowserRouter>
    <Toast />
    </Gate>
    </Splash>
  )
}
