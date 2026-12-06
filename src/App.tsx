import { Route, Routes } from 'react-router-dom'
import { MainLayout } from './components/layout/MainLayout'
import { ScrollManager } from './components/layout/ScrollManager'
import { HomePage } from './pages/HomePage'
import { MilestonePreviewPage } from './pages/MilestonePreviewPage'
import { NotFoundPage } from './pages/NotFoundPage'

export function App() {
  return (
    <>
      <ScrollManager />
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/workers" element={<MilestonePreviewPage routeKey="workers" />} />
          <Route path="/jobs" element={<MilestonePreviewPage routeKey="jobs" />} />
          <Route path="/register" element={<MilestonePreviewPage routeKey="register" />} />
          <Route path="/login" element={<MilestonePreviewPage routeKey="login" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MainLayout>
    </>
  )
}

export default App
