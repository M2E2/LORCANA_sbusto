// ---------------------------------------------------------------------------
// Generazione della bustina: estrazione pesata per rarità secondo la
// "ricetta" del booster Lorcana (6C / 3U / 2 Rare+ / 1 foil).
// ---------------------------------------------------------------------------

import { PACK_BLUEPRINT, RARE_PLUS_WEIGHTS, FOIL_WEIGHTS } from './rates.js';

function randomOf(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Estrae una rarità dai pesi indicati, considerando solo le rarità
 * effettivamente presenti nel set (rinormalizzando i pesi rimanenti).
 */
function rollRarity(weights, byRarity) {
  const available = Object.entries(weights).filter(
    ([rarity]) => byRarity[rarity]?.length
  );
  if (!available.length) return null;
  const total = available.reduce((sum, [, w]) => sum + w, 0);
  let roll = Math.random() * total;
  for (const [rarity, w] of available) {
    roll -= w;
    if (roll <= 0) return rarity;
  }
  return available[available.length - 1][0];
}

/** Estrae `count` carte casuali (con possibili doppioni, come nella realtà no —
 *  nei booster veri non ci sono doppioni nello stesso slot, quindi evitiamo
 *  ripetizioni della stessa carta all'interno della bustina quando possibile). */
function drawCards(pool, count, usedIds) {
  const picked = [];
  for (let i = 0; i < count; i++) {
    let card = randomOf(pool);
    // fino a 10 tentativi per evitare la stessa carta due volte nella bustina
    for (let tries = 0; tries < 10 && usedIds.has(card.id); tries++) {
      card = randomOf(pool);
    }
    usedIds.add(card.id);
    picked.push(card);
  }
  return picked;
}

/**
 * Genera una bustina dal pool di carte del set.
 * Ritorna una lista di 12 oggetti { card, foil } nell'ordine di apertura:
 * comuni, non comuni, i due slot Rare+, e per ultima la foil.
 */
export function openPack(byRarity) {
  const usedIds = new Set();
  const result = [];

  if (byRarity.common?.length) {
    for (const card of drawCards(byRarity.common, PACK_BLUEPRINT.commons, usedIds)) {
      result.push({ card, foil: false });
    }
  }
  if (byRarity.uncommon?.length) {
    for (const card of drawCards(byRarity.uncommon, PACK_BLUEPRINT.uncommons, usedIds)) {
      result.push({ card, foil: false });
    }
  }

  for (let i = 0; i < PACK_BLUEPRINT.rarePlusSlots; i++) {
    const rarity = rollRarity(RARE_PLUS_WEIGHTS, byRarity);
    if (!rarity) continue;
    const [card] = drawCards(byRarity[rarity], 1, usedIds);
    result.push({ card, foil: false });
  }

  for (let i = 0; i < PACK_BLUEPRINT.foilSlots; i++) {
    const rarity = rollRarity(FOIL_WEIGHTS, byRarity);
    if (!rarity) continue;
    const [card] = drawCards(byRarity[rarity], 1, usedIds);
    result.push({ card, foil: true });
  }

  return result;
}
