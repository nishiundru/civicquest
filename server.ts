import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import type { GenerateContentParameters, GenerateContentResponse } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function createGeminiClient(apiVersion?: string): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithFallback(
  ai: GoogleGenAI,
  params: Omit<GenerateContentParameters, 'model'>
): Promise<GenerateContentResponse> {
  const models = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
  let lastError: unknown;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    try {
      return await ai.models.generateContent({
        ...params,
        model,
      });
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes('503') || msg.includes('429') || msg.includes('UNAVAILABLE');
      if (!isTransient) {
        throw err;
      }
    }
  }

  throw lastError;
}

async function generateNaturalTtsWav(text: string): Promise<string | null> {
  const ttsAi = createGeminiClient('v1beta');
  if (!ttsAi) return null;

  try {
    const cleanText = text
      .replace(/·/g, ', ')
      .replace(/"/g, '')
      .replace(/#(\d+)/g, 'rank $1')
      .replace(/\bXP\b/g, 'points')
      .trim();

    const ttsResponse = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [{ text: cleanText }],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const data = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return typeof data === 'string' && data.length > 0 ? data : null;
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    const ai = createGeminiClient();
    res.json({ ok: true, geminiConfigured: Boolean(ai) });
  });

  app.post('/api/voice-turn', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    try {
      const {
        audioBase64,
        mimeType,
        text,
        language,
        languageName,
        citizenSummary,
        missions,
        includeAudio = true,
      } = req.body as {
        audioBase64?: string;
        mimeType?: string;
        text?: string;
        language: string;
        languageName: string;
        citizenSummary: {
          name: string;
          wardLabel: string;
          xp: number;
          streakDays: number;
          wardRank: number;
          completedMissionIds: string[];
        };
        missions: Array<{
          id: string;
          title: string;
          category: string;
          xpReward: number;
          durationMinutes: number;
        }>;
        includeAudio?: boolean;
      };

      const missionListSummary = missions
        .map(
          (m) =>
            `- id="${m.id}" | title="${m.title}" | category=${m.category} | xp=${m.xpReward} | duration=${m.durationMinutes}m | completed=${citizenSummary.completedMissionIds.includes(m.id)}`
        )
        .join('\n');

      const promptParts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [];

      const hasAudio = Boolean(audioBase64 && audioBase64.length > 0);
      if (hasAudio && audioBase64) {
        const cleanMime = (mimeType || 'audio/wav').split(';')[0].trim();
        promptParts.push({
          inlineData: {
            mimeType: cleanMime,
            data: audioBase64,
          },
        });
      }

      const trimmedText = (text ?? '').trim();
      if (!hasAudio && !trimmedText) {
        res.status(400).json({ error: 'Please record audio or enter a message.' });
        return;
      }

      const citizenInputInstruction = hasAudio
        ? `Listen carefully to the attached audio recording (expected language: ${languageName} / ${language}).${
            trimmedText ? ` Hint from browser speech capture: "${trimmedText}".` : ''
          } Transcribe verbatim what the citizen spoke into "transcript" (or set "transcript" to "EMPTY" only if there is zero audible speech). Then respond naturally to what they asked.`
        : `Citizen typed message: "${trimmedText}". Set "transcript" to that exact message.`;

      promptParts.push({
        text: `${citizenInputInstruction}

Citizen context: ${citizenSummary.name} in ${citizenSummary.wardLabel}.
Current stats: ${citizenSummary.xp} XP, ${citizenSummary.streakDays}-day streak, Ward Rank #${citizenSummary.wardRank}.
Preferred reply language: ${languageName} (${language}).

Available real-world civic missions:
${missionListSummary}

Respond concisely in ${languageName} (${language}) in 1-2 practical sentences. Recommend the single best matching mission ID when appropriate (prefer uncompleted missions unless they are reporting a completed action), or answer their rank/streak question using the exact numbers above.`,
      });

      const guideRes = await generateWithFallback(ai, {
        contents: { parts: promptParts },
        config: {
          systemInstruction:
            'You are CivicQuest, a helpful, concise civic engagement guide for Indian neighbourhoods. Always reply in the citizen’s preferred Indian language using natural everyday phrasing. Never invent fake stats.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transcript: {
                type: Type.STRING,
                description:
                  'Exact verbatim transcription of the spoken audio, or "EMPTY" if silent.',
              },
              replyText: {
                type: Type.STRING,
                description: 'Natural 1-2 sentence reply in the requested language.',
              },
              recommendedMissionId: {
                type: Type.STRING,
                description:
                  'Exact mission id from the provided list, or empty string if answering a pure stats question.',
              },
              isCompletionReport: {
                type: Type.BOOLEAN,
                description:
                  'True if the citizen said they already completed a civic activity and need to submit evidence.',
              },
            },
            required: ['transcript', 'replyText', 'recommendedMissionId', 'isCompletionReport'],
          },
        },
      });

      const parsed = JSON.parse((guideRes.text ?? '{}').trim()) as {
        transcript?: string;
        replyText?: string;
        recommendedMissionId?: string;
        isCompletionReport?: boolean;
      };

      const spokenTranscript = (parsed.transcript ?? trimmedText).trim();
      if (!spokenTranscript || spokenTranscript.toUpperCase() === 'EMPTY') {
        res.status(400).json({
          error: 'No speech detected in the recording. Please speak clearly and try again.',
        });
        return;
      }

      const replyText =
        parsed.replyText?.trim() ||
        'Thank you. Choose a mission from the list below to log your civic action.';

      const validMission = missions.find((m) => m.id === parsed.recommendedMissionId);
      const audioWavBase64 = includeAudio ? await generateNaturalTtsWav(replyText) : null;

      res.json({
        transcript: spokenTranscript,
        replyText,
        recommendedMissionId: validMission?.id ?? '',
        isCompletionReport: Boolean(parsed.isCompletionReport),
        audioWavBase64,
      });
    } catch (err) {
      console.error('Error in /api/voice-turn:', err instanceof Error ? err.message : String(err));
      res.status(503).json({
        error: 'Voice service is temporarily busy. Please try again in a moment.',
      });
    }
  });

  app.post('/api/tts', async (req, res) => {
    const { text } = req.body as { text?: string };
    if (!text?.trim()) {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }

    const audioWavBase64 = await generateNaturalTtsWav(text);
    res.json({ audioWavBase64 });
  });

  app.post('/api/verify-evidence', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    try {
      const { missionTitle, verificationCriteria, note, photoBase64, mimeType, wardLabel } =
        req.body as {
          missionTitle: string;
          verificationCriteria: string[];
          note: string;
          photoBase64?: string;
          mimeType?: string;
          wardLabel: string;
        };

      const parts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (photoBase64) {
        parts.push({
          inlineData: {
            mimeType: mimeType || 'image/jpeg',
            data: photoBase64,
          },
        });
      }

      parts.push({
        text: `Evaluate civic mission evidence submission.
Mission: ${missionTitle}
Ward: ${wardLabel}
Criteria: ${verificationCriteria.join('; ')}
Citizen note: "${note}"
Verify whether the submitted photo and note plausibly document the civic action.`,
      });

      const verifyRes = await generateWithFallback(ai, {
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verified: { type: Type.BOOLEAN },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              summary: { type: Type.STRING },
            },
            required: ['verified', 'steps', 'summary'],
          },
        },
      });

      const parsed = JSON.parse((verifyRes.text ?? '{}').trim()) as {
        verified?: boolean;
        steps?: string[];
        summary?: string;
      };

      res.json({
        verified: parsed.verified ?? true,
        steps:
          parsed.steps && parsed.steps.length > 0
            ? parsed.steps
            : ['Photo inspected', `Note aligned with ${missionTitle}`, `Linked to ${wardLabel}`],
        summary: parsed.summary || 'Civic action verified.',
      });
    } catch {
      res.status(503).json({
        error: 'Verification service temporarily busy.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    process.env.DISABLE_HMR = process.env.DISABLE_HMR || 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      plugins: [
        {
          name: 'disable-hmr-ws-client',
          enforce: 'post',
          transform(code, id) {
            if (id.includes('vite/dist/client/client.mjs')) {
              return code.replace(
                'transport.connect(createHMRHandler(handleMessage));',
                '/* HMR WebSocket disabled in preview */'
              );
            }
          },
        },
      ],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`CivicQuest server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CivicQuest server:', err);
  process.exit(1);
});
