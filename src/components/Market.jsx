import { setStats } from '../store/collection.js';

export default function Market({
  sets,
  error,
  collection,
  cardsBySet,
  loadingSet,
  onBuyPack,
}) {
  if (error) {
    return (
      <div className="notice">
        Non riesco a raggiungere l'API di Lorcast ({error}). Controlla la
        connessione e ricarica la pagina.
      </div>
    );
  }
  if (!sets.length) {
    return <div className="notice">Carico i set…</div>;
  }

  return (
    <section>
      <p className="section-intro">
        Ogni bustina è gratuita e contiene 12 carte: 6 comuni, 3 non comuni, 2
        rare o superiori e 1 foil che può essere di qualsiasi rarità, Enchanted
        comprese.
      </p>
      <div className="market-grid">
        {sets.map((set) => {
          const total = cardsBySet[set.code]?.cards.length ?? null;
          const stats = setStats(collection, set.code, total ?? 0);
          const isLoading = loadingSet === set.code;
          return (
            <article key={set.id} className="pack-card">
              <div className="pack-visual" aria-hidden="true">
                <span className="pack-seal" />
                <span className="pack-code">{set.code}</span>
              </div>
              <h2 className="pack-name">{set.name}</h2>
              <p className="pack-meta">
                {set.releasedAt
                  ? new Date(set.releasedAt).getFullYear()
                  : '—'}
                {stats.packsOpened > 0 &&
                  ` · ${stats.packsOpened} bustine aperte`}
              </p>
              <button
                className="buy-btn"
                disabled={isLoading}
                onClick={() => onBuyPack(set)}
              >
                {isLoading ? 'Preparo la bustina…' : 'Apri una bustina'}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
