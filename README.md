# 👅 la Tongue

La Tongue è una web app per leggere le ultime notizie tecnologiche in tempo reale, usando l'API pubblica di Hacker News.

## Demo

[Apri la demo online](https://tongue-tech-news-demo.netlify.app/)

## Funzionalità

- feed di notizie tech con caricamento progressivo;
- ricerca per titolo e filtri per categoria;
- ricerca filtrata con massimo 5 batch di rete per clic, così ogni caricamento resta prevedibile;
- interfaccia localizzata in inglese, italiano, spagnolo e francese;
- formattazione delle date e gestione degli stati di caricamento;
- massimo 5 batch di rete per clic quando si cercano categorie rare;
- test automatici per API e modello dati.

## Tecnologie

- JavaScript ES modules
- Vite
- Axios
- Vitest e jsdom
- date-fns

## Avvio locale

È necessario avere Node.js installato.

```text
cd tongue-app
npm install
npm run dev
```

Per creare la build di produzione:

```text
cd tongue-app
npm run build
```

Per eseguire i test:

```text
cd tongue-app
npm test
```

La configurazione di Vite produce la build nella cartella `tongue-app/dist`.

## Checklist rapida Netlify

- **Base directory**: `tongue-app`
- **Build command**: `npm run build`
- **Publish directory**: `dist` (relativa alla base directory)
- usare il `netlify.toml` versionato alla radice, non `.netlify/netlify.toml`;
- verificare nei log che installazione dipendenze e build terminino senza errori;
- aprire la URL pubblica e controllare `index.html`, asset Vite e chiamate a Hacker News;
- aggiungere un redirect `/*` verso `/index.html` solo se vengono introdotte route client-side.

La URL demo da riportare anche nel PDF della consegna è:
<https://tongue-tech-news-demo.netlify.app/>

Nel repository non è presente un PDF della consegna da modificare direttamente; il
link è mantenuto qui e nel README dell’app, pronto per essere copiato nel PDF finale.
