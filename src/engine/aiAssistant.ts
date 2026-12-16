import { STUDIO_PRESETS } from '../data/presets';
import { STUDIO_SCENES } from '../data/backgroundsAndScenes';
import { TextPreset, ScenePreset } from '../types/studio';

export interface AIStyleSuggestionResult {
  preset: TextPreset;
  scene: ScenePreset;
  suggestedText?: string;
  explanationAr: string;
  source: 'offline-smart' | 'gemini-api';
}

export async function generateAIStyleFromPrompt(
  prompt: string,
  geminiApiKey?: string
): Promise<AIStyleSuggestionResult> {
  const q = prompt.trim().toLowerCase();

  // Optional live Gemini API call if user provides a key
  if (geminiApiKey && geminiApiKey.trim().length > 10) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey.trim()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Pick the best matching preset index (0 to ${STUDIO_PRESETS.length - 1}) and scene index (0 to ${STUDIO_SCENES.length - 1}) and a short 2-word Arabic/English headline for the user request: "${prompt}". Return strict JSON: {"presetIndex": number, "sceneIndex": number, "headline": string, "reasonAr": string}`,
                  },
                ],
              },
            ],
          }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const txt = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const match = txt.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          const preset = STUDIO_PRESETS[Math.min(STUDIO_PRESETS.length - 1, Math.max(0, parsed.presetIndex || 0))];
          const scene = STUDIO_SCENES[Math.min(STUDIO_SCENES.length - 1, Math.max(0, parsed.sceneIndex || 0))];
          return {
            preset,
            scene,
            suggestedText: parsed.headline || undefined,
            explanationAr: parsed.reasonAr || 'تم توليد التصميم عبر Gemini AI بنجاح.',
            source: 'gemini-api',
          };
        }
      }
    } catch {
      // Fallback cleanly to Offline Smart Engine
    }
  }

  // Offline Smart Engine (instant deterministic analysis)
  let presetId = 'pr-1';
  let sceneId = 'sc-1';
  let explanationAr = 'تم اختيار خامة الذهب الفاخر مع إضاءة مسرحية دافئة.';
  let suggestedText: string | undefined;

  if (/نيون|سايبر|cyber|neon|ليزر|rgb|ألعاب|بطولة|gaming|esports/.test(q)) {
    if (/نار|أحمر|حماس|fire|red|لايف|بث/.test(q)) {
      presetId = 'pr-31';
      sceneId = 'sc-15';
      suggestedText = 'بطولة الأبطال';
      explanationAr = 'نمط نيون أحمر ناري مع توهج Bloom وحلبة إضاءة بركانية.';
    } else if (/أزرق|كهرب|blue|esport/.test(q)) {
      presetId = 'pr-30';
      sceneId = 'sc-7';
      suggestedText = 'ESPORTS PRO';
      explanationAr = 'نيون أزرق كهربائي مع أرضية شبكة الألعاب وتوهج ساطع.';
    } else {
      presetId = 'pr-35';
      sceneId = 'sc-2';
      suggestedText = 'CYBER ARENA';
      explanationAr = 'نيون مزدوج سايبربانك مع إضاءة خلفية وتوهج سينمائي.';
    }
  } else if (/خصم|تخفيض|عرض|سيل|sale|mega|تسوق|متجر/.test(q)) {
    if (/ذهب|فاخر|vip|ملكي/.test(q)) {
      presetId = 'pr-7';
      sceneId = 'sc-1';
      suggestedText = 'عروض ذهبية';
      explanationAr = 'أسود ملكي محاط بإطار ذهب 24 قيراط مناسب لإعلانات الفخامة.';
    } else {
      presetId = 'pr-8';
      sceneId = 'sc-24';
      suggestedText = 'خصم 70%';
      explanationAr = 'أحمر لامع مع إطار ذهبي بارز وميلان إعلاني جذاب.';
    }
  } else if (/زجاج|كريستال|شفاف|glass|crystal|ثلج/.test(q)) {
    presetId = 'pr-46';
    sceneId = 'sc-20';
    suggestedText = 'كريستال نقي';
    explanationAr = 'خامة كريستال شفافة بانعكاس عالٍ وكهف إضاءة جليدي.';
  } else if (/كاندي|أطفال|مرح|بالون|حلو|candy|kids|bubble/.test(q)) {
    presetId = 'pr-41';
    sceneId = 'sc-10';
    suggestedText = 'عالم المرح';
    explanationAr = 'حروف فقاعات منفوخة بلمعان البلاستيك اللامع وإضاءة مبهجة.';
  } else if (/كروم|فضة|معدن|تيتانيوم|شركة|هوية|chrome|silver|corporate/.test(q)) {
    presetId = 'pr-3';
    sceneId = 'sc-13';
    suggestedText = 'ALGAMMAL';
    explanationAr = 'كروم مرآة فائق اللمعان مع صالة بلاتينيوم احترافية.';
  } else if (/رمضان|عيد|إسلام|تراث|خط|ramadan|islamic/.test(q)) {
    presetId = 'pr-21';
    sceneId = 'sc-8';
    suggestedText = 'رمضان كريم';
    explanationAr = 'نقش ذهب 24 قيراط بزخرفة هندسية إسلامية على مسرح ليلي.';
  } else if (/خشن|مطفي|كربون|rough|carbon/.test(q)) {
    presetId = 'pr-4';
    sceneId = 'sc-22';
    suggestedText = 'قوة المعدن';
    explanationAr = 'ذهب مصقول خشن بلمسة صناعية قوية وإضاءة استوديو مركزة.';
  } else if (/ذهب|ملكي|فخم|gold|luxury/.test(q)) {
    presetId = 'pr-1';
    sceneId = 'sc-1';
    suggestedText = 'فخامة الملكية';
    explanationAr = 'ذهب لامع طبيعي مع حواف دائرية وإطار مزدوج وإضاءة دافئة.';
  }

  const preset = STUDIO_PRESETS.find((x) => x.id === presetId) || STUDIO_PRESETS[0];
  const scene = STUDIO_SCENES.find((x) => x.id === sceneId) || STUDIO_SCENES[0];

  return {
    preset,
    scene,
    suggestedText,
    explanationAr,
    source: 'offline-smart',
  };
}
