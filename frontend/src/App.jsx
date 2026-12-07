import { Routes, Route } from "react-router-dom";
import CartProvider from "./context/CartProvider.jsx";
import Layout from "./components/Layout.jsx";
import PiesePage from "./pages/PiesePage.jsx";
import PiesaDetaliuPage from "./pages/PiesaDetaliuPage.jsx";
import FacturiPage from "./pages/FacturiPage.jsx";
import ParteneriPage from "./pages/ParteneriPage.jsx";
import DesprePage from "./pages/DesprePage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <CartProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<PiesePage />} />
          <Route path="/piese/:id" element={<PiesaDetaliuPage />} />
          <Route path="/facturi" element={<FacturiPage />} />
          <Route path="/parteneri" element={<ParteneriPage />} />
          <Route path="/despre" element={<DesprePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </CartProvider>
  );
}
