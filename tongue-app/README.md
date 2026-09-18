<a name="readme-top"></a>

<!-- PROJECT LOGO -->
<br />
<div align="center">
  <h1 align="center">👅 Tongue - Tech News App</h1>

  <p align="center">
      Un'applicazione web moderna per leggere le ultime notizie tech in tempo reale.
    <br />
    <br />
      <a href="https://tongue-tech-news-demo.netlify.app/"><strong>🌍 Prova la Demo Online »</strong></a>
    <br />
    <br />
  </p>
</div>

## Panoramica

Tongue è una web app che mostra un feed in tempo reale delle ultime notizie tecnologiche, consumando le API pubbliche di **Hacker News**.
Il progetto è pensato per essere leggero, ordinato e facilmente estendibile, con una struttura chiara tra logica dati, UI e chiamate HTTP.

### Cosa fa

- recupera le ultime news da Hacker News
- mostra le card con autore, data, dominio e categoria
- supporta ricerca, filtri per categoria e caricamento progressivo
- include loader e skeleton per evitare schermate vuote
- gestisce localizzazione e formattazione delle date

### Tecnologie

- **JavaScript ES6+**
- **Vite** per bundling e server di sviluppo
- **Axios** per le chiamate HTTP
- **Vitest** per i test automatici
- **date-fns** per la formattazione delle date

---

## Architettura

Il progetto usa consapevolmente una combinazione di **Model-View-Controller (MVC)** e **Repository Pattern**.
Questa scelta mantiene separate le responsabilità e rende il codice più semplice da testare e manutenere.

1. **HackerNewsAPI**: gestisce la comunicazione HTTP con Hacker News
2. **NewsModel**: conserva lo stato dell’app e la paginazione
3. **NewsView**: si occupa solo del rendering e degli eventi DOM
4. **NewsController**: orchestra il flusso tra API, model e view

---

## Screenshot

Se vuoi arricchire il README, inserisci qui uno o più screenshot dell’interfaccia finale nella cartella `img/`.

> Suggerimento: aggiungi immagini come `img/home.png` e `img/detail.png` e poi linkale qui con Markdown.

---

## Demo online

**Link da mostrare in modo ben visibile:**

[https://tongue-tech-news-demo.netlify.app/](https://tongue-tech-news-demo.netlify.app/)

> Se questo non è ancora il link finale, sostituiscilo con l’URL reale del deploy prima della consegna.

---

## Iniziare

Per ottenere una copia locale e farla funzionare, segui questi semplici passaggi.

### Prerequisiti

Assicurati di avere [Node.js](https://nodejs.org/) installato sulla tua macchina.

### Installazione

1. Clona il repository
   ```sh
   git clone https://github.com/YOUR-USERNAME/tongue-app.git
   ```
2. Entra nella directory del progetto
   ```sh
   cd tongue-app
   ```
3. Installa le dipendenze NPM
   ```sh
   npm install
   ```
4. Avvia il server di sviluppo
   ```sh
   npm run dev
   ```

---

## Testing

Il progetto include test automatici scritti con **Vitest** per verificare la logica di business e l'integrazione API mockata.

Per eseguire i test:
```sh
npm run test
```

---

## Deployment

L’applicazione è pronta per essere distribuita su servizi come **Netlify**, **Vercel** o **Firebase Hosting**.

Impostazioni consigliate per il deploy:

- **Build command**: `npm run build`
- **Publish directory**: `dist`

Se il progetto viene pubblicato su GitHub Pages o un hosting diverso, aggiorna il link demo sopra con quello definitivo.

<p align="right">(<a href="#readme-top">torna su</a>)</p>
