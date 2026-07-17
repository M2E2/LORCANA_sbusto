# Inkwell — Simulatore di bustine Lorcana

App web per sbustare bustine virtuali di Disney Lorcana, con market gratuito per set e collezione persistente nel browser. Dati e immagini delle carte arrivano dall'API pubblica di [Lorcast](https://lorcast.com/docs/api) (nessuna API key richiesta).

Progetto amatoriale, non affiliato a Disney o Ravensburger.

## Avvio

```bash
npm install
npm run dev
```

Poi apri l'indirizzo indicato (di solito http://localhost:5173).

Per la build di produzione: `npm run build` (output in `dist/`, deployabile così com'è su Vercel/Netlify/GitHub Pages).

## Come funziona

- **Market**: elenca tutti i set scaricati da `GET /v0/sets`. Cliccando "Apri una bustina" l'app scarica (una sola volta, poi cache in `localStorage`) le carte del set da `GET /v0/sets/{code}/cards` e genera una bustina.
- **Bustina**: segue la ricetta reale del booster — 6 comuni, 3 non comuni, 2 slot "Rare o superiore", 1 foil di qualsiasi rarità (Enchanted comprese). Il reveal è carta per carta, con la foil per ultima.
- **Collezione**: raggruppata per set, con barra di completamento, filtro per rarità, contatore copie (✦ = copie foil) e carte mancanti in grigio.

## Calibrare le pull rate

Tutti i pesi sono in `src/lib/rates.js`:

- `RARE_PLUS_WEIGHTS` — probabilità dei due slot Rare+
- `FOIL_WEIGHTS` — probabilità dello slot foil (qui vive l'Enchanted)
- `PACK_BLUEPRINT` — composizione della bustina

I pesi vengono rinormalizzati automaticamente sulle rarità davvero presenti nel set, quindi i set recenti con Epic/Iconic funzionano senza configurazione extra. I valori di default sono stime della community (Ravensburger non pubblica probabilità ufficiali).

## Dati salvati

- Collezione: `localStorage` chiave `inkwell.collection.v1`
- Cache carte: chiavi `inkwell.cards.v1.*`

Per azzerare tutto: cancella i dati del sito dal browser (o da console: `localStorage.clear()`).

## Idee per evolvere

- Valuta virtuale guadagnata sbustando, per dare un senso "economico" al market
- Doppioni convertibili in crediti
- Statistiche di fortuna (Enchanted pullate, media per bustina)
- Migrazione della cache carte a IndexedDB se i set diventano tanti
