# Secret Santa

Sito statico per organizzare un Secret Santa, pubblicabile gratuitamente con
GitHub Pages.

## Struttura dei file

- `index.html`: struttura e contenuto della pagina.
- `styles.css`: stili grafici e layout responsive.
- `script.js`: logica dell'applicazione e gestione dell'estrazione.

## Pubblicazione su GitHub Pages

1. Crea un repository GitHub, ad esempio `secret-santa`.
2. Carica i tre file nella cartella principale del repository.
3. Apri **Settings → Pages**.
4. In **Build and deployment**, scegli **Deploy from a branch**.
5. Seleziona il branch `main` e la cartella `/ (root)`, poi salva.
6. Attendi la pubblicazione: GitHub mostrerà l'indirizzo del sito nella
   sezione Pages.

## Utilizzo

1. Apri il sito e inserisci il nome del gruppo e i partecipanti, uno per riga.
2. Aggiungi le esclusioni direzionali oppure reciproche.
3. Premi **Genera estrazione e link personali**.
4. Copia e invia privatamente a ogni persona il link corrispondente al suo nome.
5. Conserva anche il file TXT con tutti i link.

## Limiti della versione senza backend

- Non esiste un database condiviso: il salvataggio avviene nel `localStorage`
  del browser dell'organizzatore.
- Le assegnazioni vengono incorporate nei singoli link. Non è possibile
  revocare o cambiare un link già inviato senza rifare l'estrazione.
- Chiunque riceva o veda un link personale può leggere quell'assegnazione.
  I link vanno quindi inviati privatamente.
- Il sito non invia email o messaggi automaticamente.
- Il budget e la data sono informazioni organizzative e non vengono mostrati
  nella pagina di assegnazione.

Nessun dato viene trasmesso a un server applicativo: GitHub Pages serve
soltanto i file statici.
