import { PrivacySettings } from '@/components/analytics/PrivacySettings';
import React from 'react';
import { Section } from '@/components/ui/Section';
import { Container } from '@/components/ui/Container';
import { Header } from '@/components/layout/Header';
import { Kicker } from '@/components/ui/Kicker';
import { SITE } from '@/config/site';

export const metadata = {
  title: 'Datenschutzerklärung',
};

export default function DatenschutzPage() {
  return (
    <>
      <Header />
      <Section variant="page-header" className="bg-background pb-16">
        <Container className="max-w-3xl">
          <Kicker accent="brand">Rechtliches</Kicker>
          <h1 className="text-fluid-h1 font-bold leading-[1.05] tracking-tight">Datenschutzerklärung</h1>

          <div className="prose prose-invert prose-neutral mt-12 max-w-none space-y-8 leading-relaxed text-muted-foreground">
          <section>
            <h2 className="text-foreground text-xl font-bold mb-4">1. Datenschutz auf einen Blick</h2>
            <p>
              Diese Datenschutzerklärung informiert Sie über die Verarbeitung personenbezogener Daten
              beim Besuch unserer Website. Verantwortlich für die Verarbeitung ist die {SITE.legalName},
              vertreten durch {SITE.owner.name}, {SITE.address.street}, {SITE.address.postalCode}{' '}
              {SITE.address.city}.
            </p>
          </section>

          <section>
            <h2 className="text-foreground text-xl font-bold mb-4">2. Allgemeine Hinweise und Pflichtinformationen</h2>
            <p>
              Verantwortlicher gemäß Art. 4 Abs. 7 DSGVO ist:
            </p>
            <address className="not-italic mt-3 text-foreground">
              {SITE.legalName}<br />
              {SITE.owner.name}<br />
              {SITE.address.street}<br />
              {SITE.address.postalCode} {SITE.address.city}<br />
              E-Mail: <a href={SITE.email.mailto} className="text-foreground hover:text-brand-soft hover:underline">{SITE.email.display}</a><br />
              Telefon: <a href={SITE.phone.tel} className="text-foreground hover:text-brand-soft hover:underline">{SITE.phone.display}</a>
            </address>
          </section>

          <section id="statistik" className="scroll-mt-24 space-y-4">
            <h2 className="text-foreground text-xl font-bold">3. Ihre Wahl zur Webstatistik</h2>
            <p>
              Die Website funktioniert ohne optionale Statistik. Erst wenn Sie „Statistik erlauben“
              wählen, messen wir auf smairys.de die Nutzung mit den im Auswahlfenster genannten
              Diensten. Wir möchten verstehen, welche Seiten und Kontaktwege genutzt werden,
              um unser regionales Werbe- und Dienstleistungsangebot zu verbessern.
              Rechtsgrundlage der optionalen Verarbeitung ist Ihre Einwilligung nach
              Art. 6 Abs. 1 Buchst. a DSGVO.
            </p>
            <p>
              Mit „Ablehnen“ können Sie die Einwilligung jederzeit für die Zukunft widerrufen.
              Bereits erfolgte Verarbeitungen bleiben davon unberührt. Die Einstellung gilt für
              diesen Browser auf diesem Gerät und lässt sich auch im Seitenfuß öffnen.
            </p>
            <PrivacySettings />
            <h3 className="text-foreground text-lg font-semibold">So merken wir uns die Entscheidung</h3>
            <p>
              Im lokalen Websitespeicher halten wir ausschließlich die Wahl, den Tag,
              die Fassung und den Umfang der Auswahl fest. Dafür vergeben wir keine Besucher-ID.
              Die Entscheidung gilt bis zu 180 Tage. Nach Ablauf, Löschung der Websitedaten
              oder einer relevanten Änderung der erteilten Freigabe ist eine neue Zustimmung nötig.
              Eine fehlende oder nicht lesbare Entscheidung erlaubt keine Statistik.
            </p>
            <h3 className="text-foreground text-lg font-semibold">Welche Angaben übertragen werden</h3>
            <p>
              Erfasst werden Aufrufe freigegebener öffentlicher Seiten und Klicks auf
              Schaltflächen, Telefon-, E-Mail- und Terminlinks. Wir übermitteln dafür nur den
              festen Seitenpfad, die Website-Kennung und gegebenenfalls die Art des Klicks.
              Die Statistik erhält keine Formularinhalte, Kontaktziele, Suchparameter,
              Kampagnenkennungen, URL-Fragmente oder Verweise auf die vorherige Seite.
              Wir speichern keine erste oder letzte Werbequelle im Browser.
              Ein Klick ist kein Nachweis eines Versands oder einer Buchung.
            </p>
            <h3 className="text-foreground text-lg font-semibold">Umami über Cloudflare</h3>
            <p>
              Ist Umami in Ihrer Auswahl enthalten, laufen die Messanfragen über
              track.smairys.de und den Netzwerk- und Schutzdienst Cloudflare zu unserer
              selbst betriebenen Statistik. Cloudflare verarbeitet dabei insbesondere IP-Adresse
              und technische Verbindungsdaten. Umami verwendet IP-Adresse und Browserkennung
              (User-Agent), um Aufrufe einer Sitzung zuzuordnen. Umami ermittelt außerdem
              die Browser- und Geräteklasse und leitet aus der IP-Adresse gegebenenfalls das Land
              und die Region ab.
              Wir prüfen viertelstündlich, welche Ereignisse älter als 90 Tage sind, und löschen diese.
              Ältere Sitzungen werden entfernt, sobald ihnen keine jüngeren Ereignisse mehr zugeordnet sind.
              Bereits gelöschte Daten können noch in Sicherungskopien enthalten sein. Diese bewahren
              wir getrennt für 30 Sicherungstage auf. Für die interne Auswertung können wir
              zusammengefasste Umami-Zahlen zu Seitenaufrufen und Interaktionen in Berichte aufnehmen.
              Diese enthalten keine einzelnen Besuche, IP-Adressen oder Formulareingaben.
              Wir löschen die Berichte einschließlich aller Fassungen und Freigaben zwölf Kalendermonate
              nach Ende des Berichtszeitraums. Eine Überarbeitung verlängert diese Frist nicht.
              Für Sicherungskopien gilt die gesonderte Frist.
            </p>
            <a href="https://www.cloudflare.com/de-de/privacypolicy/" rel="noreferrer" className="block underline">Datenschutzhinweise von Cloudflare</a>
            <h3 className="text-foreground text-lg font-semibold">Plausible Analytics</h3>
            <p>
              Ist Plausible in Ihrer Auswahl enthalten, senden wir die Ereignisse separat
              direkt an plausible.io. Plausible verarbeitet die öffentliche Seitenadresse ohne
              Zusätze sowie IP-Adresse und Browserkennung. Laut Anbieter dient ein täglich
              wechselnder Prüfwert der Zählung von Besuchen. Die Statistikdaten werden in der EU
              verarbeitet und grundsätzlich für die Laufzeit des Abonnements gespeichert.
              Die Löschregel für Umami gilt bei Plausible nicht.
            </p>
            <a href="https://plausible.io/data-policy" rel="noreferrer" className="block underline">Datenverarbeitung bei Plausible</a>
            <h3 className="text-foreground text-lg font-semibold">Auslieferung und Kontakt</h3>
            <p>
              Unabhängig von der Statistik verarbeitet unser Hosting-Dienst Vercel
              technische Anfragedaten wie IP-Adresse und angeforderten Pfad, um die Seiten
              bereitzustellen. Ein Klick auf Telefon oder E-Mail öffnet Ihre jeweilige Anwendung.
              Bei einem Wechsel zur Terminbuchung wird eine Verbindung zu Google Calendar aufgebaut.
              Die Website versendet keine Kontaktformulare.
            </p>
          </section>

          <section>
            <h2 className="text-foreground text-xl font-bold mb-4">4. Ihre Rechte</h2>
            <p>
              Sie haben jederzeit das Recht auf Auskunft über die zu Ihrer Person gespeicherten
              Daten (Art. 15 DSGVO), auf Berichtigung (Art. 16 DSGVO), Löschung (Art. 17 DSGVO),
              Einschränkung der Verarbeitung (Art. 18 DSGVO), Datenübertragbarkeit (Art. 20 DSGVO)
              sowie ein Widerspruchsrecht (Art. 21 DSGVO). Bitte richten Sie Anfragen an{' '}
              <a href={SITE.email.mailto} className="text-foreground hover:text-brand-soft hover:underline">{SITE.email.display}</a>.
            </p>
            <p className="mt-4">
              Daneben steht Ihnen ein Beschwerderecht bei der zuständigen Datenschutz-Aufsichtsbehörde
              zu (Art. 77 DSGVO).
            </p>
          </section>
        </div>
        </Container>
      </Section>
    </>
  );
}
