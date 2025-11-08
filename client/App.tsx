import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import Forgot from "./pages/auth/Forgot";
import Pricing from "./pages/Pricing";
import ApiDocs from "./pages/ApiDocs";
import { AdminDashboard } from "./pages/dashboards";
import PatientDashboard from "./pages/patient/PatientDashboard";
import SearchDoctors from "./pages/patient/SearchDoctors";
import BookAppointment from "./pages/patient/BookAppointment";
import PatientProfile from "./pages/patient/PatientProfile";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import ManageAvailability from "./pages/doctor/ManageAvailability";
import AppointmentManagement from "./pages/doctor/AppointmentManagement";
import DoctorProfile from "./pages/doctor/DoctorProfile";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/api-docs" element={<ApiDocs />} />
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/forgot" element={<Forgot />} />
            <Route path="/auth/signup" element={<Signup />} />

            {/* Patient Routes */}
            <Route path="/patient/dashboard" element={<PatientDashboard />} />
            <Route path="/patient/search-doctors" element={<SearchDoctors />} />
            <Route path="/patient/book-appointment/:doctorId" element={<BookAppointment />} />
            <Route path="/patient/profile" element={<PatientProfile />} />

            {/* Doctor Routes */}
            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
            <Route path="/doctor/availability" element={<ManageAvailability />} />
            <Route path="/doctor/appointments" element={<AppointmentManagement />} />
            <Route path="/doctor/profile" element={<DoctorProfile />} />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

const rootEl = document.getElementById("root")!;
// HMR-friendly: reuse existing root if present to avoid createRoot() warning
declare global {
  interface Window {
    __root?: any;
  }
}
if (!window.__root) {
  window.__root = createRoot(rootEl);
}
window.__root.render(<App />);
