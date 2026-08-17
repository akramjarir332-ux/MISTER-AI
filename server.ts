import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Initialize GoogleGenAI SDK with server-side safety & User-Agent header
const getGeminiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  try {
    return new GoogleGenAI({
      apiKey: apiKey.trim(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.warn('Failed to initialize GoogleGenAI client:', err);
    return null;
  }
};

// Models to try in order of capability & availability
const GEMINI_TEXT_MODELS = [
  'gemini-3.7-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite',
];

/**
 * Executes a Gemini generateContent request with multi-model fallback and retry on 503/429 spikes
 */
async function generateGeminiContentWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: string;
    systemInstruction?: string;
    responseSchema?: any;
    responseMimeType?: string;
  }
): Promise<{ text: string; modelUsed: string } | null> {
  for (const model of GEMINI_TEXT_MODELS) {
    // Attempt up to 2 tries per model with brief backoff for transient 503/429 spikes
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const config: any = {};
        if (params.systemInstruction) config.systemInstruction = params.systemInstruction;
        if (params.responseMimeType) config.responseMimeType = params.responseMimeType;
        if (params.responseSchema) config.responseSchema = params.responseSchema;

        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config,
        });

        if (response && response.text) {
          return { text: response.text, modelUsed: model };
        }
      } catch (err: any) {
        const errMsg = err?.message || String(err);
        const isTransient = errMsg.includes('503') || errMsg.includes('429') || errMsg.includes('UNAVAILABLE') || errMsg.includes('high demand') || errMsg.includes('RESOURCE_EXHAUSTED');
        
        if (isTransient && attempt === 0) {
          // Brief pause before retry
          await new Promise((r) => setTimeout(r, 450));
          continue;
        }
        // If not transient or second attempt failed, break to next model
        break;
      }
    }
  }
  return null;
}

// Comprehensive Arabic-to-English Cinematic Translation & Keyword Dictionary
const ARABIC_CINEMATIC_DICTIONARY: Record<string, string> = {
  'سيارة': 'luxury sports car drifting',
  'سيارات': 'supercars convoy racing',
  'رجل': 'cinematic male protagonist with intense gaze',
  'رجال': 'group of charismatic warriors',
  'شخصية': 'striking cinematic character in heroic pose',
  'بطل': 'heroic warrior character in cinematic armor',
  'فتاة': 'graceful female protagonist with expressive eyes',
  'امرأة': 'elegant woman with cinematic atmospheric lighting',
  'ملك': 'majestic king in royal robes on throne',
  'ملكة': 'regal queen with glittering royal crown',
  'فارس': 'desert knight in dark flowing cape on stallion',
  'أسد': 'majestic roaring lion with golden mane',
  'نمر': 'stealthy majestic tiger in jungle foliage',
  'ذئب': 'howling majestic white wolf on snowy cliff',
  'خيل': 'powerful black Arabian stallion running at sunrise',
  'حصان': 'majestic Arabian horse gallop in golden desert',
  'صقر': 'majestic golden falcon soaring through sky',
  'طائر': 'exotic bird soaring through golden rays',
  'فضاء': 'breathtaking deep space cosmos with glowing nebula and galaxies',
  'كوكب': 'alien planet with vibrant rings and floating moons',
  'رائد فضاء': 'astronaut in futuristic suit looking into deep space nebula',
  'مجرة': 'spiral galaxy with glowing interstellar dust',
  'بحر': 'epic ocean with towering volumetric turquoise waves and spray',
  'محيط': 'vast ocean with deep blue water and bioluminescent creatures',
  'شاطئ': 'tropical sunset beach with gentle reflective waves',
  'سفينة': 'ancient pirate galleon sailing through stormy sea',
  'صحراء': 'endless cinematic golden sand dunes with wind ripples',
  'واحة': 'luxurious green oasis with crystal reflective pool',
  'أهرامات': 'majestic ancient pyramids during glowing sunset',
  'مدينة': 'futuristic cyberpunk megacity with neon holographic billboards',
  'شارع': 'wet asphalt night city street reflecting neon lights',
  'نيون': 'glowing neon signs and cyberpunk synthwave aesthetic',
  'طبيعة': 'pristine lush green alpine forest with misty mountain peaks',
  'غابة': 'ancient mystical forest with rays of sunlight filtering through ancient trees',
  'شلال': 'magnificent cascading waterfall with crystal spray and rainbow',
  'جبل': 'snow-capped mountain range under starry night sky',
  'مطر': 'cinematic heavy rain with bokeh drops and water reflections',
  'عاصفة': 'epic thunderstorm with dynamic lightning strikes',
  'ثلج': 'winter blizzard with soft falling snowflakes and frost crystals',
  'نار': 'intense roaring magical fire with glowing sparks and heat distortion',
  'بركان': 'active volcano erupting molten lava streams into dark sky',
  'انفجار': 'epic cinematic slow-motion shockwave explosion with fiery embers',
  'روبوت': 'futuristic advanced humanoid cyborg robot with glowing cyan optical sensors',
  'ذكاء اصطناعي': 'cybernetic neural network core with holographic data streams',
  'أنمي': 'makoto shinkai style high quality anime landscape with lush colors',
  'كرتون': 'pixar 3D animated character with expressive features',
  'سحر': 'mystical sorcerer conjuring swirling glowing arcane runes and spells',
  'تنين': 'fearsome winged dragon breathing ethereal fire in rocky canyon',
  'قلعة': 'grand medieval fantasy castle on high mountain cliff',
  'حرب': 'epic cinematic medieval battle with dramatic smoke and banners',
  'طيارة': 'modern supersonic fighter jet breaking sound barrier at sunset',
  'طائرة': 'futuristic sci-fi spacecraft flying over alien landscape',
  'غروب': 'gorgeous golden hour sunset with purple and orange gradient clouds',
  'شروق': 'breathtaking morning sunrise with misty golden rays',
  'ليل': 'starry twilight night with glowing full moon and soft clouds',
};

function translateAndEnrichArabicPrompt(arabicText: string, style?: string): string {
  let enriched = arabicText;
  const words = arabicText.split(/[\s,،.]+/);
  const matchedKeywords: string[] = [];

  for (const w of words) {
    const cleanWord = w.trim();
    if (ARABIC_CINEMATIC_DICTIONARY[cleanWord]) {
      matchedKeywords.push(ARABIC_CINEMATIC_DICTIONARY[cleanWord]);
    }
  }

  const keywordEn = matchedKeywords.length > 0 ? matchedKeywords.join(', ') : 'cinematic composition, photorealistic subject';
  return `${keywordEn}, expressive depth, atmospheric lighting, 8k resolution, ${style || 'cinematic'} style, octane render, masterpiece visual clarity`;
}
const DATA_DIR = path.join(process.cwd(), '.data');
const VIDEOS_FILE = path.join(DATA_DIR, 'saved_videos.json');
const VIDEOS_MEDIA_DIR = path.join(DATA_DIR, 'videos');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(VIDEOS_MEDIA_DIR)) {
    fs.mkdirSync(VIDEOS_MEDIA_DIR, { recursive: true });
  }
  if (!fs.existsSync(VIDEOS_FILE)) {
    fs.writeFileSync(VIDEOS_FILE, JSON.stringify([]));
  }
}

function loadSavedVideos() {
  try {
    ensureDataDir();
    const data = fs.readFileSync(VIDEOS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error loading saved videos:', err);
    return [];
  }
}

function saveVideosToDisk(videos: any[]) {
  try {
    ensureDataDir();
    fs.writeFileSync(VIDEOS_FILE, JSON.stringify(videos, null, 2));
  } catch (err) {
    console.error('Error saving videos to disk:', err);
  }
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Mister AI Video Generator' });
});

// Prompt Enhancer via Multi-Model Gemini Pipeline with Instant Offline Fallback
app.post('/api/gemini/enhance-prompt', async (req, res) => {
  const { prompt, style, cameraMotion } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const isArabic = /[\u0600-\u06FF]/.test(prompt);
  const fallbackEn = isArabic ? translateAndEnrichArabicPrompt(prompt, style) : `${prompt}, ultra-cinematic 8k lighting, photorealistic textures, dynamic volumetric smoke, masterpiece visual, smooth motion, octane render, shallow depth of field`;

  const defaultResult = {
    success: true,
    enhancedPromptEn: fallbackEn,
    enhancedPromptAr: `${prompt}، إضاءة سينمائية خلابة وتفاصيل دقيقة بجودة 8K وألوان سينمائية هوليوودية`,
    suggestedSoundtrack: 'epic-orchestral',
    suggestedVoiceover: prompt,
  };

  const ai = getGeminiClient();
  if (!ai) {
    return res.json(defaultResult);
  }

  try {
    const systemPrompt = `You are a world-class Hollywood cinematographer and AI Video Prompt Engineer for Mister AI Video.
Your job is to transform a simple user idea into a high-octane, visually stunning, photorealistic cinematic video prompt.
Style: ${style || 'cinematic'}
Camera Motion: ${cameraMotion || 'zoom-in'}

Return JSON containing:
- enhancedPromptEn: Highly descriptive English prompt with lighting, volumetric fog, camera lens, color grading, particle physics, 8k resolution keywords.
- enhancedPromptAr: A rich and poetic Arabic description of the visual scene.
- suggestedSoundtrack: recommended music mood (cyberpunk-synth, epic-orchestral, lofi-chill, action-dramatic, or ambient-peaceful).
- suggestedVoiceover: A short 1-2 sentence dramatic voiceover script in Arabic to accompany the video clip.`;

    const geminiResp = await generateGeminiContentWithFallback(ai, {
      contents: `Enhance this prompt: "${prompt}"`,
      systemInstruction: systemPrompt,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          enhancedPromptEn: { type: Type.STRING },
          enhancedPromptAr: { type: Type.STRING },
          suggestedSoundtrack: { type: Type.STRING },
          suggestedVoiceover: { type: Type.STRING },
        },
        required: ['enhancedPromptEn', 'enhancedPromptAr', 'suggestedSoundtrack', 'suggestedVoiceover'],
      },
    });

    if (geminiResp && geminiResp.text) {
      const parsed = JSON.parse(geminiResp.text);
      return res.json({
        success: true,
        enhancedPromptEn: parsed.enhancedPromptEn || defaultResult.enhancedPromptEn,
        enhancedPromptAr: parsed.enhancedPromptAr || defaultResult.enhancedPromptAr,
        suggestedSoundtrack: parsed.suggestedSoundtrack || defaultResult.suggestedSoundtrack,
        suggestedVoiceover: parsed.suggestedVoiceover || defaultResult.suggestedVoiceover,
      });
    }

    return res.json(defaultResult);
  } catch (error: any) {
    return res.json(defaultResult);
  }
});

// Smart Story Breakdown to Multi-Scene Storyboard
app.post('/api/gemini/breakdown-story', async (req, res) => {
  const { story, style } = req.body;
  if (!story) {
    return res.status(400).json({ error: 'Story is required' });
  }

  // Robust fallback generator
  const generateFallbackScenes = () => {
    const paragraphs = (story || '')
      .split('\n')
      .map((p: string) => p.trim())
      .filter((p: string) => p.length > 5);

    const baseSections = paragraphs.length >= 2 ? paragraphs : [
      'البداية واكتشاف العالم المحيط وظهور الشخصيات الرئيسية',
      'تصاعد الأحداث والبحث عن الحقيقة ومواجهة التحديات',
      'اللحظة الحاسمة والمواجهة الكبرى والانتصار العظيم'
    ];

    const characterNames = ['البطل', 'القائد ساري', 'فارس الظلام', 'الدكتورة مريم', 'الراوي'];
    const motions = ['zoom-in', 'pan-right', 'orbit', 'fpv-drone', 'zoom-out'];

    return baseSections.slice(0, 5).map((text: string, idx: number) => ({
      id: `scene-${Date.now()}-${idx + 1}`,
      sceneNumber: idx + 1,
      title: `المشهد ${idx + 1}: ${text.slice(0, 25)}...`,
      prompt: translateAndEnrichArabicPrompt(text, style),
      characterName: characterNames[idx % characterNames.length],
      characterDialogue: text.slice(0, 90),
      narrationText: text,
      durationSeconds: 5,
      cameraMotion: motions[idx % motions.length],
      style: style || 'cinematic',
      subtitleText: text.slice(0, 80),
      status: 'idle',
    }));
  };

  const ai = getGeminiClient();
  if (!ai) {
    return res.json({
      success: true,
      storyTitle: 'مشروع قصة سينمائية متعددة المشاهد',
      scenes: generateFallbackScenes(),
    });
  }

  try {
    const systemInstruction = `You are an expert AI Film Director and Storyboard Master.
Analyze the user's long story and break it down into 3 to 5 distinct, sequential cinematic video scenes featuring speaking characters and dynamic narrative motion.
For each scene, output:
1. sceneNumber: 1, 2, 3...
2. title: Catchy Arabic title for the scene
3. promptEn: High-fidelity visual prompt in English for the AI video generator (focus on characters, facial expressions, actions, environment, lighting, cinematic camera movement)
4. characterName: Arabic name of the character speaking or featured in this scene (e.g. "القائد ساري", "فارس الظلام", "الدكتورة مريم", "الراوي", "الروبوت إكس")
5. characterDialogue: Arabic spoken dialogue line that the character speaks out loud in this scene
6. narrationText: Arabic narration sentence to be spoken by AI voiceover during this scene
7. durationSeconds: Duration (between 4 and 7 seconds)
8. cameraMotion: one of ['zoom-in', 'zoom-out', 'pan-left', 'pan-right', 'orbit', 'fpv-drone', 'static']
9. subtitleText: Short readable Arabic subtitle line for on-screen display`;

    const geminiResp = await generateGeminiContentWithFallback(ai, {
      contents: `Break down this story into cinematic scenes with talking characters for video generation in style: "${style || 'cinematic'}":\n\n${story}`,
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          storyTitle: { type: Type.STRING },
          scenes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                sceneNumber: { type: Type.INTEGER },
                title: { type: Type.STRING },
                promptEn: { type: Type.STRING },
                characterName: { type: Type.STRING },
                characterDialogue: { type: Type.STRING },
                narrationText: { type: Type.STRING },
                durationSeconds: { type: Type.INTEGER },
                cameraMotion: { type: Type.STRING },
                subtitleText: { type: Type.STRING },
              },
              required: ['sceneNumber', 'title', 'promptEn', 'characterName', 'characterDialogue', 'narrationText', 'durationSeconds', 'cameraMotion', 'subtitleText'],
            },
          },
        },
        required: ['storyTitle', 'scenes'],
      },
    });

    if (geminiResp && geminiResp.text) {
      const parsed = JSON.parse(geminiResp.text);
      const scenesWithIds = (parsed.scenes || []).map((s: any, idx: number) => ({
        id: `scene-${Date.now()}-${idx + 1}`,
        sceneNumber: s.sceneNumber || idx + 1,
        title: s.title || `المشهد ${idx + 1}`,
        prompt: s.promptEn,
        characterName: s.characterName || (idx % 2 === 0 ? 'البطل' : 'الراوي'),
        characterDialogue: s.characterDialogue || s.narrationText,
        narrationText: s.narrationText,
        durationSeconds: s.durationSeconds || 5,
        cameraMotion: s.cameraMotion || 'zoom-in',
        style: style || 'cinematic',
        subtitleText: s.subtitleText || s.characterDialogue || s.narrationText,
        status: 'idle',
      }));

      return res.json({
        success: true,
        storyTitle: parsed.storyTitle || 'قصة سينمائية جديدة',
        scenes: scenesWithIds.length > 0 ? scenesWithIds : generateFallbackScenes(),
      });
    }

    return res.json({
      success: true,
      storyTitle: 'مشروع قصة سينمائية متكاملة',
      scenes: generateFallbackScenes(),
    });
  } catch (error: any) {
    res.json({
      success: true,
      storyTitle: 'مشروع قصة سينمائية متكاملة',
      scenes: generateFallbackScenes(),
    });
  }
});

// Keyword-driven high quality photographic & cinematic fallback catalog (Unsplash 4K / Curated Assets)
const CINEMATIC_THEME_ASSETS: { keywords: string[]; url: string }[] = [
  { keywords: ['car', 'سيارة', 'supercar', 'speed', 'drifting', 'bmw', 'mercedes', 'ferrari', 'lamborghini', 'porsche', 'racing', 'سباق'], url: 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['man', 'رجل', 'character', 'شخصية', 'hero', 'بطل', 'protagonist', 'warrior', 'فارس', 'شخص'], url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['woman', 'امرأة', 'girl', 'فتاة', 'female', 'queen', 'ملكة', 'أميرة', 'princess'], url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['lion', 'أسد', 'tiger', 'نمر', 'animal', 'حيوان', 'wildlife', 'safari', 'cheetah', 'wolf', 'ذئب'], url: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['horse', 'حصان', 'خيل', 'فرس', 'desert knight', 'فارس عربي'], url: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['space', 'فضاء', 'galaxy', 'مجرة', 'stars', 'astronaut', 'رائد فضاء', 'planet', 'كوكب', 'cosmos', 'nebula'], url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['cyberpunk', 'سايبربانك', 'neon', 'نيون', 'future', 'مستقبل', 'tokyo', 'مدينة', 'night city', 'sci-fi', 'تقنية'], url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['ocean', 'بحر', 'محيط', 'waves', 'أمواج', 'water', 'ماء', 'beach', 'شاطئ', 'underwater', 'غوص', 'سفينة', 'ship'], url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['sunset', 'غروب', 'sunrise', 'شروق', 'golden hour', 'sky', 'سماء', 'sun'], url: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['nature', 'طبيعة', 'forest', 'غابة', 'trees', 'أشجار', 'jungle', 'green', 'mountain', 'جبل', 'river', 'نهر'], url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['anime', 'أنمي', 'manga', 'cartoon', 'كرتون', 'shinkai', 'ghibli', 'animation'], url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['robot', 'روبوت', 'ai', 'ذكاء', 'cyborg', 'mecha', 'android', 'technology', 'آلة'], url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['fantasy', 'فانتازيا', 'magic', 'سحر', 'dragon', 'تنين', 'castle', 'قلعة', 'warrior', 'خيال'], url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['desert', 'صحراء', 'sand', 'رمال', 'dunes', 'camel', 'جمال', 'oasis', 'واحة', 'مصر', 'أهرامات', 'pyramids'], url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['rain', 'مطر', 'storm', 'عاصفة', 'lightning', 'برق', 'dark', 'ظلام', 'moody', 'ليل'], url: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['city', 'مدينة', 'building', 'ناطحات', 'architecture', 'عمارة', 'street', 'شارع'], url: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?w=1280&q=85&auto=format&fit=crop' },
  { keywords: ['fire', 'نار', 'flame', 'لهب', 'volcano', 'بركان', 'explosion', 'انفجار'], url: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=1280&q=85&auto=format&fit=crop' },
];

function getBestCuratedImage(promptText: string, styleText: string): string {
  const combined = `${promptText} ${styleText}`.toLowerCase();
  for (const item of CINEMATIC_THEME_ASSETS) {
    if (item.keywords.some(k => combined.includes(k.toLowerCase()))) {
      return item.url;
    }
  }
  // Default cinematic master shot
  return 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1280&q=85&auto=format&fit=crop';
}

// Proxy endpoint for external images to bypass CORS in iFrame
app.get('/api/proxy-image', async (req, res) => {
  const targetUrl = req.query.url as string;
  if (!targetUrl) return res.status(400).send('URL required');
  try {
    const fetchResp = await fetch(targetUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    });
    if (!fetchResp.ok) throw new Error(`Fetch status: ${fetchResp.status}`);
    const buffer = Buffer.from(await fetchResp.arrayBuffer());
    const contentType = fetchResp.headers.get('content-type') || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(buffer);
  } catch (err: any) {
    console.warn('Proxy image fallback for URL:', targetUrl, err.message);
    const fallbackUrl = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1280&q=80&auto=format&fit=crop';
    try {
      const fbResp = await fetch(fallbackUrl);
      const buffer = Buffer.from(await fbResp.arrayBuffer());
      res.setHeader('Content-Type', 'image/jpeg');
      res.send(buffer);
    } catch {
      res.status(500).send('Image error');
    }
  }
});

// AI Visual & Video Frame Generator (Returns image/frame asset)
app.post('/api/gemini/generate-visual', async (req, res) => {
  const { prompt, style, aspectRatio } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  let englishPrompt = prompt;

  let width = 1280;
  let height = 720;
  let arParam = '16:9';

  if (aspectRatio === '9:16') {
    arParam = '9:16';
    width = 720;
    height = 1280;
  } else if (aspectRatio === '1:1') {
    arParam = '1:1';
    width = 960;
    height = 960;
  }

  const seed = Math.floor(Math.random() * 1000000);

  try {
    // Detect Arabic / non-English and use Gemini multi-model fallback or smart dictionary
    const isArabic = /[\u0600-\u06FF]/.test(prompt);
    if (isArabic) {
      englishPrompt = translateAndEnrichArabicPrompt(prompt, style);
    }

    const ai = getGeminiClient();
    if (ai && (isArabic || prompt.length < 30)) {
      try {
        const enhanceResp = await generateGeminiContentWithFallback(ai, {
          contents: `Convert this video prompt into a highly descriptive English image prompt for cinematic AI video generation. Keep the core subject, add lighting, 8k resolution, cinematic atmosphere, style: ${style || 'cinematic'}. Return ONLY the enhanced English prompt without quotes or intro:\n\nPrompt: "${prompt}"`,
        });
        if (enhanceResp && enhanceResp.text && enhanceResp.text.trim()) {
          englishPrompt = enhanceResp.text.trim().replace(/^["']|["']$/g, '');
        }
      } catch {
        // Fallback is already established in englishPrompt via translateAndEnrichArabicPrompt
      }
    }

    const cleanPrompt = encodeURIComponent(`${englishPrompt}, ${style || 'cinematic'} style, cinematic lighting, 8k resolution, photorealistic masterpiece, sharp focus, octane render`);
    const pollinationsUrl = `https://image.pollinations.ai/prompt/${cleanPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true&enhance=true`;

    let finalImageUrl = pollinationsUrl;
    let isBase64 = false;

    // Attempt fast server-side download to convert to Base64 (eliminates client CORS completely)
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4500); // 4.5s max wait

      const pResp = await fetch(pollinationsUrl, {
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      });
      clearTimeout(timeoutId);

      if (pResp.ok) {
        const arrayBuf = await pResp.arrayBuffer();
        const b64 = Buffer.from(arrayBuf).toString('base64');
        const mime = pResp.headers.get('content-type') || 'image/jpeg';
        finalImageUrl = `data:${mime};base64,${b64}`;
        isBase64 = true;
      } else {
        throw new Error(`Pollinations HTTP ${pResp.status}`);
      }
    } catch (fetchErr) {
      console.warn('AI visual fetch fallback to curated cinematic 8K asset:', (fetchErr as any)?.message);
      // Pick best curated photo and fetch as base64 or proxy
      const curatedUrl = getBestCuratedImage(prompt, style || 'cinematic');
      try {
        const cResp = await fetch(curatedUrl);
        if (cResp.ok) {
          const arrayBuf = await cResp.arrayBuffer();
          const b64 = Buffer.from(arrayBuf).toString('base64');
          finalImageUrl = `data:image/jpeg;base64,${b64}`;
          isBase64 = true;
        } else {
          finalImageUrl = `/api/proxy-image?url=${encodeURIComponent(curatedUrl)}`;
        }
      } catch {
        finalImageUrl = curatedUrl;
      }
    }

    res.json({
      success: true,
      imageUrl: finalImageUrl,
      aspectRatio: arParam,
      seed,
      englishPrompt,
      isBase64,
    });
  } catch (error: any) {
    console.warn('Graceful recovery in generate-visual:', error?.message || error);
    const fallbackImage = getBestCuratedImage(prompt, style || 'cinematic');
    res.json({
      success: true,
      imageUrl: fallbackImage,
      aspectRatio: arParam,
      seed,
      englishPrompt: prompt,
      isBase64: false,
    });
  }
});

// Saved Videos API
app.get('/api/videos', (req, res) => {
  const videos = loadSavedVideos();
  res.json({ success: true, videos });
});

app.post('/api/videos', (req, res) => {
  try {
    const newVideo = req.body;
    if (!newVideo || !newVideo.id) {
      return res.status(400).json({ error: 'Invalid video object' });
    }

    const current = loadSavedVideos();
    const updated = [newVideo, ...current.filter((v: any) => v.id !== newVideo.id)];
    saveVideosToDisk(updated);
    res.json({ success: true, video: newVideo });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/videos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const current = loadSavedVideos();
    const filtered = current.filter((v: any) => v.id !== id);
    saveVideosToDisk(filtered);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Video Streaming Static Route
app.use('/api/videos/stream', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Accept-Ranges', 'bytes');
  next();
}, express.static(VIDEOS_MEDIA_DIR));

// Video Blob Upload Endpoint for Persistent Video MP4/WebM Storage
app.post('/api/videos/upload-blob', (req, res) => {
  try {
    const { videoBase64, mimeType, filename } = req.body;
    if (!videoBase64) {
      return res.status(400).json({ error: 'videoBase64 is required' });
    }

    ensureDataDir();

    const ext = (mimeType && mimeType.includes('mp4')) ? 'mp4' : 'webm';
    const safeFilename = filename || `vid_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const filePath = path.join(VIDEOS_MEDIA_DIR, safeFilename);

    // Clean base64 prefix if present
    const cleanB64 = videoBase64.replace(/^data:video\/[a-zA-Z0-9]+;base64,/, '');
    const buffer = Buffer.from(cleanB64, 'base64');
    fs.writeFileSync(filePath, buffer);

    const videoUrl = `/api/videos/stream/${safeFilename}`;
    res.json({
      success: true,
      videoUrl,
      filename: safeFilename,
      sizeBytes: buffer.length,
    });
  } catch (err: any) {
    console.error('Error in upload-blob:', err);
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// Vite Middleware / Static Server
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`⚡ Mister AI Video server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
