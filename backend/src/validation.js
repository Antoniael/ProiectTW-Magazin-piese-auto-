// Validare pe server: datele de la client nu sunt niciodată de încredere.
// Valorile fixe din TIPURI trebuie să fie identice cu cele din frontend/src/constants.js.
export const TIPURI = ["motor", "franare", "suspensie", "caroserie"];
const TITLU_MAX = 100;

// partial = true pentru PATCH (se verifică doar câmpurile trimise)
export function valideazaPiesa(body, { partial = false } = {}) {
  const erori = [];
  const date = {};

  if (!partial || body.titlu !== undefined) {
    if (typeof body.titlu !== "string" || body.titlu.trim() === "") {
      erori.push("titlu este obligatoriu");
    } else if (body.titlu.trim().length > TITLU_MAX) {
      erori.push(`titlu are maximum ${TITLU_MAX} de caractere`);
    } else {
      date.titlu = body.titlu.trim();
    }
  }

  if (!partial || body.tip !== undefined) {
    const p = body.tip ?? "motor";
    if (!TIPURI.includes(p)) {
      erori.push(`tip trebuie să fie una din: ${TIPURI.join(", ")}`);
    } else {
      date.tip = p;
    }
  }

  if (body.inStoc !== undefined) {
    if (typeof body.inStoc !== "boolean") {
      erori.push("inStoc trebuie să fie true sau false");
    } else {
      date.inStoc = body.inStoc;
    }
  } else if (!partial) {
    date.inStoc = true;
  }

  if (body.pret !== undefined) {
    if (body.pret === null || body.pret === "") {
      date.pret = null;
    } else {
      const pretNum = Number(body.pret);
      if (Number.isNaN(pretNum) || pretNum <= 0) {
        erori.push("pret trebuie să fie un număr pozitiv");
      } else {
        date.pret = pretNum;
      }
    }
  } else if (!partial) {
    date.pret = null;
  }

  if (body.stocCantitate !== undefined) {
    if (body.stocCantitate === null || body.stocCantitate === "") {
      // ignoră dacă e gol
    } else {
      const s = Number(body.stocCantitate);
      if (!Number.isInteger(s) || s < 0) {
        erori.push("stocCantitate trebuie să fie un număr întreg >= 0");
      } else {
        date.stocCantitate = s;
      }
    }
  }

  // null sau lipsă înseamnă fără categorie
  if (!partial || body.categorie_id !== undefined) {
    const c = body.categorie_id ?? null;
    if (c !== null && (!Number.isInteger(c) || c <= 0)) {
      erori.push("categorie_id trebuie să fie un id valid sau null");
    } else {
      date.categorie_id = c;
    }
  }

  // furnizor_id opțional (null sau id pozitiv)
  if (!partial || body.furnizor_id !== undefined) {
    const f = body.furnizor_id ?? null;
    if (f !== null && (!Number.isInteger(f) || f <= 0)) {
      erori.push("furnizor_id trebuie să fie un id valid sau null");
    } else {
      date.furnizor_id = f;
    }
  }

  if (body.descriere !== undefined) {
    if (body.descriere === null || body.descriere === "") {
      date.descriere = null;
    } else if (typeof body.descriere !== "string" || body.descriere.trim().length > 200) {
      erori.push("descriere are maximum 200 de caractere");
    } else {
      date.descriere = body.descriere.trim();
    }
  }

  if (!partial || body.marca !== undefined) {
    if (body.marca === null || body.marca === undefined || body.marca === "") {
      date.marca = null;
    } else if (typeof body.marca !== "string" || body.marca.trim().length > 50) {
      erori.push("marca are maximum 50 de caractere");
    } else {
      date.marca = body.marca.trim().toLowerCase();
    }
  }

  if (!partial || body.model !== undefined) {
    if (body.model === null || body.model === undefined || body.model === "") {
      date.model = null;
    } else if (typeof body.model !== "string" || body.model.trim().length > 60) {
      erori.push("model are maximum 60 de caractere");
    } else {
      date.model = body.model.trim();
    }
  }

  return { erori, date };
}

// Id-urile din adresă vin ca text; se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
