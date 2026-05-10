# RIDER TECH CREATOR - Istruzioni di Setup e Deployment

Questa è un'applicazione Next.js moderna creata con Firebase. Segui queste istruzioni per configurarla localmente e per pubblicarla online su Firebase App Hosting (Google Cloud).

## 1. Prerequisiti

Assicurati di avere installato i seguenti strumenti:

- **Node.js**: Versione 20.x. Questo progetto richiede specificamente Node.js versione 20. Puoi scaricarlo da [nodejs.org](https://nodejs.org/).
- **Git**: Necessario per la gestione del codice sorgente. Puoi scaricarlo da [git-scm.com](https://git-scm.com/).
- **Firebase CLI**: Lo strumento a riga di comando per gestire i progetti Firebase. Installalo globalmente con il seguente comando:
  ```bash
  npm install -g firebase-tools
  ```

Per verificare che tutto sia installato correttamente, apri un terminale ed esegui:
```bash
node -v
git --version
firebase --version
```
Dovresti vedere i numeri di versione di ciascuno strumento senza errori. Assicurati che la versione di Node.js inizi con "v20".

## 2. Setup per lo Sviluppo Locale

### 2.1. Inizializzazione del Progetto
Se non lo hai già fatto, crea la cartella del progetto e inizializza un repository Git.

```bash
# Crea la cartella del progetto e naviga al suo interno
mkdir rider-tech-creator
cd rider-tech-creator

# Inizializza un repository Git
git init
```
Assicurati che tutti i file del progetto, inclusi quelli in questa cartella `src`, siano presenti nella tua directory.

### 2.2. Installazione delle Dipendenze
Una volta che hai tutti i file del progetto, esegui il seguente comando nella cartella principale per installare tutte le librerie necessarie definite in `package.json`:

```bash
npm install
```
Questo processo potrebbe richiedere alcuni minuti.

### 2.3. Avvio del Server di Sviluppo
Dopo l'installazione, avvia l'applicazione in modalità di sviluppo:

```bash
npm run dev
```
L'applicazione sarà disponibile all'indirizzo `http://localhost:3000` (o una porta simile). Apri questo URL nel tuo browser per vedere l'app in funzione.

## 3. Deployment su Google Cloud (Firebase App Hosting)

Il metodo consigliato per pubblicare questa applicazione è utilizzare **Firebase App Hosting**, che si integra perfettamente con GitHub per un processo di Continuous Deployment (CI/CD).

### 3.1. Carica il Codice su GitHub
Se il tuo codice non è ancora su GitHub, segui questi passaggi:

1.  **Crea un repository su GitHub**: Vai su [github.com/new](https://github.com/new) e crea un nuovo repository (può essere pubblico o privato).
2.  **Collega il tuo progetto locale al repository GitHub**: Esegui i seguenti comandi nel terminale, sostituendo l'URL con quello del tuo repository.

    ```bash
    git remote add origin https://github.com/TUO_NOME_UTENTE/NOME_REPOSITORY.git
    git branch -M main
    git add .
    git commit -m "Initial commit"
    git push -u origin main
    ```

### 3.2. Configura Firebase
1.  **Accedi a Firebase CLI**:
    ```bash
    firebase login
    ```
    Segui le istruzioni nel browser per autenticarti.

2.  **Collega il Progetto Firebase**: Nella cartella del tuo progetto, esegui il comando:
    ```bash
    firebase init hosting:app
    ```
    *   Quando ti viene chiesto, seleziona un progetto Firebase esistente o creane uno nuovo.
    *   Questo comando leggerà il file `apphosting.yaml` e preparerà il deployment.

### 3.3. Crea il Backend di App Hosting e Connetti GitHub

1.  **Vai alla Console di Firebase**: Apri il tuo progetto nella [console di Firebase](https://console.firebase.google.com).
2.  **Vai a App Hosting**: Nel menu a sinistra, clicca su **Build > App Hosting**.
3.  **Crea un Backend**:
    *   Clicca su **"Create backend"**.
    *   Segui la procedura guidata per connettere il tuo repository GitHub.
    *   Autorizza Firebase ad accedere ai tuoi repository.
4.  **Configura il Deployment**:
    *   Seleziona il repository e la branch che vuoi pubblicare (solitamente `main`).
    *   La configurazione della build (root directory, etc.) dovrebbe essere rilevata automaticamente. In caso contrario, assicurati che la root directory sia vuota (o `/`).
    *   Clicca su **"Finish and deploy"**.

### 3.4. Deployment Automatico
Una volta completata la configurazione, Firebase App Hosting creerà un backend e avvierà il primo deployment. Successivamente, ogni volta che effettuerai un `git push` sulla branch `main` (o sulla branch configurata), Firebase avvierà automaticamente un nuovo processo di build e deployment.

Il tuo sito sarà disponibile all'URL fornito nella dashboard di App Hosting.
