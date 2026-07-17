// ---------------------------------------------------------------------------
// Configurazione bustina e pull rate.
// I numeri sono stime della community (Ravensburger non pubblica probabilità
// ufficiali): modificali liberamente per calibrare la fortuna.
// ---------------------------------------------------------------------------

// Struttura fissa del booster Lorcana: 12 carte.
export const PACK_BLUEPRINT = {
  commons: 6, // 6 comuni
  uncommons: 3, // 3 non comuni
  rarePlusSlots: 2, // 2 slot "Rare o superiore"
  foilSlots: 1, // 1 foil di qualsiasi rarità (Enchanted incluse)
};

// Ordine e metadati delle rarità (chiavi normalizzate).
export const RARITY_ORDER = [
  'common',
  'uncommon',
  'rare',
  'super_rare',
  'epic',
  'legendary',
  'iconic',
  'enchanted',
];

export const RARITY_LABELS = {
  common: 'Comune',
  uncommon: 'Non comune',
  rare: 'Rara',
  super_rare: 'Super rara',
  epic: 'Epica',
  legendary: 'Leggendaria',
  iconic: 'Iconica',
  enchanted: 'Enchanted',
};

// Pesi per i 2 slot "Rare+". Vengono rinormalizzati sulle rarità
// effettivamente presenti nel set (es. "epic" esiste solo nei set recenti).
export const RARE_PLUS_WEIGHTS = {
  rare: 0.70,
  super_rare: 0.22,
  epic: 0.02,
  legendary: 0.06,
};

// Pesi per lo slot foil. Anche questi vengono rinormalizzati sulle rarità
// disponibili nel set. Enchanted ~1 su 72-100 buste secondo le stime.
export const FOIL_WEIGHTS = {
  common: 0.50,
  uncommon: 0.25,
  rare: 0.145,
  super_rare: 0.06,
  epic: 0.008,
  legendary: 0.024,
  iconic: 0.001,
  enchanted: 0.012,
};
