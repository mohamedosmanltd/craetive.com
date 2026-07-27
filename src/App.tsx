import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './LanguageContext';
import { AdminProvider, useAdmin } from './contexts/AdminContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';

const HomePage = lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const DeveloperPage = lazy(() => import('./pages/DeveloperPage').then(m => ({ default: m.DeveloperPage })));
const DevelopersListingPage = lazy(() => import('./pages/DevelopersListingPage').then(m => ({ default: m.DevelopersListingPage })));
const ProjectPage = lazy(() => import('./pages/ProjectPage').then(m => ({ default: m.ProjectPage })));
const ProjectsListingPage = lazy(() => import('./pages/ProjectsListingPage').then(m => ({ default: m.ProjectsListingPage })));
const EnhancedResalePage = lazy(() => import('./pages/EnhancedResalePage').then(m => ({ default: m.EnhancedResalePage })));
const ResaleDetailsPage = lazy(() => import('./pages/ResaleDetailsPage').then(m => ({ default: m.ResaleDetailsPage })));
const AddListingPage = lazy(() => import('./pages/AddListingPage').then(m => ({ default: m.AddListingPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then(m => ({ default: m.AboutPage })));
const LeadFormPage = lazy(() => import('./pages/LeadFormPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const SitemapPage = lazy(() => import('./pages/SitemapPage').then(m => ({ default: m.SitemapPage })));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then(m => ({ default: m.AdminLoginPage })));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AdminDevelopersPage = lazy(() => import('./pages/admin/AdminDevelopersPage').then(m => ({ default: m.AdminDevelopersPage })));
const AdminProjectsPage = lazy(() => import('./pages/admin/AdminProjectsPage').then(m => ({ default: m.AdminProjectsPage })));
const AdminResalePage = lazy(() => import('./pages/admin/AdminResalePage').then(m => ({ default: m.AdminResalePage })));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage').then(m => ({ default: m.AdminSettingsPage })));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage').then(m => ({ default: m.AdminUsersPage })));
const AdminFeaturedAreasPage = lazy(() => import('./pages/admin/AdminFeaturedAreasPage').then(m => ({ default: m.AdminFeaturedAreasPage })));
const AdminCompanySettings = lazy(() => import('./pages/admin/AdminCompanySettings').then(m => ({ default: m.AdminCompanySettings })));
const AdminSEOPage = lazy(() => import('./pages/admin/AdminSEOPage').then(m => ({ default: m.AdminSEOPage })));
const AdminCRMPage = lazy(() => import('./pages/admin/AdminCRMPage').then(m => ({ default: m.AdminCRMPage })));
const AdminAreasPage = lazy(() => import('./pages/admin/AdminAreasPage').then(m => ({ default: m.AdminAreasPage })));
const AdminContactPage = lazy(() => import('./pages/admin/AdminContactPage').then(m => ({ default: m.AdminContactPage })));

const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <div className="w-16 h-16 border-4 border-[#1B75BB] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-gray-600">Loading...</p>
    </div>
  </div>
);

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAdmin();

  if (loading) {
    return <LoadingFallback />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}

function AppContent() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route path="/" element={
          <div className="min-h-screen bg-white flex flex-col">
            <Header />
            <main className="flex-1">
              <HomePage />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/primary" element={
          <div className="min-h-screen bg-white flex flex-col">
            <Header />
            <main className="flex-1">
              <ProjectsListingPage />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/projects" element={
          <div className="min-h-screen bg-white flex flex-col">
            <Header />
            <main className="flex-1">
              <ProjectsListingPage />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/developers" element={
          <div className="min-h-screen bg-white flex flex-col">
            <Header />
            <main className="flex-1">
              <DevelopersListingPage />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/developer/:id" element={
          <div className="min-h-screen bg-white flex flex-col">
            <Header />
            <main className="flex-1">
              <DeveloperPage />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/project/:id" element={
          <div className="min-h-screen bg-white flex flex-col">
            <Header />
            <main className="flex-1">
              <ProjectPage />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/resale" element={
          <div className="min-h-screen bg-white flex flex-col">
            <Header />
            <main className="flex-1">
              <EnhancedResalePage />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/resale/:id" element={
          <div className="min-h-screen bg-white flex flex-col">
            <Header />
            <main className="flex-1">
              <ResaleDetailsPage />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/add-listing" element={
          <div className="min-h-screen bg-white flex flex-col">
            <Header />
            <main className="flex-1">
              <AddListingPage />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/inquiry" element={<LeadFormPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/sitemap.xml" element={<SitemapPage />} />

        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/developers" element={
          <ProtectedRoute>
            <AdminDevelopersPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/projects" element={
          <ProtectedRoute>
            <AdminProjectsPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/resale" element={
          <ProtectedRoute>
            <AdminResalePage />
          </ProtectedRoute>
        } />
        <Route path="/admin/settings" element={
          <ProtectedRoute>
            <AdminSettingsPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute>
            <AdminUsersPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/featured-areas" element={
          <ProtectedRoute>
            <AdminFeaturedAreasPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/company-settings" element={
          <ProtectedRoute>
            <AdminCompanySettings />
          </ProtectedRoute>
        } />
        <Route path="/admin/seo" element={
          <ProtectedRoute>
            <AdminSEOPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/crm" element={
          <ProtectedRoute>
            <AdminCRMPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/areas" element={
          <ProtectedRoute>
            <AdminAreasPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/contact" element={
          <ProtectedRoute>
            <AdminContactPage />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute>
            <Navigate to="/admin/dashboard" replace />
          </ProtectedRoute>
        } />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AdminProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AdminProvider>
    </LanguageProvider>
  );
}

export default App;
