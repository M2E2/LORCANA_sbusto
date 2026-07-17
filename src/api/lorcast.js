// ---------------------------------------------------------------------------
// Client per l'API pubblica di Lorcast (https://lorcast.com/docs/api).
// Nessuna API key richiesta. Le carte vengono ridotte ai soli campi utili
// e messe in cache in localStorage per non riscaricarle a ogni visita.
// ---------------------------------------------------------------------------

const API_BASE = 'https://api.lorcast.com/v0';
const CACHE_PREFIX = 'inkwell.cards.';
const CACHE_VERSION = 'v1';

/** Normalizza la rarità in una chiave stabile ("Super_rare" -> "super_rare"). */
export function normalizeRarity(raw) {
  if (!raw) return 'common';
  return String(raw).trim().toLowerCase().replace(/[\s-]+/g, '_');
}

/** Lista dei set, dal più recente al più vecchio. */
export async function fetchSets() {
  const res = await fetch(`${API_BASE}/sets`);
  if (!res.ok) throw new Error(`Lorcast /sets: ${res.status}`);
  const data = await res.json();
  const sets = (data.results ?? []).map((s) => ({
    id: s.id,
    code: s.code,
    name: s.name,
    releasedAt: s.released_at,
  }));
  sets.sort((a, b) => new Date(b.releasedAt) - new Date(a.releasedAt));
  return sets;
}

/** Riduce una carta Lorcast ai campi che servono all'app. */
function slimCard(c) {
  return {
    id: c.id,
    name: c.name,
    version: c.version ?? null,
    rarity: normalizeRarity(c.rarity),
    ink: c.ink ?? null,
    cost: c.cost ?? null,
    collectorNumber: c.collector_number ?? null,
    image: c.image_uris?.digital?.normal ?? c.image_uris?.normal ?? null,
    imageSmall: c.image_uris?.digital?.small ?? c.image_uris?.small ?? null,
  };
}

/**
 * Tutte le carte di un set (con cache). Ritorna { cards, byRarity } dove
 * byRarity raggruppa le carte per chiave di rarità normalizzata.
 */
export async function fetchSetCards(setCode) {
  const cacheKey = `${CACHE_PREFIX}${CACHE_VERSION}.${setCode}`;
  let cards = null;

  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) cards = JSON.parse(cached);
  } catch {
    // cache corrotta o non disponibile: si riscarica
  }

  if (!cards) {
    const res = await fetch(`${API_BASE}/sets/${setCode}/cards`);
    if (!res.ok) throw new Error(`Lorcast /sets/${setCode}/cards: ${res.status}`);
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.results ?? [];
    cards = list.map(slimCard).filter((c) => c.image);
    try {
      localStorage.setItem(cacheKey, JSON.stringify(cards));
    } catch {
      // quota localStorage piena: si continua senza cache
    }
  }

  const byRarity = {};
  for (const card of cards) {
    (byRarity[card.rarity] ??= []).push(card);
  }
  return { cards, byRarity };
}
