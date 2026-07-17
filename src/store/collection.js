// ---------------------------------------------------------------------------
// Collezione persistita in localStorage.
// Struttura: { [setCode]: { packsOpened: n, cards: { [cardId]: { normal, foil } } } }
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'inkwell.collection.v1';

export function loadCollection() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveCollection(collection) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collection));
  } catch {
    // quota piena: la collezione resta solo in memoria
  }
}

/** Aggiunge le carte di una bustina alla collezione (immutabile). */
export function addPackToCollection(collection, setCode, pack) {
  const setEntry = collection[setCode] ?? { packsOpened: 0, cards: {} };
  const cards = { ...setEntry.cards };
  for (const { card, foil } of pack) {
    const entry = cards[card.id] ?? { normal: 0, foil: 0 };
    cards[card.id] = {
      normal: entry.normal + (foil ? 0 : 1),
      foil: entry.foil + (foil ? 1 : 0),
    };
  }
  const next = {
    ...collection,
    [setCode]: { packsOpened: setEntry.packsOpened + 1, cards },
  };
  saveCollection(next);
  return next;
}

/** Statistiche di completamento di un set. */
export function setStats(collection, setCode, totalCards) {
  const entry = collection[setCode];
  const owned = entry ? Object.keys(entry.cards).length : 0;
  return {
    owned,
    total: totalCards,
    packsOpened: entry?.packsOpened ?? 0,
    percent: totalCards ? Math.round((owned / totalCards) * 100) : 0,
  };
}
