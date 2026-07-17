import { useEffect, useMemo, useState } from 'react';
import { RARITY_ORDER, RARITY_LABELS } from '../lib/rates.js';
import { setStats } from '../store/collection.js';

export default function Collection({
  sets,
  collection,
  cardsBySet,
  ensureSetCards,
  loadingSet,
}) {
  const [activeCode, setActiveCode] = useState(null);
  const [rarityFilter, setRarityFilter] = useState('all');
  const [showMissing, setShowMissing] = useState(true);

  // Il primo set con bustine aperte, altrimenti il più recente.
  useEffect(() => {
    if (activeCode || !sets.length) return;
    const openedCodes = Object.keys(collection);
    const first =
      sets.find((s) => openedCodes.includes(s.code)) ?? sets[0];
    setActiveCode(first.code);
  }, [sets, collection, activeCode]);

  useEffect(() => {
    if (activeCode) ensureSetCards(activeCode).catch(() => {});
  }, [activeCode]); // eslint-disable-line react-hooks/exhaustive-deps

  const setData = activeCode ? cardsBySet[activeCode] : null;
  const owned = collection[activeCode]?.cards ?? {};

  const visibleCards = useMemo(() => {
    if (!setData) return [];
    let cards = setData.cards;
    if (rarityFilter !== 'all') {
      cards = cards.filter((c) => c.rarity === rarityFilter);
    }
    if (!showMissing) {
      cards = cards.filter((c) => owned[c.id]);
    }
    return cards;
  }, [setData, rarityFilter, showMissing, owned]);

  const availableRarities = useMemo(() => {
    if (!setData) return [];
    return RARITY_ORDER.filter((r) => setData.byRarity[r]?.length);
  }, [setData]);

  const stats = setStats(collection, activeCode, setData?.cards.length ?? 0);

  return (
    <section>
      <div className="set-tabs" role="tablist">
        {sets.map((set) => {
          const has = collection[set.code];
          return (
            <button
              key={set.id}
              role="tab"
              aria-selected={set.code === activeCode}
              className={
                set.code === activeCode ? 'set-tab active' : 'set-tab'
              }
              onClick={() => {
                setActiveCode(set.code);
                setRarityFilter('all');
              }}
            >
              {set.name}
              {has && <span className="set-tab-dot" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {loadingSet === activeCode && !setData && (
        <div className="notice">Carico le carte del set…</div>
      )}

      {setData && (
        <>
          <div className="collection-toolbar">
            <div className="completion">
              <div className="completion-bar">
                <span style={{ width: `${stats.percent}%` }} />
              </div>
              <span className="completion-label">
                {stats.owned} / {stats.total} carte · {stats.percent}% ·{' '}
                {stats.packsOpened} bustine aperte
              </span>
            </div>
            <div className="filters">
              <select
                value={rarityFilter}
                onChange={(e) => setRarityFilter(e.target.value)}
                aria-label="Filtra per rarità"
              >
                <option value="all">Tutte le rarità</option>
                {availableRarities.map((r) => (
                  <option key={r} value={r}>
                    {RARITY_LABELS[r] ?? r}
                  </option>
                ))}
              </select>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={showMissing}
                  onChange={(e) => setShowMissing(e.target.checked)}
                />
                Mostra mancanti
              </label>
            </div>
          </div>

          <div className="collection-grid">
            {visibleCards.map((card) => {
              const entry = owned[card.id];
              const count = entry ? entry.normal + entry.foil : 0;
              return (
                <figure
                  key={card.id}
                  className={entry ? 'coll-card' : 'coll-card missing'}
                  title={`${card.name}${
                    card.version ? ` — ${card.version}` : ''
                  }`}
                >
                  <img
                    src={card.imageSmall ?? card.image}
                    alt={card.name}
                    loading="lazy"
                  />
                  {entry && (
                    <figcaption className="coll-count">
                      ×{count}
                      {entry.foil > 0 && (
                        <span className="coll-foil">✦{entry.foil}</span>
                      )}
                    </figcaption>
                  )}
                </figure>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
