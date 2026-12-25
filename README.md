# Kroatisch lernen

Spielerischer Kroatischkurs auf Deutsch. Der Server braucht nur Docker, keine weiteren Pakete.

## Einrichten (einmal per SSH)

Der Server braucht Docker und Git. Die Domain muss schon auf ihn zeigen.

```sh
git clone https://github.com/paul-learning/croative.git
cd croative
./setup.sh NAME croative.example.de
```

NAME ist dein Anmeldename. Das Skript startet alles, holt das HTTPS-Zertifikat und zeigt dein Passwort.

Läuft auf dem Server schon ein Webserver, lass die Domain weg (`./setup.sh NAME`) und leite sie selbst weiter, zum Beispiel in Nginx:

```nginx
location / {
    proxy_pass http://127.0.0.1:8090;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Am Handy im Browser öffnen, anmelden, dann im Menü „Zum Startbildschirm hinzufügen“.

Weiteres Konto oder neues Passwort: `docker compose exec app node server/server.js user NAME`. Updates einspielen darf nur das erste Konto.

## Updaten (in der App)

Einstellungen, Version, „Nach Updates suchen“, Passwort eingeben, „Jetzt aktualisieren“.

Vorher wird die Datenbank gesichert. Die neue Version wird erst probeweise gestartet. Klappt das nicht, bleibt die alte aktiv. Der Fortschritt liegt im Docker-Volume `kroatisch_fortschritt` außerhalb des Repos und wird von Updates nicht überschrieben.

Ändert ein Update `compose.yaml` oder `Dockerfile`, sagt die App das. Dann einmal per SSH `./setup.sh` ausführen.

Nicht ausführen: `docker compose down -v`. Das `-v` löscht die Volumes samt Lernstand.

## Sicherung

Der Server legt täglich eine Kopie an und behält 14 Tage. Auf deinen Rechner holst du sie so:

```sh
docker compose cp app:/data/backups ./data/
```

## Bisherigen Lernstand mitnehmen

In der alten App unter Einstellungen „Meinen Stand kopieren“, in der neuen am selben Ort einfügen und übernehmen.

## Was nicht ins Repo gehört

Passwörter, Lernstände und Namen echter Personen. `.env`, Schlüssel und Datenbanken sind über `.gitignore` ausgeschlossen. Die Namen in den Übungen sind erfunden.

Aus einem privaten Repo holst du Updates mit einem Deploy key, der nur lesen darf: unter `~/.ssh/croative` ablegen, per SSH-Adresse klonen, dann `./setup.sh`.

## Neue Inhalte

Der Kurs steht in `public/course.js`. Bestehende `id`s nie ändern, daran hängt der Fortschritt. Fehlende Aufnahmen erzeugt `tools/ton.py`, danach prüft `node tools/texte.js --pruefen`, ob alles da ist.

Stimmen: Supertonic 3, Supertone Inc.
