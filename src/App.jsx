import { useEffect, useMemo, useState } from 'react';
import { fetchSets, fetchSetCards } from './api/lorcast.js';
import { openPack } from './lib/packs.js';
import {
  loadCollection,
  addPackToCollection,
} from './store/collection.js';
import Market from './components/Market.jsx';
import Collection from './components/Collection.jsx';
import PackOpening from './components/PackOpening.jsx';

export default function App() {
  const [view, setView] = useState('market');
  const [sets, setSets] = useState([]);
  const [setsError, setSetsError] = useState(null);
  const [collection, setCollection] = useState(() => loadCollection());
  const [cardsBySet, setCardsBySet] = useState({}); // { [code]: { cards, byRarity } }
  const [loadingSet, setLoadingSet] = useState(null);
  const [opening, setOpening] = useState(null); // { setCode, setName, pack }

  useEffect(() => {
    fetchSets()
      .then(setSets)
      .catch((err) => setSetsError(err.message));
  }, []);

  async function ensureSetCards(code) {
    if (cardsBySet[code]) return cardsBySet[code];
    setLoadingSet(code);
    try {
      const data = await fetchSetCards(code);
      setCardsBySet((prev) => ({ ...prev, [code]: data }));
      return data;
    } finally {
      setLoadingSet(null);
    }
  }

  async function handleBuyPack(set) {
    try {
      const { byRarity } = await ensureSetCards(set.code);
      const pack = openPack(byRarity);
      setOpening({ setCode: set.code, setName: set.name, pack });
    } catch (err) {
      alert(`Impossibile scaricare le carte del set: ${err.message}`);
    }
  }

  function handlePackDone() {
    if (opening) {
      setCollection((prev) =>
        addPackToCollection(prev, opening.setCode, opening.pack)
      );
    }
    setOpening(null);
  }

  const totalOwned = useMemo(
    () =>
      Object.values(collection).reduce(
        (sum, s) => sum + Object.keys(s.cards).length,
        0
      ),
    [collection]
  );

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-hex" aria-hidden="true" />
          <h1>Inkwell</h1>
          <span className="brand-sub">simulatore di bustine Lorcana</span>
        </div>
        <nav className="nav">
          <button
            className={view === 'market' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setView('market')}
          >
            Market
          </button>
          <button
            className={view === 'collection' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setView('collection')}
          >
            Collezione
            {totalOwned > 0 && <span className="nav-count">{totalOwned}</span>}
          </button>
        </nav>
      </header>

      <main className="content">
        {view === 'market' && (
          <Market
            sets={sets}
            error={setsError}
            collection={collection}
            cardsBySet={cardsBySet}
            loadingSet={loadingSet}
            onBuyPack={handleBuyPack}
          />
        )}
        {view === 'collection' && (
          <Collection
            sets={sets}
            collection={collection}
            cardsBySet={cardsBySet}
            ensureSetCards={ensureSetCards}
            loadingSet={loadingSet}
          />
        )}
      </main>

      {opening && (
        <PackOpening
          setName={opening.setName}
          pack={opening.pack}
          onDone={handlePackDone}
        />
      )}

      <footer className="footer">
        Progetto amatoriale non affiliato a Disney o Ravensburger · dati e
        immagini da Lorcast · pull rate stimate dalla community
      </footer>
    </div>
  );
}
