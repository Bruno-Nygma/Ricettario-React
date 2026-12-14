# Ricettario

Ricettario è un’app per chi cucina a casa. Permette di sfogliare le ricette, aggiungere le proprie e scegliere quelle da cucinare durante la settimana.

Ogni ricetta ha un nome, i minuti di preparazione, il numero di persone, la difficoltà, la categoria e l’indicazione se è vegetariana. In tutte le pagine l’intestazione mostra quante ricette ci sono nella settimana e quanti minuti richiedono in totale. Un calendario aiuta a distribuirle nei vari giorni.

## Come avviare il progetto

Serve una versione recente di Node.js (22.12 o successiva).

```bash
npm i
npm run dev
```

`npm run dev` avvia insieme l’app e json-server. Apri l’indirizzo mostrato nel terminale alla riga `REACT`.

## Requisiti

- [x] Le ricette si creano, si vedono, si modificano e si eliminano, sempre sul server
- [x] Almeno tre pagine: la lista, l’aggiunta, il dettaglio con la modifica; un’intestazione su tutte; una pagina per un indirizzo che non esiste e per una ricetta che non esiste
- [x] Un solo form per aggiungere e modificare, con un messaggio sotto ogni campo sbagliato: almeno il titolo vuoto, e minuti o persone che non sono numeri maggiori di zero
- [x] Mentre i dati arrivano o partono si vede, e un bottone non si può premere due volte
- [x] La settimana: si aggiungono e si tolgono ricette, senza doppioni, con il totale nell’intestazione
- [x] Niente `any`, e `npm run build` senza errori
- [x] Una ricerca per titolo che finisce nell’indirizzo: copiando il link si riapre la stessa lista
- [x] Caricamento, errore e lista in un solo stato; con json-server spento, un messaggio e «Riprova»
- [x] Se un salvataggio o un’eliminazione non va a buon fine, un messaggio lo dice e la lista resta com’era
- [x] La categoria si sceglie nel form da una tendina, e il suo nome si vede nella lista e nel dettaglio
- [x] La settimana resta giusta: modificando i minuti di una ricetta cambia il totale; eliminandola, esce dalla settimana e dai totali
- [x] Un filtro per categoria, anche questo nell’indirizzo
- [x] Tema chiaro e scuro
