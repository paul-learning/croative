# Kroatisch lernen

Spielerischer Kroatisch- und Spanischkurs auf Deutsch. Der Server braucht nur Docker, keine weiteren Pakete.

## Einrichten (einmal per SSH)

Der Server braucht Docker und Git, die Domain muss schon auf ihn zeigen.

```sh
git clone https://github.com/paul-learning/croative.git
cd croative
```

Dann passend zum Server einen der drei Aufrufe. NAME ist dein Anmeldename, am Ende zeigt das Skript dein Passwort.

**Caddy läuft in Docker**, in einem gemeinsamen Netz (hier `proxy`). Es wird kein Port geöffnet:

```sh
./setup.sh NAME --netz proxy
```

```
croative.example.de {
    reverse_proxy croative:8080
}
```

**Ein Webserver läuft direkt auf dem Server.** Die App hört dann nur auf `127.0.0.1:8090` (anderer Port: `PORT=8095 ./setup.sh NAME`):

```sh
./setup.sh NAME
```

Bei Nginx gehören `X-Forwarded-For $remote_addr` und `X-Forwarded-Proto $scheme` in die Weiterleitung, Caddy setzt beides selbst.

**Es läuft noch kein Webserver.** Das Skript startet Caddy mit und holt das HTTPS-Zertifikat:

```sh
./setup.sh NAME croative.example.de
```

Am Handy im Browser öffnen, anmelden, dann im Menü „Zum Startbildschirm hinzufügen“.

## Passwort und Gastzugänge

Dein Passwort änderst du in der App unter Einstellungen, „Konto und Lernstand“. Dieses Gerät bleibt angemeldet, alle anderen werden abgemeldet.

Im Bereich „Verwaltung“ der Einstellungen, den nur das erste Konto sieht, legst du unter „Gastzugänge“ Konten mit Name und Passwort an, setzt ein neues Passwort oder entfernst sie samt Lernstand. Gäste haben einen eigenen Lernstand und eigene Kinder und sehen deine nicht. Passwörter ändern, Gäste verwalten und Updates einspielen darf nur das erste Konto, das prüft der Server.

Passwort vergessen? Dann per SSH im Ordner `croative` ein neues erzeugen, der Lernstand bleibt:

```sh
docker compose exec croative node server/server.js user NAME
```

Einen unbekannten Namen legt der Befehl als neuen Gast an.

## Lerninhalte auswählen

Du legst für jeden Erwachsenen einen Gastzugang an. Beim ersten Anmelden führt die App in drei kurzen Schritten durch die Einrichtung:

1. Was möchtest du lernen (Kroatisch, Spanisch oder beides), mit oder ohne Lesen? Oder nichts, wenn in dem Konto nur Kinder lernen.
2. Wie viele Kinder lernen mit? Für jedes Kind ein Name (ein Spitzname reicht), Spiele mit oder ohne Lesen und die Fächer.
3. Ein Hinweis: Die Inhalte sind mit KI erstellt und nicht fachlich oder pädagogisch geprüft. Die App unterstützt nur, und Kinder sollten begleitet werden.

Schritt 1 und 2 lassen sich einzeln überspringen. Wer beide überspringt, lernt erst einmal Kroatisch und sieht auf der Startseite den Knopf „Jetzt einrichten“. Ändern lässt sich alles jederzeit unter Einstellungen, „Lerninhalte“, auch für dein eigenes Konto. Dort steht auch der Hinweis.

Erwachsene, die ohne Lesen lernen, spielen die Spiele der jüngeren Kinder nur mit Bildern und Ton. Oben steht dann deutlich „Ohne Lesen“, daneben geht es mit einem Tipp zurück zum ganzen Kurs. Punkte und Serie gibt es dabei nicht, die Runden zählen aber für die Lernübersicht und die Erinnerung bleibt an dem Tag still.

In einem Konto nur für Kinder fragt die Startseite, wer heute lernt, und die Erinnerung bleibt still, sobald ein Kind an dem Tag gespielt hat. Eine eigene Reise lässt sich jederzeit dazuwählen.

Mehrere Sprachen gehen gleichzeitig: Oben wechselst du zwischen den Reisen, „+ Sprache“ auf der Startseite wählt eine dazu. Punkte, Serie, Herzen und Münzen gelten für alle zusammen, Lektionen und Wörter zählen je Sprache. Abwählen löscht nichts.

## Updaten (in der App)

Einstellungen, Version, „Nach Updates suchen“, Passwort eingeben, „Jetzt aktualisieren“.

Vorher wird die Datenbank gesichert. Die neue Version wird erst probeweise gestartet. Klappt das nicht, bleibt die alte aktiv. Der Fortschritt liegt im Docker-Volume `kroatisch_fortschritt` außerhalb des Repos und wird von Updates nicht überschrieben.

Ändert ein Update eine `compose`-Datei oder das `Dockerfile`, sagt die App das. Dann einmal per SSH `./setup.sh` ausführen.

Nicht ausführen: `docker compose down -v`. Das `-v` löscht die Volumes samt Lernstand.

## Tägliche Erinnerung

Unter Einstellungen, „Erinnerung und App“ stellst du eine Uhrzeit ein und erlaubst einmal Benachrichtigungen. Der Server schickt sie über Web-Push, ein Firebase-Konto ist nicht nötig. Hast du an dem Tag schon geübt, bleibt es still. Das Schlüsselpaar dafür entsteht beim ersten Start und liegt nur in der Datenbank auf dem Server. Die Nachricht selbst läuft nicht über Google: Der Push ist leer, den Text holt das Handy direkt vom Server.

## Kinder

Oben links wechselst du zwischen deinem Konto und den Kindern. Angelegt werden sie unter Einstellungen, „Kinder“, mit Namen und der Angabe, ob sie schon lesen. Wer noch nicht liest, bekommt Spiele nur mit Bildern und Ton. Punkte, Serie, Herzen und Erinnerung gibt es dort nicht, und dein eigener Lernstand bleibt unberührt. Nach einem Neustart der App bist du wieder in deinem Konto.

Für jedes Kind kreuzt du seine Fächer an: Kroatisch, Spanisch, Englisch und Sachkunde. Ohne Lesen gibt es Kroatisch, Spanisch und Englisch, dort wechselt das Kind über Fahnen statt über Wörter. Wer schon liest, übt bei Englisch beide Richtungen und schreibt die Wörter selbst. Eigene Wörter trägst du unter Einstellungen, „Kinder“ ein, eins pro Zeile (`window = Fenster`). Sie liegen nur im Lernstand, ohne Aufnahme spricht sie die Stimme des Geräts.

Zu jedem Fach gibt es einen „Spielplatz“: dieselben Wörter und Themen in anderer Spielform, etwa Bingo, Suchsel, Kreuzworträtsel und Schatzsuche. Ohne Lesen sind es Spiele nur mit Bildern und Ton. Du schaltest ihn je Kind und Fach frei, unter Einstellungen, „Kinder“ oder „Lerninhalte“. Vorher sieht das Kind ihn nicht. Nur bei Kindern, die ihn in Englisch und Sachkunde schon hatten, bleibt er dort offen, bis du das Häkchen wegnimmst. Er steht unter den Lernspielen und rückt nach oben, sobald dort alles einmal gespielt ist. In den meisten dieser Spiele kommen Wörter, bei denen zuletzt ein Fehler dabei war, bevorzugt dran. Im Suchsel und beim Verbinden kann das Kind mit Stift oder Finger Linien ziehen oder einfach tippen.

Was die Kinder gespielt haben, zeigt die „Lernübersicht“ in den Einstellungen: Runden, Spielzeit heute, in den letzten 7 Tagen und insgesamt, was auf Anhieb klappt und welche Wörter noch Übung brauchen. Unter „Noch üben“ stehen öfter falsche Wörter zuerst, und ein Wort verschwindet, sobald es zweimal nacheinander ohne Fehler klappt. Unter „Du“ stehen deine eigenen Erfolge: Lernzeit von heute, Woche, Tagesziel, Lektionen und Wörter je Sprache. Jeder Erwachsene sieht nur sich und die eigenen Kinder. In der Ansicht der Kinder erscheint davon nichts. Nach einem Update lädt die App auf allen Geräten von selbst neu, wenn man zu ihr zurückkehrt. Ergebnisse je Wort bleiben für die letzten 80 Runden je Kind gespeichert, Zeiten für die letzten 500. Neue Spielarten brauchen dafür einen Eintrag in `SKILLS` in `public/kids-report.js`.

Der Spielplatz für die Sprachen entsteht in `public/kids-extra.js` aus den Wörtern dieser Sets, der für Sachkunde steht dort. Neue Sets kommen in `public/kids-course.js`, englische in `public/kids-english.js`, spanische in `public/kids-spanish.js`, Sachkunde in `public/kids-science.js`. Texte dort selbst schreiben, nicht aus Arbeitsblättern übernehmen: Die sind urheberrechtlich geschützt, und das Repo ist öffentlich. Danach wie beim Kurs Aufnahmen erzeugen und `node tools/ids.js` ausführen. Die Namen der Kinder liegen nur im Lernstand, nie im Repo.

## Sicherung

Der Server legt täglich eine Kopie an und behält 14 Tage. Auf deinen Rechner holst du sie so:

```sh
docker compose cp croative:/data/backups ./data/
```

## Bisherigen Lernstand mitnehmen

In der alten App unter Einstellungen, „Konto und Lernstand“ „Meinen Stand kopieren“, in der neuen am selben Ort einfügen und übernehmen.

## Was nicht ins Repo gehört

Passwörter, Lernstände und Namen echter Personen. `.env`, Schlüssel und Datenbanken sind über `.gitignore` ausgeschlossen. Die Namen in den Übungen sind erfunden.

Aus einem privaten Repo holst du Updates mit einem Deploy key, der nur lesen darf: unter `~/.ssh/croative` ablegen, per SSH-Adresse klonen, dann `./setup.sh`.

## Neue Inhalte

Die Kurse stehen in `public/course.js` (Kroatisch) und `public/course-es.js` (Spanisch). Bestehende `id`s nie ändern, daran hängt der Fortschritt. Fehlende Aufnahmen erzeugt `tools/ton.py`, danach prüft `node tools/texte.js --pruefen`, ob alles da ist.

Stimmen: Supertonic 3, Supertone Inc.

Danach `node tools/ids.js` ausführen und mit einchecken. Das merkt sich die neuen ids und Wörter, damit ein Test später warnt, falls eins verschwindet.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `public/course.js`, `course-es.js`, `audio.js` | Kursinhalt und Startbytes der Aufnahmen |
| `public/logic.js` | Spielregeln: Serie, Herzen, Wiederholungsplan, Belohnung |
| `public/exercises.js` | Aufgaben bauen und Antworten bewerten |
| `public/store.js` | Lernstand speichern und zwischen Geräten zusammenführen |
| `public/app.js`, `art.js` | Bildschirm und Bedienung, Bilder |
| `public/kids-course.js`, `kids-english.js`, `kids-science.js`, `kids-spanish.js`, `kids-extra.js`, `kids-games.js` | Inhalte für die Kinder und Aufgaben daraus bauen |
| `public/kids.js`, `kids.css`, `kids-art.js` | Kinderbereich: Auswahl, Spiele, Aussehen, Bilder |
| `public/kids-report.js` | Lernübersicht: Spielrunden der Kinder auswerten und anzeigen |
| `public/own-report.js` | Lernübersicht: eigene Erfolge des Erwachsenen |
| `public/setup.js` | Einrichtung beim ersten Anmelden, Hinweis zu den Inhalten |
| `public/updates.js`, `reminder.js`, `sw.js` | Einstellungen für Updates und Erinnerung, Anzeige der Erinnerung |
| `public/accounts.js` | Einstellungen für Passwort und Gastzugänge |
| `server/server.js` | Start und Adressen der Schnittstelle |
| `server/auth.js`, `progress.js`, `db.js`, `static.js`, `http.js` | Anmeldung, Lernstand, Datenbank samt Sicherung, Dateien, Helfer |
| `server/reminder.js` | Tägliche Erinnerung |
| `server/updates.js`, `updater.js` | Update-Knopf in der App, eigener Dienst zum Einspielen |

Der Server läuft ohne npm-Pakete. Die Pakete in `package.json` sind nur für die Tests am Rechner und auf GitHub.

## Tests

```sh
npm ci
npm run pruefen   # Stil, Kursdaten und alle Tests
npm run format    # Code einheitlich formatieren
```

Dafür braucht es Node 22, Git und Chrome (anderer Pfad: `CHROME=/pfad/zu/chrome`). Auf GitHub läuft dasselbe bei jedem Pull Request, dazu das Einrichten mit Docker. Ein Test spielt den Arbeitsstand über den Update-Knopf auf die Version von `main` und prüft, dass der Lernstand bleibt.
