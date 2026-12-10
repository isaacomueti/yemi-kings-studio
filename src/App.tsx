import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AdminLayout } from "./components/admin/AdminLayout";
import { ClientGuard } from "./components/client/ClientGuard";

const Index = lazy(() => import("./pages/Index"));
const Auth = lazy(() => import("./pages/Auth"));
const Gallery = lazy(() => import("./pages/Gallery"));
const GalleryAlbum = lazy(() => import("./pages/GalleryAlbum"));
const Overview = lazy(() => import("./pages/admin/Overview"));
const Applications = lazy(() => import("./pages/admin/Applications"));
const Emails = lazy(() => import("./pages/admin/Emails"));
const AdminSettings = lazy(() => import("./pages/admin/Settings"));
const AdminGallery = lazy(() => import("./pages/admin/AdminGallery"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminMedia = lazy(() => import("./pages/admin/AdminMedia"));
const PageHeroAdmin = lazy(() => import("./pages/admin/PageHeroAdmin"));
const PrivateGallery = lazy(() => import("./pages/PrivateGallery"));
const AdminPrivateGalleries = lazy(() => import("./pages/admin/AdminPrivateGalleries"));
const AdminSessions = lazy(() => import("./pages/admin/AdminSessions"));
const AdminSessionDetail = lazy(() => import("./pages/admin/AdminSessionDetail"));
const ClientDashboard = lazy(() => import("./pages/client/ClientDashboard"));
const ClientSession = lazy(() => import("./pages/client/ClientSession"));
const ClientFinals = lazy(() => import("./pages/client/ClientFinals"));
const About = lazy(() => import("./pages/About"));
const Book = lazy(() => import("./pages/Book"));
const AdminBookings = lazy(() => import("./pages/admin/AdminBookings"));
const Services = lazy(() => import("./pages/Services"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Navigate to="/auth" replace />} />
              {/* Legacy routes collapse to home */}
              <Route path="/contact" element={<Navigate to="/#contact" replace />} />
              <Route path="/book-me" element={<Navigate to="/book" replace />} />
              <Route path="/book" element={<Book />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/gallery/:slug" element={<GalleryAlbum />} />
              <Route path="/private/:slug" element={<PrivateGallery />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/my" element={
                <ProtectedRoute><ClientGuard scopeKey="dashboard"><ClientDashboard /></ClientGuard></ProtectedRoute>
              } />
              <Route path="/my/sessions/:id" element={
                <ProtectedRoute><ClientGuard scopeKey="session"><ClientSession /></ClientGuard></ProtectedRoute>
              } />
              <Route path="/my/sessions/:id/finals" element={
                <ProtectedRoute><ClientGuard scopeKey="finals"><ClientFinals /></ClientGuard></ProtectedRoute>
              } />
              <Route path="/admin" element={
                <ProtectedRoute requireAdmin>
                  <AdminLayout />
                </ProtectedRoute>
              }>
                <Route index element={<Overview />} />
                <Route path="applications" element={<Applications />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="emails" element={<Emails />} />
                <Route path="gallery" element={<AdminGallery />} />
                <Route path="private-galleries" element={<AdminPrivateGalleries />} />
                <Route path="sessions" element={<AdminSessions />} />
                <Route path="sessions/:id" element={<AdminSessionDetail />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="media" element={<AdminMedia />} />
                <Route path="page-hero" element={<PageHeroAdmin />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
