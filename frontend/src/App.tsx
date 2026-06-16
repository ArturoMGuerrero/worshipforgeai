import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { AnnouncementsPage } from "./pages/AnnouncementsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { DisplayPage } from "./pages/DisplayPage";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { ProjectionPage } from "./pages/ProjectionPage";
import { ServicesPage } from "./pages/ServicesPage";
import { SongsPage } from "./pages/SongsPage";

export default function App() {
  return (
    <Routes>
      <Route path="display" element={<DisplayPage />} />
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="songs" element={<SongsPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="projection" element={<ProjectionPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="settings" element={<PlaceholderPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
