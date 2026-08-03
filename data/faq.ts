export interface FaqItem {
  question: string
  answer: string
}

/** FAQ-Inhalte für GEO/SEO – klar zitierbare Antworten. */
export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Was ist latenta.dev?',
    answer:
      'latenta.dev ist eine Webapplikation für Analogfotograf:innen. Sie kombiniert einen Film Decision Helper (Fragebogen und KI-Bildanalyse), eine Filmstock-Datenbank mit Vergleichsmodus und einen Entwicklungsassistenten mit Timer. Das Projekt ist ein Lehrprojekt von Adrian Janka an der FHGR (Multimedia Production).',
  },
  {
    question: 'Für wen ist die App gedacht?',
    answer:
      'Vor allem für Analog-Einsteiger:innen, die ihren ersten 35mm-Film wählen oder im Labor entwickeln möchten. Die Sprache und Empfehlungen sind bewusst einsteigerfreundlich gehalten – ohne Shop und ohne Kaufzwang.',
  },
  {
    question: 'Wie funktioniert die Filmempfehlung per Fragebogen?',
    answer:
      'Du beantwortest sechs kurze Fragen zu Farbe oder Schwarzweiss, Ort, Licht, Stimmung, Motiv und Format. Daraus werden Stimmungs-Tags abgeleitet und mit published Filmen in der Datenbank abgeglichen. Als Ergebnis erhältst du eine Top-3-Empfehlung mit Begründung.',
  },
  {
    question: 'Wie funktioniert die KI-Bildanalyse – und was passiert mit meinem Foto?',
    answer:
      'Du lädst ein Foto hoch, das den gewünschten Look trifft. Serverseitig analysiert die Anthropic Claude API Licht, Stimmung und Motiv und mappt das auf dieselben Antwortkategorien wie der Fragebogen. Anschliessend läuft derselbe Matcher. Das Bild wird bei uns nicht dauerhaft gespeichert und nur transient zur Analyse übermittelt. Details stehen in der Datenschutzerklärung.',
  },
  {
    question: 'Welche Filme sind in der Datenbank?',
    answer:
      'Die öffentlich sichtbare Datenbank zeigt published 35mm-Filmstocks mit Charakterkarten (ISO, Körnung, Kontrast, Farbcharakter, Tags). Zusätzlich können Beispielaufnahmen und Quellenangaben hinterlegt sein. Die Daten stammen aus einer offenen Film-API und wurden für Einsteiger auf Deutsch angereichert.',
  },
  {
    question: 'Was bedeutet published vs. Entwurf?',
    answer:
      'Nur Filme mit Status «published» erscheinen in der Datenbank-UI und in den Top-3-Empfehlungen. Entwürfe (draft) dienen der internen Datenpflege und werden für Matcher und Nutzer:innen nicht ausgespielt.',
  },
  {
    question: 'Wie vergleiche ich Filme?',
    answer:
      'In der Filmstock-Datenbank markierst du bis zu drei Filme mit dem «+»-Button auf der Karte. Über die sticky Leiste startest du den Vergleich. Dort siehst du Attribute wie ISO, Typ, Körnung, Kontrast, Belichtungstoleranz, Farbcharakter und Tags nebeneinander – inklusive Filmrollenbild.',
  },
  {
    question: 'Was macht der Entwicklungsassistent?',
    answer:
      'Der Entwicklungsassistent begleitet dich Schritt für Schritt durch ausgewählte S/W- und C-41-Rezepte. Du wählst Film und Rezept, siehst die Schritte und nutzt einen Timer mit Pause – mobil optimiert fürs Labor.',
  },
  {
    question: 'Brauche ich Vorkenntnisse?',
    answer:
      'Nein. Die App erklärt Begriffe in Einsteiger-Sprache. Grundlegend hilfreich ist nur, dass du mit 35mm-Film fotografieren oder entwickeln möchtest – den Rest führt dich der Flow.',
  },
  {
    question: 'Ist latenta.dev ein kommerzieller Shop?',
    answer:
      'Nein. latenta.dev ist ein nicht-kommerzielles Lehrprojekt der Fachhochschule Graubünden (FHGR). Es werden keine Filme verkauft und keine Benutzerkonten geführt. Impressum und Datenschutz sind auf der Website verlinkt.',
  },
]
