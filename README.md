# 👅 la Tongue

La Tongue è una web app per leggere le ultime notizie tecnologiche in tempo reale, usando l'API pubblica di Hacker News.

## Demo

[Apri la demo online](https://tongue-tech-news-demo.netlify.app/)

## Funzionalità

- feed di notizie tech con caricamento progressivo;
- ricerca per titolo e filtri per categoria;
- interfaccia localizzata in inglese, italiano, spagnolo e francese;
- formattazione delle date e gestione degli stati di caricamento;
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
