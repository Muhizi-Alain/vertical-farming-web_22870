import { Route, Routes } from 'react-router-dom'
import RequireAuth from './auth/RequireAuth'
import DashboardLayout from './components/DashboardLayout'
import PublicLayout from './components/PublicLayout'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import CropBatchHistoryPage from './pages/CropBatchHistoryPage'
import CropBatchPage from './pages/CropBatchPage'
import CropFamilyPage from './pages/CropFamilyPage'
import DashboardHomePage from './pages/DashboardHomePage'
import GrowerDetailPage from './pages/GrowerDetailPage'
import GrowerPage from './pages/GrowerPage'
import GrowTowerPage from './pages/GrowTowerPage'
import HarvestRecordsPage from './pages/HarvestRecordsPage'
import MessagesPage from './pages/MessagesPage'
import UsersPage from './pages/UsersPage'
import NotFoundPage from './pages/NotFoundPage'
import PlantingCycleDetailPage from './pages/PlantingCycleDetailPage'
import PlantingCycleFormPage from './pages/PlantingCycleFormPage'
import PlantingCyclePage from './pages/PlantingCyclePage'
import AboutPage from './pages/public/AboutPage'
import BlogPage from './pages/public/BlogPage'
import BlogPostPage from './pages/public/BlogPostPage'
import ContactPage from './pages/public/ContactPage'
import PublicHomePage from './pages/public/PublicHomePage'

// the main screens (growers, planting cycles...) need a login, and the API checks the role
export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<PublicHomePage />} />
        <Route path="blog" element={<BlogPage />} />
        <Route path="blog/:slug" element={<BlogPostPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
      </Route>

      <Route path="login" element={<LoginPage />} />
      <Route path="signup" element={<SignupPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<DashboardLayout />}>
          <Route path="dashboard" element={<DashboardHomePage />} />
          <Route path="crop-families" element={<CropFamilyPage />} />
          <Route path="grow-towers" element={<GrowTowerPage />} />
          <Route path="crop-batches" element={<CropBatchPage />} />
          <Route path="crop-batches/:batchCode/harvest-records" element={<CropBatchHistoryPage />} />
          <Route path="growers" element={<GrowerPage />} />
          <Route path="growers/:id" element={<GrowerDetailPage />} />
          <Route path="planting-cycles" element={<PlantingCyclePage />} />
          <Route path="planting-cycles/new" element={<PlantingCycleFormPage />} />
          <Route path="planting-cycles/:id" element={<PlantingCycleDetailPage />} />
          <Route path="harvest-records" element={<HarvestRecordsPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="users" element={<UsersPage />} />
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
