import { TextbookChapter, LearnedConcept, ChapterMasteryLog } from '../types';

export const DEFAULT_TEXTBOOK_CHAPTERS: TextbookChapter[] = [
  {
    id: 'kapitel_1',
    chapterNumber: 1,
    title: 'Kapitel 1: Begrüßung, Herkunft & Vorstellung',
    subtitle: 'A1 Grundstufe • Personalpronomen & Verbkonjugation im Präsens',
    rawText: `Lektion 1: Erste Kontakte
Dialog 1: Im Deutschkurs
Frau Weber: Guten Tag! Mein Name ist Susanne Weber. Ich bin Ihre Deutschlehrerin. Wie heißen Sie?
Haniya: Guten Tag, Frau Weber! Ich heiße Haniya. Ich komme aus Addis Abeba und wohne jetzt in Berlin.
Frau Weber: Sehr angenehm, Haniya! Welche Sprachen sprechen Sie?
Haniya: Ich spreche Englisch, Amharisch und jetzt lerne ich fleißig Deutsch.
Frau Weber: Wunderbar! Herzlich willkommen im Deutschkurs.

Wortschatzliste:
der Name (die Namen) - name
die Sprache (die Sprachen) - language
das Land (die Länder) - country
der Deutschkurs (die Deutschkurse) - German course
die Lehrerin (die Lehrerinnen) - female teacher
die Begrüßung (die Begrüßungen) - greeting
die Herkunft - origin
kommen aus (kam, ist gekommen) - to come from
wohnen in - to live / reside in
heißen (hieß, geheißen) - to be called
sprechen (sprach, gesprochen) - to speak (du sprichst, er/sie spricht)

Grammatik-Regeln:
1. Konjugation im Präsens:
- ich komme, du kommst, er/sie/es kommt, wir kommen, ihr kommt, sie/Sie kommen
- Unregelmäßige Verben mit Vokalwechsel (e -> i): sprechen: ich spreche, du sprichst, er spricht
2. W-Fragen und Satzbau:
- Fragewort + Verb (Position 2) + Subjekt: "Wie heißen Sie?", "Woher kommst du?"
- Aussagesatz: Subjekt + Verb (Position 2) + Rest: "Ich lerne heute Deutsch."`,
    vocabTerms: [
      { german: 'Name', article: 'der', plural: 'Namen', english: 'name', exampleSentence: 'Mein Name ist Haniya.' },
      { german: 'Sprache', article: 'die', plural: 'Sprachen', english: 'language', exampleSentence: 'Deutsch ist eine schöne Sprache.' },
      { german: 'Land', article: 'das', plural: 'Länder', english: 'country', exampleSentence: 'Aus welchem Land kommst du?' },
      { german: 'Deutschkurs', article: 'der', plural: 'Deutschkurse', english: 'German course', exampleSentence: 'Wir treffen uns heute im Deutschkurs.' },
      { german: 'Lehrerin', article: 'die', plural: 'Lehrerinnen', english: 'female teacher', exampleSentence: 'Die Lehrerin erklärt die Grammatik sehr geduldig.' },
      { german: 'Begrüßung', article: 'die', plural: 'Begrüßungen', english: 'greeting', exampleSentence: 'Eine höfliche Begrüßung ist wichtig.' },
      { german: 'Herkunft', article: 'die', plural: 'Herkünfte', english: 'origin', exampleSentence: 'Meine Herkunft ist Äthiopien.' },
      { german: 'Wohnort', article: 'der', plural: 'Wohnorte', english: 'place of residence', exampleSentence: 'Mein Wohnort ist jetzt die Hauptstadt.' }
    ],
    grammarRules: [
      {
        ruleName: 'Präsens Verbkonjugation (Schwache & Starke Verben)',
        summary: 'Verbs take standard endings: -e, -st, -t, -en, -t, -en. Strong verbs like "sprechen" change stem vowel e -> i in 2nd and 3rd person singular.',
        examples: ['ich spreche', 'du sprichst', 'er/sie spricht', 'wir sprechen']
      },
      {
        ruleName: 'Verbzweitstellung im Hauptsatz (V2 Rule)',
        summary: 'In standard German main declarative clauses, the finite conjugated verb MUST occupy Position 2.',
        examples: ['Heute lerne ich Grammatik.', 'Ich lerne heute Grammatik.']
      }
    ],
    dialogues: [
      { speaker: 'Frau Weber', textGerman: 'Guten Tag! Mein Name ist Susanne Weber. Wie heißen Sie?', textEnglish: 'Good day! My name is Susanne Weber. What is your name?' },
      { speaker: 'Haniya', textGerman: 'Guten Tag, Frau Weber! Ich heiße Haniya. Ich komme aus Addis Abeba.', textEnglish: 'Good day, Frau Weber! My name is Haniya. I come from Addis Ababa.' },
      { speaker: 'Frau Weber', textGerman: 'Sehr erfreut! Welche Sprachen sprechen Sie schon?', textEnglish: 'Pleased to meet you! What languages do you already speak?' },
      { speaker: 'Haniya', textGerman: 'Ich spreche fließend Englisch und lerne jetzt Deutsch.', textEnglish: 'I speak fluent English and am now learning German.' }
    ],
    exercisePrompts: [
      'Stelle dich auf Deutsch vor (Name, Herkunft, Wohnort, Sprachen).',
      'Konjugiere das Verb "sprechen" für: du, er, wir.',
      'Bilde eine W-Frage mit "Woher" und antworte mit "kommen aus".'
    ],
    dateLoaded: '2026-10-10',
    isCompleted: false
  },
  {
    id: 'kapitel_2',
    chapterNumber: 2,
    title: 'Kapitel 2: Im Café, Bestellen & der Akkusativ',
    subtitle: 'A1/A2 • Bestimmter/Unbestimmter Artikel im Akkusativ & Möchten/Haben',
    rawText: `Lektion 2: Im Café Einstein
Kellner: Guten Tag, was darf es sein? Möchten Sie die Speisekarte?
Haniya: Ja, gerne. Ich hätte gerne einen Kaffee mit Hafermilch und ein Stück Käsekuchen, bitte.
Kellner: Sehr gerne. Und für Ihren Begleiter?
Freund: Ich nehme einen schwarzen Tee und den Apfelstrudel.
Kellner: Bringen wir sofort! Zusammen oder getrennt?
Haniya: Wir bezahlen zusammen, bitte. Was kostet das?
Kellner: Das macht zusammen acht Euro fünfzig.

Wortschatzliste:
der Kaffee (die Kaffees) - coffee
der Tee (die Tees) - tea
der Apfelstrudel (die Apfelstrudel) - apple strudel
das Stück (die Stücke) - piece / slice
die Speisekarte (die Speisekarten) - menu
die Rechnung (die Rechnungen) - bill
der Kellner (die Kellner) - waiter
die Milch - milk
bestellen (bestellte, bestellt) - to order
bezahlen (bezahlte, bezahlt) - to pay
nehmen (nahm, genommen) - to take (du nimmst, er nimmt)
möchten - would like (ich möchte, du möchtest)

Grammatik-Regeln:
1. Akkusativ (Direktes Objekt):
- Der maskuline Artikel ändert sich: der -> den, ein -> einen, kein -> keinen.
- Feminin, Neutrum und Plural bleiben unverändert:
  die -> die (eine -> eine), das -> das (ein -> ein), die -> die.
- Typische Verben mit Akkusativ: haben, möchten, nehmen, bestellen, trinken, essen.
2. Höfliche Bitte mit Konjunktiv II:
- "Ich hätte gerne..." (I would like to have...)
- "Ich möchte bitte..."`,
    vocabTerms: [
      { german: 'Kaffee', article: 'der', plural: 'Kaffees', english: 'coffee', exampleSentence: 'Ich trinke jeden Morgen einen heißen Kaffee.' },
      { german: 'Tee', article: 'der', plural: 'Tees', english: 'tea', exampleSentence: 'Er möchte einen Tee ohne Zucker.' },
      { german: 'Kuchen', article: 'der', plural: 'Kuchen', english: 'cake', exampleSentence: 'Der Kellner bringt den leckeren Kuchen.' },
      { german: 'Rechnung', article: 'die', plural: 'Rechnungen', english: 'bill / check', exampleSentence: 'Können wir bitte die Rechnung haben?' },
      { german: 'Speisekarte', article: 'die', plural: 'Speisekarten', english: 'menu', exampleSentence: 'Die Speisekarte bietet viele vegane Gerichte.' },
      { german: 'Stück', article: 'das', plural: 'Stücke', english: 'piece / slice', exampleSentence: 'Ich nehme ein Stück Apfelstrudel.' },
      { german: 'Wasser', article: 'das', plural: 'Wasser', english: 'water', exampleSentence: 'Ein Glas stilles Wasser, bitte.' }
    ],
    grammarRules: [
      {
        ruleName: 'Akkusativ Artikelveränderung (Maskulin der -> den)',
        summary: 'Only masculine articles mutate in the accusative case: der -> den, ein -> einen, kein -> keinen. Feminine (die/eine), neuter (das/ein), and plural (die/keine) stay identical to nominative.',
        examples: ['Ich nehme den Kaffee.', 'Er bestellt einen Kuchen.', 'Ich habe das Buch.']
      },
      {
        ruleName: 'Verben mit Akkusativ-Ergänzung',
        summary: 'Common transitive verbs taking direct accusative objects: haben, trinken, essen, bestellen, suchen, finden, sehen.',
        examples: ['Ich habe einen Bruder.', 'Wir bestellen einen Salat.']
      }
    ],
    dialogues: [
      { speaker: 'Kellner', textGerman: 'Guten Tag, was darf ich Ihnen bringen?', textEnglish: 'Good day, what may I bring you?' },
      { speaker: 'Haniya', textGerman: 'Ich hätte gerne einen Kaffee und ein Croissant, bitte.', textEnglish: 'I would like to have a coffee and a croissant, please.' },
      { speaker: 'Kellner', textGerman: 'Kommt sofort! Möchten Sie Zucker dazu?', textEnglish: 'Coming right up! Would you like sugar with that?' },
      { speaker: 'Haniya', textGerman: 'Nein danke, nur die Rechnung später.', textEnglish: 'No thank you, just the bill later.' }
    ],
    exercisePrompts: [
      'Bestelle im Café einen Kaffee und einen Kuchen im Akkusativ.',
      'Ersetze den unbestimmten Artikel durch "kein": "Ich habe einen Hund" -> ...',
      'Formuliere eine höfliche Bestellung mit "Ich hätte gerne...".'
    ],
    dateLoaded: '2026-10-10',
    isCompleted: false
  },
  {
    id: 'kapitel_3',
    chapterNumber: 3,
    title: 'Kapitel 3: In der Stadt, Wegbeschreibung & der Dativ',
    subtitle: 'A2 • Ortsangaben, Dativ-Präpositionen (aus, bei, mit, nach, von, zu) & Wechselpräpositionen',
    rawText: `Lektion 3: Orientierung in Berlin
Passant: Entschuldigung! Können Sie mir helfen? Wie komme ich zum Bahnhof?
Haniya: Ja, natürlich! Gehen Sie zuerst geradeaus bis zur Kreuzung. An der Ampel biegen Sie links in die Friedrichstraße ein.
Passant: Und dann? Ist der Bahnhof weit von hier?
Haniya: Nein, nach etwa fünf Minuten sehen Sie den Hauptbahnhof direkt gegenüber der Post.
Passant: Fährt auch ein Bus dorthin?
Haniya: Ja, Sie können mit dem Bus Linie 100 oder mit der U-Bahn fahren. Die Haltestelle ist gleich dort drüben.
Passant: Vielen herzlichen Dank für Ihre Hilfe!
Haniya: Sehr gerne, einen schönen Tag noch!

Wortschatzliste:
der Bahnhof (die Bahnhöfe) - train station
die Kreuzung (die Kreuzungen) - intersection
die Ampel (die Ampeln) - traffic light
die Haltestelle (die Haltestellen) - bus/tram stop
die U-Bahn (die U-Bahnen) - subway
der Bus (die Busse) - bus
die Post - post office
der Weg (die Wege) - way / path
die Richtung (die Richtungen) - direction
abbiegen (bog ab, ist abgebogen) - to turn (links / rechts)
geradeaus gehen - to walk straight ahead
fragen nach - to ask about / for

Grammatik-Regeln:
1. Der Dativ (Wem-Fall / Indirektes Objekt & Ortsangaben mit Wo):
- Maskulin: der -> dem (einem)
- Neutrum: das -> dem (einem)
- Feminin: die -> der (einer)
- Plural: die -> den + -n am Substantiv (z.B. den Kindern)
2. Feste Dativ-Präpositionen (immer Dativ!):
- aus, bei, mit, nach, seit, von, zu, gegenüber
- Verschmelzungen: zu + dem = zum, zu + der = zur, bei + dem = beim, von + dem = vom
3. Wechselpräpositionen (an, auf, in, neben, über, unter, vor, hinter, zwischen):
- Wo? (Ort / Position) -> DATIV! "Ich bin an der Ampel."
- Wohin? (Richtung / Bewegung) -> AKKUSATIV! "Ich gehe an die Ampel."`,
    vocabTerms: [
      { german: 'Bahnhof', article: 'der', plural: 'Bahnhöfe', english: 'train station', exampleSentence: 'Wie komme ich zum Bahnhof?' },
      { german: 'Kreuzung', article: 'die', plural: 'Kreuzungen', english: 'intersection', exampleSentence: 'An der Kreuzung biegen Sie rechts ab.' },
      { german: 'Ampel', article: 'die', plural: 'Ampeln', english: 'traffic light', exampleSentence: 'Warten Sie bitte an der roten Ampel.' },
      { german: 'Haltestelle', article: 'die', plural: 'Haltestellen', english: 'transit stop', exampleSentence: 'Die Haltestelle liegt direkt vor der Bibliothek.' },
      { german: 'Bus', article: 'der', plural: 'Busse', english: 'bus', exampleSentence: 'Ich fahre jeden Morgen mit dem Bus zur Universität.' },
      { german: 'Weg', article: 'der', plural: 'Wege', english: 'way / path', exampleSentence: 'Kennen Sie den schnellsten Weg ins Zentrum?' },
      { german: 'Post', article: 'die', plural: 'Postfilialen', english: 'post office', exampleSentence: 'Die Bank liegt genau gegenüber der Post.' },
      { german: 'Museum', article: 'das', plural: 'Museen', english: 'museum', exampleSentence: 'Wir gehen am Wochenende in das neue Museum.' }
    ],
    grammarRules: [
      {
        ruleName: 'Dativ-Artikelveränderung (dem / der / dem / den + n)',
        summary: 'In Dativ: masculine der -> dem, neuter das -> dem, feminine die -> der, plural die -> den + noun ending -n.',
        examples: ['Ich helfe dem Mann.', 'Ich antworte der Lehrerin.', 'Wir fahren mit dem Bus.']
      },
      {
        ruleName: 'Echte Dativpräpositionen (aus, bei, mit, nach, seit, von, zu)',
        summary: 'These prepositions ALWAYS trigger the Dative case without exception.',
        examples: ['Ich fahre mit dem Zug (der Zug -> dem Zug).', 'Sie geht zur Schule (zu + der -> zur).']
      },
      {
        ruleName: 'Wechselpräpositionen (Wo? = Dativ vs. Wohin? = Akkusativ)',
        summary: 'Prepositions like an, auf, in, vor take Dativ for stationary location (Wo?), and Akkusativ for directional movement (Wohin?).',
        examples: ['Wo bist du? - Ich bin im Park (in dem Park, Dativ).', 'Wohin gehst du? - Ich gehe in den Park (Akkusativ).']
      }
    ],
    dialogues: [
      { speaker: 'Passant', textGerman: 'Entschuldigung, wissen Sie, wo der Bahnhof ist?', textEnglish: 'Excuse me, do you know where the train station is?' },
      { speaker: 'Haniya', textGerman: 'Gehen Sie geradeaus bis zur Kreuzung und biegen Sie links ab.', textEnglish: 'Go straight ahead to the intersection and turn left.' },
      { speaker: 'Passant', textGerman: 'Muss ich mit der U-Bahn fahren?', textEnglish: 'Do I need to take the subway?' },
      { speaker: 'Haniya', textGerman: 'Nein, zu Fuß dauert es nur fünf Minuten.', textEnglish: 'No, on foot it only takes five minutes.' }
    ],
    exercisePrompts: [
      'Ergänze mit Dativ: "Ich fahre mit ____ (der Bus) und gehe zu ____ (die Uni)."',
      'Erkläre den Unterschied: "Ich stehe an der Ampel" vs. "Ich laufe an die Ampel".',
      'Beschreibe den Weg von deiner Wohnung zur Universität auf Deutsch.'
    ],
    dateLoaded: '2026-10-10',
    isCompleted: false
  }
];

export const DEFAULT_LEARNED_CONCEPTS: LearnedConcept[] = [
  {
    id: 'lc_1',
    term: 'der Bahnhof',
    explanation: 'train station (masculine, plural: die Bahnhöfe)',
    category: 'vocabulary',
    gender: 'der',
    masteryLevel: 3,
    chapterOrigin: 'Kapitel 3: In der Stadt',
    lastReviewedDate: '2026-10-09',
    recallSuccessCount: 4
  },
  {
    id: 'lc_2',
    term: 'mit + Dativ',
    explanation: 'Preposition "mit" always demands Dativ case: mit dem Bus, mit der Bahn',
    category: 'grammar',
    masteryLevel: 4,
    chapterOrigin: 'Kapitel 3: In der Stadt',
    lastReviewedDate: '2026-10-09',
    recallSuccessCount: 5
  },
  {
    id: 'lc_3',
    term: 'der Kaffee -> einen Kaffee (Akkusativ)',
    explanation: 'Masculine direct objects take "einen / den" in the Akkusativ',
    category: 'grammar',
    gender: 'der',
    masteryLevel: 5,
    chapterOrigin: 'Kapitel 2: Im Café',
    lastReviewedDate: '2026-10-08',
    recallSuccessCount: 6
  },
  {
    id: 'lc_4',
    term: 'die Haltestelle',
    explanation: 'bus or transit stop (feminine)',
    category: 'vocabulary',
    gender: 'die',
    masteryLevel: 3,
    chapterOrigin: 'Kapitel 3: In der Stadt',
    lastReviewedDate: '2026-10-09',
    recallSuccessCount: 3
  },
  {
    id: 'lc_5',
    term: 'sprechen (du sprichst, er spricht)',
    explanation: 'Strong verb with vowel shift e -> i in 2nd/3rd person singular',
    category: 'grammar',
    masteryLevel: 4,
    chapterOrigin: 'Kapitel 1: Begrüßung',
    lastReviewedDate: '2026-10-07',
    recallSuccessCount: 4
  }
];

export const DEFAULT_CHAPTER_MASTERY_LOGS: ChapterMasteryLog[] = [
  {
    id: 'cml_1',
    chapterId: 'kapitel_1',
    chapterTitle: 'Kapitel 1: Begrüßung, Herkunft & Vorstellung',
    masteredItemsCount: 8,
    totalConcepts: 10,
    dateMastered: '2026-10-07',
    injectedReviewCount: 12
  },
  {
    id: 'cml_2',
    chapterId: 'kapitel_2',
    chapterTitle: 'Kapitel 2: Im Café, Bestellen & der Akkusativ',
    masteredItemsCount: 7,
    totalConcepts: 9,
    dateMastered: '2026-10-08',
    injectedReviewCount: 8
  }
];
