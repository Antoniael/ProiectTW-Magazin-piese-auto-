import { createClient, deleteClient, fetchClienti } from "../../api.js";
import ParteneriPagina from "./ParteneriPagina.jsx";

const CAMPURI = [
  { cheie: "nume", eticheta: "Nume", placeholder: "Ex: Ionescu Maria", obligatoriu: true },
  { cheie: "telefon", eticheta: "Telefon", tip: "tel", placeholder: "Ex: 0722 000 111" },
  { cheie: "email", eticheta: "Email", tip: "email", placeholder: "Ex: maria@exemplu.ro" },
];

export default function ClientiPage() {
  return (
    <ParteneriPagina
      titlu="Clienți"
      singular="Client"
      articol="clientul"
      campuri={CAMPURI}
      fetchLista={fetchClienti}
      creeaza={createClient}
      sterge={deleteClient}
    />
  );
}
