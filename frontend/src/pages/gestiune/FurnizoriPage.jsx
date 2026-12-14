import { createFurnizor, deleteFurnizor, fetchFurnizori } from "../../api.js";
import ParteneriPagina from "./ParteneriPagina.jsx";

const CAMPURI = [
  { cheie: "nume", eticheta: "Denumire", placeholder: "Ex: AutoParts SRL", obligatoriu: true },
  { cheie: "telefon", eticheta: "Telefon", tip: "tel", placeholder: "Ex: 0740 123 456" },
  { cheie: "email", eticheta: "Email", tip: "email", placeholder: "Ex: contact@autoparts.ro" },
  { cheie: "adresa", eticheta: "Adresă", placeholder: "Ex: Str. Industriei nr. 5, București" },
];

export default function FurnizoriPage() {
  return (
    <ParteneriPagina
      titlu="Furnizori"
      singular="Furnizor"
      articol="furnizorul"
      campuri={CAMPURI}
      fetchLista={fetchFurnizori}
      creeaza={createFurnizor}
      sterge={deleteFurnizor}
    />
  );
}
