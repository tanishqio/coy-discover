import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Discover from './pages/Discover.jsx'
import Matches from './pages/Matches.jsx'
import TabBar from './components/TabBar.jsx'

function App() {
  return (
    <div className="app">
      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/discover/matches" element={<Matches />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <TabBar />
    </div>
  )
}

export default App
