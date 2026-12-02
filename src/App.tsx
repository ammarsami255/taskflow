import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './store/AppStore'
import { ToastProvider } from './components/ui/Toast'
import { TaskEditorProvider } from './features/tasks/TaskEditor'
import { ProjectEditorProvider } from './features/projects/ProjectEditor'
import { AppShell } from './components/layout/AppShell'
import { DashboardPage } from './pages/DashboardPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { ProjectDetailPage } from './pages/ProjectDetailPage'
import { TasksPage } from './pages/TasksPage'
import { BoardPage } from './pages/BoardPage'
import { CalendarPage } from './pages/CalendarPage'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { SettingsPage } from './pages/SettingsPage'
import { NotFoundPage } from './pages/NotFoundPage'

export default function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        <ProjectEditorProvider>
          <TaskEditorProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<AppShell />}>
                  <Route index element={<DashboardPage />} />
                  <Route path="projects" element={<ProjectsPage />} />
                  <Route path="projects/:projectId" element={<ProjectDetailPage />} />
                  <Route path="tasks" element={<TasksPage />} />
                  <Route path="board" element={<BoardPage />} />
                  <Route path="calendar" element={<CalendarPage />} />
                  <Route path="analytics" element={<AnalyticsPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </TaskEditorProvider>
        </ProjectEditorProvider>
      </ToastProvider>
    </StoreProvider>
  )
}
