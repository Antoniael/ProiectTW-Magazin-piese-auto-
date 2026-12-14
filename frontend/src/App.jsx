import { Routes, Route, Navigate } from "react-router-dom";
import CartProvider from "./context/CartProvider.jsx";
import Layout from "./components/Layout.jsx";
import AuthLayout from "./components/AuthLayout.jsx";
import AdminRoute from "./auth/AdminRoute.jsx";
import PiesePage from "./pages/PiesePage.jsx";
import PiesaDetaliuPage from "./pages/PiesaDetaliuPage.jsx";
import FacturiPage from "./pages/FacturiPage.jsx";
import ParteneriPage from "./pages/ParteneriPage.jsx";
import DesprePage from "./pages/DesprePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <CartProvider>
      <Routes>
        {/* Autentificare: pagină separată, fără antetul magazinului */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<Layout />}>
          {/* Magazinul: public */}
          <Route path="/" element={<PiesePage />} />
          <Route path="/piese/:id" element={<PiesaDetaliuPage />} />
          <Route path="/despre" element={<DesprePage />} />

          {/* Gestiune: doar administratori */}
          <Route element={<AdminRoute />}>
            <Route path="/gestiune" element={<Navigate to="/gestiune/facturi" replace />} />
            <Route path="/gestiune/facturi" element={<FacturiPage />} />
            <Route path="/gestiune/clienti" element={<ParteneriPage />} />
          </Route>

          {/* Adresele vechi duc în noua zonă de gestiune */}
          <Route path="/facturi" element={<Navigate to="/gestiune/facturi" replace />} />
          <Route path="/parteneri" element={<Navigate to="/gestiune/clienti" replace />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </CartProvider>
  );
}
