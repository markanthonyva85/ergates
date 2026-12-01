import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { BottomTabs } from './components/BottomTabs'
import Home from './screens/Home'
import Placeholder from './screens/Placeholder'

export default function App() {
  return (
    <BrowserRouter>
      <main className="mx-auto h-full max-w-xl overflow-y-auto pb-24 pt-[env(safe-area-inset-top)]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calendar" element={<Placeholder tab="calendar" />} />
          <Route path="/sermon" element={<Placeholder tab="sermon" />} />
          <Route path="/bible" element={<Placeholder tab="bible" />} />
          <Route path="/study" element={<Placeholder tab="study" />} />
        </Routes>
      </main>
      <BottomTabs />
    </BrowserRouter>
  )
}
