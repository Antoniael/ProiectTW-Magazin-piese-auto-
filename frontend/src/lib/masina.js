import { useSyncExternalStore } from "react";
import { CHEIE_MASINA, citesteJson, scrieJson } from "./storage.js";
import { formatVehicul } from "../constants.js";

// Mașina aleasă de cumpărător ({ marca, model }), ținută minte în browser
// și împărțită între antet și catalog.
const EVENIMENT = "vycprod-masina";

function citeste() {
  const m = citesteJson(CHEIE_MASINA, null);
  return m && typeof m.marca === "string" && m.marca ? m : null;
}

let instantaneu = citeste();
let cheieInstantaneu = JSON.stringify(instantaneu);

function abonare(callback) {
  function actualizeaza() {
    const nou = citeste();
    const cheie = JSON.stringify(nou);
    if (cheie !== cheieInstantaneu) {
      instantaneu = nou;
      cheieInstantaneu = cheie;
    }
    callback();
  }
  window.addEventListener(EVENIMENT, actualizeaza);
  window.addEventListener("storage", actualizeaza);
  return () => {
    window.removeEventListener(EVENIMENT, actualizeaza);
    window.removeEventListener("storage", actualizeaza);
  };
}

export function seteazaMasina(masina) {
  scrieJson(CHEIE_MASINA, masina && masina.marca ? { marca: masina.marca, model: masina.model || "" } : null);
  window.dispatchEvent(new Event(EVENIMENT));
}

export function useMasina() {
  const masina = useSyncExternalStore(abonare, () => instantaneu);
  return {
    masina,
    eticheta: masina ? formatVehicul(masina.marca, masina.model) : null,
    seteazaMasina,
  };
}
