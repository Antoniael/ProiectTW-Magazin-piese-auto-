import { Routes, Route, Navigate } from "react-router-dom";
import CartProvider from "./context/CartProvider.jsx";
import Layout from "./components/Layout.jsx";
import AuthLayout from "./components/AuthLayout.jsx";
import AdminRoute from "./auth/AdminRoute.jsx";
import PiesePage from "./pages/PiesePage.jsx";
import PiesaDetaliuPage from "./pages/PiesaDetaliuPage.jsx";
import GestiuneLayout from "./pages/gestiune/GestiuneLayout.jsx";
import PanouPage from "./pages/gestiune/PanouPage.jsx";
import PieseleMelePage from "./pages/gestiune/PieseleMelePage.jsx";
import FacturiPage from "./pages/gestiune/FacturiPage.jsx";
import ClientiPage from "./pages/gestiune/ClientiPage.jsx";
import FurnizoriPage from "./pages/gestiune/FurnizoriPage.jsx";
import JurnalPage from "./pages/gestiune/JurnalPage.jsx";
import DesprePage from "./pages/DesprePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <CartProvider>
      <Routes>
        {/* Gestiune: doar administratori, cu meniul ei propriu */}
        <Route element={<AdminRoute />}>
          <Route path="/gestiune" element={<GestiuneLayout />}>
            <Route index element={<PanouPage />} />
            <Route path="piese" element={<PieseleMelePage />} />
            <Route path="facturi" element={<FacturiPage />} />
            <Route path="clienti" element={<ClientiPage />} />
            <Route path="furnizori" element={<FurnizoriPage />} />
            <Route path="jurnal" element={<JurnalPage />} />
          </Route>
        </Route>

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

          {/* Adresele vechi duc în noua zonă de gestiune */}
          <Route path="/facturi" element={<Navigate to="/gestiune/facturi" replace />} />
          <Route path="/parteneri" element={<Navigate to="/gestiune/clienti" replace />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </CartProvider>
  );
}
