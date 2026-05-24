import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import CitizenPortal from './pages/CitizenPortal'
import AdminDashboard from './pages/AdminDashboard'
import Navbar from './components/Navbar'
import { ComplaintProvider } from './context/ComplaintContext'
import './index.css'

function App() {
  return (
    <ComplaintProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<CitizenPortal />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ComplaintProvider>
  )
}

export default App
