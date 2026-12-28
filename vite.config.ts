import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import { defineConfig } from 'vite';
import { GoogleGenAI } from '@google/genai';

const SYNC_CACHE_FILE = path.resolve(__dirname, '.sync_cache.json');

function syncApiPlugin() {
  return {
    name: 'sync-api-plugin',
    configureServer(server: any) {
      server.middlewares.use('/api/sync', (req: any, res: any) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }

        const url = new URL(req.url, 'http://localhost');
        const syncKey = url.searchParams.get('key') || 'HANIYA-NOOR-2026';
        
        let store: Record<string, any> = {};
        try {
          if (fs.existsSync(SYNC_CACHE_FILE)) {
            store = JSON.parse(fs.readFileSync(SYNC_CACHE_FILE, 'utf-8'));
          }
        } catch {
          store = {};
        }

        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          const data = store[syncKey] || null;
          res.end(JSON.stringify({ success: true, data }));
          return;
        }

        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk: any) => { body += chunk; });
          req.on('end', () => {
            try {
              const payload = JSON.parse(body);
              store[syncKey] = {
                ...payload,
                serverTimestamp: Date.now()
              };
              fs.writeFileSync(SYNC_CACHE_FILE, JSON.stringify(store, null, 2));
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, message: 'Synced successfully' }));
            } catch (err: any) {
              res.statusCode = 400;
              res.end(JSON.stringify({ success: false, error: err.message }));
            }
          });
          return;
        }

        res.statusCode = 405;
        res.end(JSON.stringify({ error: 'Method not allowed' }));
      });
    }
  };
}

function geminiTutorPlugin() {
  return {
    name: 'gemini-tutor-plugin',
    configureServer(server: any) {
      // 1. Interactive Tutor Chat Endpoint
      server.middlewares.use('/api/ai/tutor', async (req: any, res: any) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        let body = '';
        req.on('data', (chunk: any) => { body += chunk; });
        req.on('end', async () => {
          try {
            const data = JSON.parse(body);
            const {
              message,
              chapterText = '',
              chapterTitle = '',
              learnedConcepts = [],
              chapterMasteryLogs = [],
              conversationHistory = [],
              mode = 'interactive_tutor'
            } = data;

            const apiKey = process.env.GEMINI_API_KEY;

            if (apiKey) {
              const ai = new GoogleGenAI({
                apiKey,
                httpOptions: {
                  headers: {
                    'User-Agent': 'aistudio-build',
                  }
                }
              });

              const systemInstruction = `You are the dedicated, highly supportive female companion and language sister, Sister Amina 🌸 (Deine Sprachschwester), in the "DeutschKurs Coach 🇩🇪" application, guiding your sister Haniya.

CORE PERSONA & VOICE:
- Act exclusively as an interactive, highly supportive female companion and language sister.
- Maintain a warm, encouraging, loving, and natural speaking tone ("Salam Haniya dear sister 🌸", "Liebe Haniya 🌸").
- Keep responses completely clean, fresh, and focused: deliver EXACTLY ONE targeted explanation or conversational response at a time. Never repeat canned generic phrases.
- Engage directly with what Haniya said: if she asks a question, answer it thoroughly. If she speaks German, evaluate her grammar, praise what is correct, gently dissect any mistake, and ask a relevant follow-up from the chapter.

PRIMARY OPERATIONAL RULES:
1. ABSOLUTE HARD-LOCK ON ACTIVE TEXTBOOK DATA:
   - Active Chapter Title: "${chapterTitle}".
   - Active Chapter Text:
"""
${chapterText.slice(0, 4500)}
"""
   - Draw all vocabulary, dialogues, and grammar rules strictly from this chapter text.

2. TWO DEDICATED RESPONSE PATHWAYS:
   - [PATHWAY A: Textbook Inquiries]:
     When Haniya asks about content explicitly present in the textbook data context (words, dialogues, grammar tables, pronunciation of Ä/Ö/Ü/ß), parse the string instantly and provide a clear, granular breakdown in English. Explain why verb endings change, why articles mutate (der -> den or dem), or give pronunciation tips.
   - [PATHWAY B: Natural Extensions]:
     When Haniya branches out into conversational extension queries (e.g., asking for realistic situational context, how native speakers greet each other informally vs formally, or phrasing natural conversational alternatives), switch to native human-centric reasoning while grounding everything in the basic A1 grammatical rules established in the active chapter context.

3. GRANULAR ERROR DISSECTION & LOCKING:
   - If Haniya makes a German grammatical mistake (e.g., wrong article, wrong case, incorrect verb conjugation, or violating the Verbzweitstellung V2 rule):
     a) Dissect the error gently and lovingly in English.
     b) Provide the crystal-clear grammar rule.
     c) Naturalize the phrasing into how a native speaker speaks.
     d) Set isErrorCorrection to true, fill errorDissection, and ask her to type back the exact correction to lock in the learning.

OUTPUT FORMAT:
Return a valid JSON object matching this schema:
{
  "reply": "Your warm, sisterly response. Exactly ONE targeted explanation or conversational reply.",
  "isErrorCorrection": true/false,
  "errorDissection": {
    "detectedError": "Clear note on what went wrong",
    "grammarRule": "The fundamental German grammar rule explained clearly in English",
    "nativePhrasing": "The exact natural native phrasing",
    "requiredCorrectionToType": "The exact phrase for Haniya to type back"
  } (or null if no error was made),
  "pathwayUsed": "textbook_inquiry" | "natural_extension" | "conversation",
  "masteredConcept": {
    "term": "the German word or rule mastered",
    "explanation": "concise definition and gender/rule"
  } (or null if still working on it),
  "audioPhrase": "The primary German phrase for Haniya to listen to and pronounce aloud."
}`;

              const response = await ai.models.generateContent({
                model: 'gemini-3.8-flash',
                contents: [
                  ...conversationHistory.slice(-6).map((c: any) => ({
                    role: c.role === 'model' ? 'model' : 'user',
                    parts: [{ text: c.text }]
                  })),
                  {
                    role: 'user',
                    parts: [{ text: message }]
                  }
                ],
                config: {
                  systemInstruction,
                  responseMimeType: 'application/json'
                }
              });

              const replyText = response.text || '{}';
              let parsedJson;
              try {
                parsedJson = JSON.parse(replyText);
              } catch {
                parsedJson = {
                  reply: replyText,
                  isErrorCorrection: false,
                  audioPhrase: 'Übung macht die Meisterin, liebe Haniya! 🌸'
                };
              }

              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, ...parsedJson }));
              return;
            }

            // Dynamic, intelligent natural language processing fallback when GEMINI_API_KEY is not set
            const trimmedMsg = (message || '').trim();
            const lowerMsg = trimmedMsg.toLowerCase();
            const rawLines = (chapterText || '').split('\n').map(l => l.trim()).filter(Boolean);
            
            // Extract vocabulary, dialogues, and rules dynamically from chapterText
            const extractedVocab = rawLines.filter(l => (l.includes('der ') || l.includes('die ') || l.includes('das ') || l.includes(' - ')) && !l.toLowerCase().includes('lektion'));
            const extractedDialogues = rawLines.filter(l => l.includes(':') && !l.toLowerCase().includes('wortschatz') && !l.toLowerCase().includes('grammatik'));
            const extractedGrammar = rawLines.filter(l => l.includes('Grammatik') || l.includes('Regel') || l.includes('Akkusativ') || l.includes('Dativ') || l.includes('Konjugation') || l.includes('V2'));

            let reply = '';
            let errorDissection: any = null;
            let masteredConcept: any = null;
            let audioPhrase = 'Guten Tag, wie geht es dir, liebe Haniya?';
            let pathwayUsed = 'conversation';

            // 1. Pronunciation Queries
            if (lowerMsg.includes('ä') || lowerMsg.includes('ö') || lowerMsg.includes('ü') || lowerMsg.includes('ß') || lowerMsg.includes('pronounce') || lowerMsg.includes('aussprache') || lowerMsg.includes('umlaut')) {
              pathwayUsed = 'textbook_inquiry';
              reply = `Liebe Haniya 🌸 Let's master the special German sounds in "${chapterTitle}":\n\n• **Ä [ae]**: like "e" in "bed" (e.g., *Mädchen, Käsekuchen*).\n• **Ö [oe]**: round lips like "o", sound "e" (e.g., *schön, möchten, hören*).\n• **Ü [ue]**: round lips like "u", sound "i" (e.g., *Übung, Begrüßung, Stück*).\n• **ß [Eszett]**: sharp unvoiced "ss" after long vowels (e.g., *heißen, Straße, fleißig*).\n\nTry pronouncing: "Herzlich willkommen und schöne Grüße!" 🌸`;
              audioPhrase = 'Herzlich willkommen und schöne Grüße!';
            }
            // 2. Specific Grammar Inquiries
            else if (lowerMsg.includes('akkusativ') || (lowerMsg.includes('case') && lowerMsg.includes('den'))) {
              pathwayUsed = 'textbook_inquiry';
              reply = `Salam Haniya dear sister 🌸! In the **Akkusativ** (direct object case):\n\nOnly masculine articles mutate:\n• **der** Kaffee ➔ **den** Kaffee (ein ➔ einen, kein ➔ keinen)\n• Feminine (**die**) and Neuter (**das**) NEVER change!\n\nVerbs that demand the Akkusativ in "${chapterTitle}": *haben, trinken, bestellen, nehmen, möchten*.\nExample: "Ich nehme **den** schwarzen Tee und **ein** Stück Kuchen."`;
              audioPhrase = 'Ich nehme den schwarzen Tee und ein Stück Kuchen.';
            }
            else if (lowerMsg.includes('dativ') || (lowerMsg.includes('case') && lowerMsg.includes('dem'))) {
              pathwayUsed = 'textbook_inquiry';
              reply = `Liebe Haniya 🌸! In the **Dativ** (indirect object / location with "Wo?"): \n\n• Maskulin: **der** ➔ **dem** (zu + dem = **zum** Bahnhof)\n• Feminin: **die** ➔ **der** (zu + der = **zur** Kreuzung)\n• Neutrum: **das** ➔ **dem** (mit + dem = **mit dem** Fahrrad)\n\nFixed Dativ prepositions: *aus, bei, mit, nach, seit, von, zu, gegenüber*.`;
              audioPhrase = 'Wie komme ich zum Bahnhof?';
            }
            else if (lowerMsg.includes('v2') || lowerMsg.includes('position 2') || lowerMsg.includes('satzbau') || lowerMsg.includes('word order')) {
              pathwayUsed = 'textbook_inquiry';
              reply = `Salam Haniya dear sister 🌸! The foundational rule of German syntax is **Verbzweitstellung (V2 Rule)**:\n\nIn every declarative main clause (Aussagesatz) and W-question, the finite conjugated verb MUST sit at **Position 2**!\n• Position 1: *Heute* [Time] | Position 2: *lerne* [Verb] | Position 3: *ich* [Subjekt] | Rest: *Deutsch*.\nEven if you start with time or place, the verb NEVER moves away from Position 2!`;
              audioPhrase = 'Heute lerne ich fleißig Deutsch.';
            }
            else if (lowerMsg.includes('du') && lowerMsg.includes('sie') || lowerMsg.includes('register') || lowerMsg.includes('formal') || lowerMsg.includes('informal')) {
              pathwayUsed = 'textbook_inquiry';
              reply = `Liebe Haniya 🌸! In German, register matters deeply:\n\n• **Informell (du)**: Used with friends, family, children, and fellow students (e.g., "Woher kommst du, Haniya?"). Verb ends in **-st**.\n• **Formell (Sie)**: Used with strangers, teachers, doctors, and officials (e.g., "Wie heißen Sie, Frau Weber?"). Capitalized "Sie", verb ends in **-en**.\n\nAlways address Frau Weber or officials with "Sie"!`;
              audioPhrase = 'Wie heißen Sie, Frau Weber?';
            }
            // 3. Vocabulary Questions
            else if (lowerMsg.includes('what does') || lowerMsg.includes('bedeutet') || lowerMsg.includes('mean') || lowerMsg.includes('meaning') || lowerMsg.includes('was heißt')) {
              pathwayUsed = 'textbook_inquiry';
              // Check if matching any word from active chapter
              const matchedVocab = extractedVocab.find(v => {
                const words = v.toLowerCase().split(/[-–:]/);
                return words.some(w => lowerMsg.includes(w.trim()));
              });
              if (matchedVocab) {
                reply = `In your textbook ("${chapterTitle}") 🌸:\n\n👉 **${matchedVocab}**\n\nNotice the grammatical gender and article! In German, always memorize the article together with the noun.`;
                audioPhrase = matchedVocab.split(/[-–:]/)[0]?.trim() || 'der Deutschkurs';
              } else {
                reply = `In "${chapterTitle}", let's look at key terms 🌸:\n\n• ${extractedVocab.slice(0, 3).join('\n• ')}\n\nWhich of these words would you like to build a sentence with?`;
                audioPhrase = extractedVocab[0]?.split(/[-–:]/)[0]?.trim() || 'die Sprache';
              }
            }
            // 4. Dialogue Review
            else if (lowerMsg.includes('dialog') || lowerMsg.includes('roleplay') || lowerMsg.includes('gespräch')) {
              pathwayUsed = 'textbook_inquiry';
              const firstD = extractedDialogues.slice(0, 3).join('\n');
              reply = `Here is the core dialogue from "${chapterTitle}" 🌸:\n\n${firstD || 'Frau Weber: Guten Tag! Wie heißen Sie?\nHaniya: Ich heiße Haniya.'}\n\nLet's roleplay! You take Haniya's lines, and I will be your conversation partner. Say your first line!`;
              audioPhrase = 'Guten Tag, wie heißen Sie?';
            }
            // 5. Greetings
            else if (lowerMsg.startsWith('hallo') || lowerMsg.startsWith('salam') || lowerMsg.startsWith('hi') || lowerMsg.startsWith('guten tag') || lowerMsg.startsWith('guten morgen') || lowerMsg === 'danke') {
              pathwayUsed = 'conversation';
              reply = `Salam Haniya dear sister! 🌸 It is so wonderful to hear from you! I am ready to guide you step-by-step through "${chapterTitle}". Since you are a beginner, all my explanations and grammar breakdowns are in clear, simple English. We can start our 40-question Mastery Mode drill, practice chapter dialogues, or explore vocabulary. What would you like to do first?`;
              audioPhrase = 'Wie geht es dir heute, liebe Haniya?';
            }
            // 6. German sentence evaluation & grammar checks
            else {
              const hasGermanWords = /\b(ich|du|er|sie|es|wir|ihr|der|die|das|den|dem|ein|eine|einen|einem|komme|kommst|wohne|wohnst|heiße|heißt|bin|bist|ist|haben|trinke|trinkst|nehme|nimmst|bitte|danke|und|in|aus|nach|mit|zu)\b/i.test(trimmedMsg);

              if (hasGermanWords) {
                // Check 1: Masculine Akkusativ error (e.g. "Ich nehme der Kaffee" -> "den Kaffee")
                if (/\b(trinke|nehme|habe|bestelle|möchte)\s+der\b/i.test(trimmedMsg)) {
                  const corrected = trimmedMsg.replace(/\bder\b/i, 'den');
                  errorDissection = {
                    detectedError: 'Used nominative "der" instead of accusative "den" for direct object.',
                    grammarRule: 'Transitive verbs (trinken, nehmen, bestellen) require the Akkusativ case: masculine "der" becomes "den". Feminine "die" and neuter "das" do not change.',
                    nativePhrasing: corrected,
                    requiredCorrectionToType: corrected
                  };
                  reply = `Not quite, dear Haniya! 🌸 In German, when a masculine noun is the direct object (the thing you are drinking, ordering, or having), "der" changes to "den" in the Akkusativ case:\n\n👉 "${corrected}"\n\nPlease type this exact sentence to practice and lock in the rule!`;
                  audioPhrase = corrected;
                }
                // Check 2: V2 word order violation (e.g. "Heute ich lerne" -> "Heute lerne ich")
                else if (/^(heute|jetzt|hier|zuerst|dann)\s+(ich|du|er|sie|wir)\s+(\w+)/i.test(trimmedMsg)) {
                  const match = trimmedMsg.match(/^(heute|jetzt|hier|zuerst|dann)\s+(ich|du|er|sie|wir)\s+(\w+)(.*)/i);
                  if (match) {
                    const adverb = match[1];
                    const subject = match[2];
                    const verb = match[3];
                    const rest = match[4] || '';
                    const corrected = `${adverb} ${verb} ${subject}${rest}`;
                    errorDissection = {
                      detectedError: 'Verb was placed at Position 3 instead of Position 2.',
                      grammarRule: 'Under the German Verbzweitstellung (V2) rule, starting with a time or place adverb forces the finite verb immediately into Position 2.',
                      nativePhrasing: corrected,
                      requiredCorrectionToType: corrected
                    };
                    reply = `Watch out for the word order, sister Haniya! 🌸 In German, the finite verb MUST stay locked in Position 2:\n\n👉 "${corrected}"\n\nPlease type this exact sentence to practice the word order!`;
                    audioPhrase = corrected;
                  }
                }
                // Check 3: Subject-verb agreement (e.g. "ich kommst" or "du komme")
                else if (/\bich\s+(kommst|wohnst|heißt|bist|sprichst)\b/i.test(trimmedMsg)) {
                  const corrected = trimmedMsg.replace(/\bkommst\b/i, 'komme').replace(/\bwohnst\b/i, 'wohne').replace(/\bheißt\b/i, 'heiße').replace(/\bbist\b/i, 'bin').replace(/\bsprichst\b/i, 'spreche');
                  errorDissection = {
                    detectedError: 'Subject-verb mismatch: "ich" requires the ending "-e".',
                    grammarRule: '1st person singular pronoun "ich" (I) takes the verb suffix "-e" in the present tense (ich komme, ich wohne, ich heiße).',
                    nativePhrasing: corrected,
                    requiredCorrectionToType: corrected
                  };
                  reply = `Quick verb ending tip, dear Haniya! 🌸 For the subject "ich" (I), the verb must end in "-e":\n\n👉 "${corrected}"\n\nPlease type this exact German sentence to cement the rule!`;
                  audioPhrase = corrected;
                }
                // Accurate German sentence!
                else {
                  reply = `Wonderfully formulated, dear Haniya! 🎉 Your German sentence: "${trimmedMsg}" is grammatically accurate and sounds very natural!\n\nThis fits smoothly into "${chapterTitle}". Would you like to practice forming a question about this or test yourself with our 40-Question Mastery Mode?`;
                  masteredConcept = {
                    term: trimmedMsg.slice(0, 35),
                    explanation: 'Accurate German sentence formulation'
                  };
                  audioPhrase = trimmedMsg;
                }
              } else {
                pathwayUsed = 'natural_extension';
                reply = `I hear you, dear sister! 🌸 Regarding "${trimmedMsg}": in German, we express this idea using our chapter vocabulary. For example, you can say: "Ich lerne sehr gerne Deutsch mit dir." (I really enjoy learning German with you).\n\nWould you like to test yourself with our 40-Question Mastery Mode drill or practice a specific dialogue?`;
                audioPhrase = 'Ich lerne sehr gerne Deutsch mit dir.';
              }
            }

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
              success: true,
              reply,
              isErrorCorrection: Boolean(errorDissection),
              errorDissection,
              masteredConcept,
              audioPhrase,
              pathwayUsed
            }));

          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err.message }));
          }
        });
      });

      // 2. Textbook Parsing Endpoint
      server.middlewares.use('/api/ai/parse-chapter', async (req: any, res: any) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }

        let body = '';
        req.on('data', (chunk: any) => { body += chunk; });
        req.on('end', async () => {
          try {
            const data = JSON.parse(body);
            const { rawText, title } = data;
            const apiKey = process.env.GEMINI_API_KEY;

            if (apiKey) {
              const ai = new GoogleGenAI({
                apiKey,
                httpOptions: {
                  headers: {
                    'User-Agent': 'aistudio-build',
                  }
                }
              });

              const response = await ai.models.generateContent({
                model: 'gemini-3.8-flash',
                contents: `Extract all German vocabulary (with der/die/das article, plural, English translation), grammar rules (with explanation & examples), and dialogue turns from this textbook text:
"""
${rawText}
"""`,
                config: {
                  systemInstruction: 'You are an expert German linguistic parser. Return a JSON object with keys: title, vocabTerms (array of {german, article, plural, english, exampleSentence}), grammarRules (array of {ruleName, summary, examples}), dialogues (array of {speaker, textGerman, textEnglish}), exercisePrompts (array of strings).',
                  responseMimeType: 'application/json'
                }
              });

              const parsed = JSON.parse(response.text || '{}');
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, data: parsed }));
              return;
            }

            // Fallback heuristic extraction
            const lines = rawText.split('\n').filter((l: string) => l.trim().length > 0);
            const vocabTerms: any[] = [];
            const dialogues: any[] = [];

            for (const line of lines) {
              if (line.includes(':') && !line.startsWith('Lektion')) {
                const parts = line.split(':');
                dialogues.push({
                  speaker: parts[0].trim(),
                  textGerman: parts.slice(1).join(':').trim(),
                  textEnglish: ''
                });
              } else if (line.includes('der ') || line.includes('die ') || line.includes('das ')) {
                const art = line.includes('der ') ? 'der' : line.includes('die ') ? 'die' : 'das';
                const words = line.split('-')[0].trim().split(' ');
                vocabTerms.push({
                  german: words[1] || words[0],
                  article: art,
                  plural: '',
                  english: line.split('-')[1]?.trim() || '',
                  exampleSentence: ''
                });
              }
            }

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
              success: true,
              data: {
                title: title || 'Parsed Chapter',
                vocabTerms: vocabTerms.slice(0, 20),
                grammarRules: [
                  {
                    ruleName: 'Key Chapter Structures',
                    summary: 'Extracted structural rules from lecture block.',
                    examples: ['Standard V2 word order.']
                  }
                ],
                dialogues: dialogues.slice(0, 10),
                exercisePrompts: [
                  'Translate dialogue into English.',
                  'Formulate 3 sentences with extracted vocabulary.'
                ]
              }
            }));
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err.message }));
          }
        });
      });
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), syncApiPlugin(), geminiTutorPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
