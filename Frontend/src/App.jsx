import SwitchRolePage from './pages/SwitchRolePage';
import VerificationPendingPage from './pages/VerificationPendingPage'
import VerificationRequestsPage from './pages/VerificationRequestsPage'
import CoachDashboard from './pages/CoachDashboard'
import { forceScrollToTop } from './components/common/ScrollToTop'
import { Routes, Route, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import HknSarsaHeader from './components/layout/HknSarsaHeader'
import HknSarsaFooter from './components/layout/HknSarsaFooter'
import Home from './pages/Home'
import HknSarsaAbout from './pages/HknSarsaAbout'
import HknSarsaGallery from './pages/HknSarsaGallery'
import HknSarsaEvents from './pages/HknSarsaEvents'
import HknSarsaTraining from './pages/HknSarsaTraining'
import HknSarsaContact from './pages/HknSarsaContact'
import EventsPage from './pages/EventsPage'
import GalleryPage from './pages/GalleryPage'
import ContactPage from './pages/ContactPage'
import EventDetailsPage from './pages/EventDetailsPage'
import ResultsPage from './pages/ResultsPage'
import PDFViewerPage from './pages/PDFViewerPage'
import RegisterPage from './pages/RegisterPage'
import ProfilePage from './pages/ProfilePage'
import PlayersDirectoryPage from './pages/PlayersDirectoryPage'
import PublicPlayerProfilePage from './pages/PublicPlayerProfilePage'
import LoginPage from './pages/LoginPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import NotFound from './pages/NotFound'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage'
import TermsConditionsPage from './pages/TermsConditionsPage'
import RefundPolicyPage from './pages/RefundPolicyPage'
import IDCardPage from './pages/IDCardPage'
import { AnimatePresence } from 'framer-motion'
import { PageTransition } from './components/common/Animations'
import { useLocation } from 'react-router-dom'
import ChatWidget from './components/Chatbot/ChatWidget'

// Admin Pages
import AdminLogin from './pages/admin/Login'
import AdminLayout from './components/admin/AdminLayout'
import Dashboard from './pages/admin/Dashboard'
import ManageGallery from './pages/admin/ManageGallery'
import ManageAssets from './pages/admin/ManageAssets'
import ManageEvents from './pages/admin/ManageEvents'
import ManageUsers from './pages/admin/ManageUsers'
import ManageCoupons from './pages/admin/ManageCoupons'
import DailyReport from './pages/admin/DailyReport'
import ManageNews from './pages/admin/ManageNews'
import ManageInquiries from './pages/admin/ManageInquiries'
import ManageChatbot from './pages/admin/ManageChatbot'
import RegistrationManager from './pages/admin/RegistrationManager'
import ManageVerifications from './pages/admin/ManageVerifications'
import AttendancePage from './pages/AttendancePage';

function CoachRedirectGuard() {
  const { user, loading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (loading || !user) return
    const role = String(user.role || '').toLowerCase()
    if (role !== 'coach') return
    if (location.pathname === '/coach-dashboard') return
    if (location.pathname.startsWith('/admin')) return
    if (location.pathname === '/view-pdf') return
    navigate('/coach-dashboard', { replace: true })
  }, [user, loading, location.pathname, navigate])

  return null
}

function App() {
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) return undefined

    const targetId = decodeURIComponent(location.hash.slice(1))
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [location.pathname, location.hash])

  return (
    <AuthProvider>
      <CoachRedirectGuard />
      <AnimatePresence mode="wait" onExitComplete={forceScrollToTop}>
        <Routes location={location} key={location.pathname}>
          {/* Dedicated Full Page Routes */}
          <Route path="/view-pdf" element={<PDFViewerPage />} />
          <Route path="/register/*" element={<RegisterPage />} />
          <Route path="/registration" element={<RegisterPage />} />

          {/* Public Routes with Main Layout */}
          <Route
            path="/*"
            element={
              location.pathname === '/' ? (
                <Home />
              ) : location.pathname === '/about' ? (
                <HknSarsaAbout />
              ) : location.pathname === '/gallery' ? (
                <HknSarsaGallery />
              ) : location.pathname === '/events' ? (
                <HknSarsaEvents />
              ) : location.pathname === '/training' ? (
                <HknSarsaTraining />
              ) : location.pathname === '/contact' ? (
                <HknSarsaContact />
              ) : location.pathname === '/achievements' ? (
                <HknSarsaGallery />
              ) : location.pathname === '/coach-dashboard' ? (
                <CoachDashboard />
              ) : (
                <div className="hkn-home min-h-screen bg-white font-sans text-[#1a2128]">
                  <HknSarsaHeader />
                  <main>
                    <AnimatePresence mode="wait">
                      <Routes location={location} key={location.pathname}>
                      <Route path="/events" element={<PageTransition><EventsPage /></PageTransition>} />
                      <Route path="/gallery" element={<PageTransition><GalleryPage /></PageTransition>} />
                      <Route path="/contact" element={<PageTransition><ContactPage /></PageTransition>} />
                      <Route path="/events/:id" element={<PageTransition><EventDetailsPage /></PageTransition>} />
                      <Route path="/results" element={<PageTransition><ResultsPage /></PageTransition>} />
                      <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
                      <Route path="/forgot-password" element={<PageTransition><ForgotPasswordPage /></PageTransition>} />
                      <Route path="/profile" element={<PageTransition><ProfilePage /></PageTransition>} />
                      <Route path="/players" element={<PageTransition><PlayersDirectoryPage /></PageTransition>} />
                      <Route path="/players/:memberId" element={<PageTransition><PublicPlayerProfilePage /></PageTransition>} />
                      <Route path="/id-card" element={<PageTransition><IDCardPage /></PageTransition>} />
                      <Route path="/privacy-policy" element={<PageTransition><PrivacyPolicyPage /></PageTransition>} />
                      <Route path="/terms-conditions" element={<PageTransition><TermsConditionsPage /></PageTransition>} />
                      <Route path="/refund-policy" element={<PageTransition><RefundPolicyPage /></PageTransition>} />
          <Route path="/verifications" element={<VerificationRequestsPage />} />
          <Route path="/coach-dashboard" element={<CoachDashboard />} />
          <Route path="/switch-role" element={<SwitchRolePage />} />
        <Route path="/verification-pending" element={<VerificationPendingPage />} />
                        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
                              <Route path="/attendance" element={<AttendancePage />} />
</Routes>
                    </AnimatePresence>
                  </main>
                  <HknSarsaFooter />
                </div>
              )
            }
          />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="gallery" element={<ManageGallery />} />
            <Route path="assets" element={<ManageAssets />} />
            <Route path="events" element={<ManageEvents />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="news" element={<ManageNews />} />
            <Route path="coupons" element={<ManageCoupons />} />
            <Route path="report" element={<DailyReport />} />
            <Route path="inquiries" element={<ManageInquiries />} />
            <Route path="chatbot" element={<ManageChatbot />} />
            <Route path="registration" element={<RegistrationManager />} />
            <Route path="verifications" element={<ManageVerifications />} />
          </Route>
        </Routes>
      </AnimatePresence>
      {!location.pathname.startsWith('/admin') && !['/coach-dashboard', '/verifications', '/attendance', '/switch-role', '/view-pdf'].includes(location.pathname) && (
        <ChatWidget avoidFooterOverlap={location.pathname === '/profile'} />
      )}
    </AuthProvider>
  )
}

export default App
