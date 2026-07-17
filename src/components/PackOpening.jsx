import { useState } from 'react';
import { RARITY_LABELS } from '../lib/rates.js';

const HIGH_RARITIES = new Set(['legendary', 'iconic', 'enchanted']);

export default function PackOpening({ setName, pack, onDone }) {
  const [revealed, setRevealed] = useState(0);
  const allRevealed = revealed >= pack.length;
  const current = allRevealed ? null : pack[revealed];

  function next() {
    if (!allRevealed) setRevealed((r) => r + 1);
  }

  return (
    <div className="opening-overlay" role="dialog" aria-label="Apertura bustina">
      <div className="opening-header">
        <span className="opening-set">{setName}</span>
        <span className="opening-progress">
          {Math.min(revealed, pack.length)} / {pack.length}
        </span>
      </div>

      {!allRevealed && current && (
        <button className="reveal-stage" onClick={next}>
          <div
            key={revealed}
            className={[
              'reveal-card',
              current.foil ? 'is-foil' : '',
              HIGH_RARITIES.has(current.card.rarity) ? 'is-chase' : '',
            ].join(' ')}
          >
            <img
              src={current.card.image}
              alt={`${current.card.name}${
                current.card.version ? ` — ${current.card.version}` : ''
              }`}
            />
            {current.foil && <span className="foil-sheen" aria-hidden="true" />}
          </div>
          <div className="reveal-caption">
            <strong>{current.card.name}</strong>
            {current.card.version && <em> · {current.card.version}</em>}
            <span className={`rarity-tag rarity-${current.card.rarity}`}>
              {RARITY_LABELS[current.card.rarity] ?? current.card.rarity}
              {current.foil && ' · foil'}
            </span>
          </div>
          <span className="reveal-hint">
            {revealed === pack.length - 1
              ? 'Ultima carta: la foil'
              : 'Clicca per la prossima carta'}
          </span>
        </button>
      )}

      {allRevealed && (
        <div className="pack-summary">
          <h2>Bustina completata</h2>
          <div className="summary-grid">
            {pack.map(({ card, foil }, i) => (
              <figure
                key={`${card.id}-${i}`}
                className={foil ? 'summary-card is-foil' : 'summary-card'}
              >
                <img src={card.imageSmall ?? card.image} alt={card.name} />
                {foil && <span className="foil-sheen" aria-hidden="true" />}
              </figure>
            ))}
          </div>
          <button className="buy-btn" onClick={onDone}>
            Aggiungi alla collezione
          </button>
        </div>
      )}
    </div>
  );
}
