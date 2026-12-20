import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { AuthProvider } from './context/AuthContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { BahasaAsikInfoProvider } from './components/BahasaAsikModal.jsx'
import { PageTransition } from './components/motion/MotionPrimitives.jsx'
import LandingPage from './pages/LandingPage.jsx'
import QuestPage from './pages/QuestPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import TeacherGameHostPage from './pages/TeacherGameHostPage.jsx'
import StudentJoinGamePage from './pages/StudentJoinGamePage.jsx'

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <LandingPage />
            </PageTransition>
          }
        />
        <Route
          path="/quest"
          element={
            <PageTransition>
              <QuestPage />
            </PageTransition>
          }
        />
        <Route
          path="/join"
          element={
            <PageTransition>
              <StudentJoinGamePage />
            </PageTransition>
          }
        />
        <Route
          path="/guru/game"
          element={
            <PageTransition>
              <TeacherGameHostPage />
            </PageTransition>
          }
        />
        <Route
          path="/dashboard"
          element={
            <PageTransition>
              <DashboardPage />
            </PageTransition>
          }
        />
        <Route
          path="/login"
          element={
            <PageTransition>
              <LoginPage />
            </PageTransition>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BahasaAsikInfoProvider>
          <AnimatedRoutes />
        </BahasaAsikInfoProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
