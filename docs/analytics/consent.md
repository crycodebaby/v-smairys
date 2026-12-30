# Statistik auf smairys.de

## Freigaben

Im Produktionsbuild und nur auf exakt https://smairys.de ist eine Erfassung nach ausdrücklicher Wahl möglich. Vorher kein optionales Skript und keine Statistik-Anfrage. Vorschau, Fremdhosts, Login und nicht freigegebene Seiten bleiben ausgeschlossen. Die beiden Dienste werden beim Build getrennt zugelassen. Für beide muss SMAIRYS_SITE exakt der unten genannten öffentlichen Website-ID entsprechen. Bei einem geänderten Umfang der Zustimmung wird erneut gefragt.

- Umami über die S1-Schnittstelle setzt VERCEL_ENV production, SMAIRYS_ENVIRONMENT live, SMAIRYS_RELEASE approved, die öffentliche Projekt-UUID SMAIRYS_SITE und SMAIRYS_ENDPOINT https://track.smairys.de/api/track voraus. Keine Signierschlüssel im Browser.
- Plausible setzt zusätzlich zur Produktionsumgebung NEXT_PUBLIC_PLAUSIBLE_DOMAIN smairys.de und die eigene explizite Freigabe SMAIRYS_PLAUSIBLE_RELEASE approved voraus. Der parallele Einsatz mit Umami ist nach Einwilligung vorgesehen. Keine automatische Skripteinbindung oder GTM-Warteschlange. Die [Events API](https://plausible.io/docs/events-api) nimmt JSON in einem einfachen Text-POST an. Die [Datenrichtlinie](https://plausible.io/data-policy) beschreibt die eigene Frist des Anbieters.
- Die Website sendet nur freigegebene Seitenpfade, Ereignistyp und Website-Kennung. Bei Plausible entsteht die URL aus einem festen Ursprung und dem geprüften Pfad. Keine Referrer, Suchparameter, Fragmente, Klickziele oder freien Eigenschaften. Klicks auf Terminlinks erscheinen in S1 als cta_click und bei Plausible als calendar_click. Seitenaufrufe und Klicks beider Quellen getrennt auswerten. Kein Versandnachweis.

## Verarbeitung und Aufbewahrung

Cloudflare verarbeitet beim Transport der S1-Messanfragen die IP-Adresse und technische Verbindungsdaten. Umami verwendet IP-Adresse und User-Agent zur Sitzungsbildung, ermittelt Browser- und Geräteklasse und leitet gegebenenfalls Land und Region aus der IP-Adresse ab.

Wir prüfen viertelstündlich, welche Ereignisse älter als 90 Tage sind, und löschen diese. Ältere Sitzungen werden entfernt, sobald ihnen keine jüngeren Ereignisse mehr zugeordnet sind.

Laut SSA ist die Regel seit dem 28.12.2026 um 02:08 Uhr MEZ aktiv. Der erste Timerlauf war erfolgreich. Die Prüfung verwendet eine gleitende Grenze von 2160 Stunden in UTC. Bereits gelöschte Daten können in getrennten Sicherungen noch enthalten sein. Für diese gelten 30 Sicherungstage. Interne Berichte dürfen nur aggregierte Zahlen enthalten. Alle Fassungen und Freigaben verfallen zwölf Kalendermonate nach Ende der Berichtsperiode. v1 schaltet keine Erfassung frei. Git-Deployments von main bleiben gesperrt. Vor einer manuellen Bereitstellung die öffentliche Website-ID und getrennte Build- und Laufzeitfreigaben prüfen, danach nur smairys.de einzeln zuordnen.

Plausible verarbeitet die Daten separat. Laut Anbieter werden die Statistiken grundsätzlich für die Laufzeit des Abonnements gespeichert. Die Löschregel für Umami gilt bei Plausible nicht.

## Entscheidung

Der Schlüssel smairys.statistics.v2 enthält Wahl, UTC-Tag und Dienstumfang im lokalen Websitespeicher. Er ersetzt keine zentrale Nachweisdatenbank. Bis zu 180 Tage wirksam, danach beim nächsten Lesen entfernt. Für eine neue Zweckfassung den Schlüssel versionieren. Keine Übernahme alter Marketing- oder Consent-Werte. Bei fehlender Speicherberechtigung bleibt die Erfassung aus. Bei einem gescheiterten Widerruf versucht die Website zusätzlich, weitere offene Tabs zu sperren. Falls der Browser jeden Schreib- und Löschzugriff verweigert, kann nur das Löschen der Websitedaten durch den Benutzer einen verbliebenen alten Wert dauerhaft entfernen.

Die Schaltfläche Datenschutzeinstellungen steht im öffentlichen Seitenfuß und in der Datenschutzerklärung. Ablehnen widerruft auch die bestehende Zustimmung. Der Versand prüft die Wahl vor jeder einzelnen Anfrage. Bei Widerruf werden laufende Anfragen nach Möglichkeit abgebrochen. Bereits übertragene Daten können dadurch nicht zurückgerufen werden.

## Zählung in mehreren Tabs

Eine gleichbleibende Wahl wird weder gelöscht noch neu datiert. Bei einer Änderung ersetzt ein einzelner Schreibvorgang die vorherige Wahl. Eine erste Zustimmung zählt die aktuelle Ansicht im entscheidenden Tab einmal. Andere bereits offene Tabs dürfen danach neue Klicks und Seitenwechsel erfassen. Ihre offene Seite wird nicht nachgezählt. Pro Tab bleibt nur im Arbeitsspeicher vermerkt, ob die aktuelle Ansicht bereits behandelt wurde. Der Widerruf stoppt die Messung. Eine erneute Erlaubnis in derselben bereits gezählten Ansicht oder nach einem Transportfehler löst keinen weiteren Seitenaufruf aus.

Mit gültiger Wahl zählen ein neuer Tab, Reload, ein tatsächlicher Pfadwechsel und die Rückkehr über den Browserverlauf je einmal. Änderungen an Suchparametern und Fragmenten, Fokus, Speichersignale und die Rückkehr zu einem offenen Tab erzeugen keinen Aufruf. Offene Tabs lesen den aktuellen Speicherstand auch vor jedem Versand. Der Browser kann eine Änderung zwischen Tabs zeitversetzt sichtbar machen. Es gibt keine zentrale Zustimmungsinstanz, Tab-Kennung oder nachträgliche Korrektur.

## Reproduktion in der isolierten Testumgebung

Node 22, npm ci, drei passende Playwright-Browser. Keine .env-Dateien. Die folgenden Werte sind ausschließlich Testdaten. Die Testdatei bedient Anfragen direkt aus den Next-Build-Dateien und fängt die beiden Messziele ab. Sie benötigt keinen Server. Ausführung im Website-Verzeichnis.

```sh
export SMAIRYS_SITE=11111111-2222-4333-8444-555555555555
export SMAIRYS_ENVIRONMENT=test
export SMAIRYS_ENDPOINT=http://127.0.0.1:3222/api/track
export SMAIRYS_PLAUSIBLE_RELEASE=test
npm run build
npx --no-install tsc --noEmit --incremental false
node tests/consent.mjs test
```

Für die Mehrtab-Gegenprobe zwei gleichzeitig sichtbare Ansichten von /kontakt mit gültiger Wahl öffnen. Im ersten Tab über die Datenschutzeinstellungen erneut „Statistik erlauben“ wählen. Im zweiten Tab müssen beide Messziele bei null zusätzlichen Anfragen bleiben. Anschließend im ersten Tab widerrufen und nach dem Abgleich im zweiten Tab einen Klick auslösen. Bei erneuter Zustimmung in derselben Ansicht bleiben beide Seitenaufrufzähler unverändert. Ein echter Seitenwechsel im zweiten Tab zählt wieder einmal pro Dienst. Die Tests prüfen außerdem die abgelaufene Wahl, falschen Umfang, blockierten Speicher und ausfallenden Transport.

Für den Loopback-Test müssen VERCEL und VERCEL_ENV fehlen. Die folgenden Build-Profile nur in einer isolierten Testkopie mit abgefangenen Anfragen simulieren.

```sh
export VERCEL=1 SMAIRYS_ENVIRONMENT=live SMAIRYS_RELEASE=approved
export SMAIRYS_SITE=aedc8101-8727-4b98-9329-4eb529330834
export SMAIRYS_ENDPOINT=https://track.smairys.de/api/track
export SMAIRYS_PLAUSIBLE_RELEASE=approved NEXT_PUBLIC_PLAUSIBLE_DOMAIN=smairys.de
VERCEL_ENV=preview npm run build
node tests/consent.mjs preview
SMAIRYS_SITE=11111111-2222-4333-8444-555555555555 VERCEL_ENV=production npm run build
node tests/consent.mjs wrong-site
VERCEL_ENV=production npm run build
node tests/consent.mjs alias
node tests/consent.mjs www
node tests/consent.mjs production
```

Die Tests für Preview und falsche Website-ID simulieren den Hauptdomainnamen. Der Produktionsbuild wird für eine fremde Origin, die www-Variante und den exakten Hauptorigin geprüft. Keine Browserkennungen verändern. Im Live-Profil unterdrückt der Botfilter die Übermittlung durch erkannte Automatisierung. Die lokale Prüfung ersetzt keinen tatsächlichen Kontrollbesuch, keine unabhängige Prüfung der Löschung und keine rechtliche Freigabe. Bei der Abnahme am öffentlichen Eingang muss SSA die tatsächliche Zählung getrennt prüfen. Ein HTTP-Erfolg allein reicht dafür nicht.
