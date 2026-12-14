// Valorile fixe și etichetele lor, într-un singur loc.
export const TIPURI = [
  { value: "motor", label: "Motor" },
  { value: "franare", label: "Frânare" },
  { value: "suspensie", label: "Suspensie" },
  { value: "caroserie", label: "Caroserie" },
];

// Categoriile magazinului (id-urile din tabelul `categorii`)
export const CATEGORII = [
  { id: 1, label: "Sistem frânare" },
  { id: 2, label: "Filtre" },
  { id: 3, label: "Suspensie" },
  { id: 4, label: "Motor" },
  { id: 5, label: "Iluminare" },
  { id: 6, label: "Baterii" },
];

export const ETICHETA_CATEGORIE = Object.fromEntries(CATEGORII.map((c) => [c.id, c.label]));

// Sub această cantitate stocul este considerat redus
export const PRAG_STOC_REDUS = 5;

export const ETICHETE_TIP = Object.fromEntries(
  TIPURI.map((p) => [p.value, p.label])
);

export const ICONS_TIP = {
  franare: "🛑",
  motor: "⚙️",
  suspensie: "🛞",
  caroserie: "🚗",
};

const PRETURI_BAZA = {
  motor: 185,
  franare: 240,
  suspensie: 310,
  caroserie: 420,
};

export const MODELE_PE_MARCA = {
  dacia: ["Logan", "Duster", "Sandero", "Jogger"],
  renault: ["Megane", "Clio", "Captur", "Kadjar"],
  vw: ["Golf", "Passat", "Tiguan", "Polo"],
  ford: ["Focus", "Fiesta", "Mondeo", "Kuga"],
  bmw: ["Seria 3", "Seria 5", "X3", "X5"],
};

export const ETICHETE_MARCA = {
  dacia: "Dacia",
  renault: "Renault",
  vw: "Volkswagen",
  ford: "Ford",
  bmw: "BMW",
};

export function formatVehicul(marca, model) {
  if (!marca) return null;
  const numeMarca = ETICHETE_MARCA[marca.toLowerCase()] || marca.toUpperCase();
  return model ? `${numeMarca} ${model}` : numeMarca;
}

export function getPretPiesa(piesa) {
  if (piesa?.pret !== undefined && piesa?.pret !== null && Number(piesa.pret) > 0) {
    return Number(piesa.pret);
  }
  const baza = PRETURI_BAZA[piesa?.tip] ?? 150;
  const idNum = Number(piesa?.id) || 0;
  return baza + ((idNum * 25) % 100);
}
