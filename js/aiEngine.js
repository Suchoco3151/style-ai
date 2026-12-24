// ============================================================================
// AI 虛擬試穿引擎：支援 Gemini 真實圖像合成 API 與免 Key 互動展示模式 (Demo Mode)
// ============================================================================

import { STYLES_CATALOG, buildCustomStyleConfig } from './stylesData.js';

const STORAGE_KEY_API = 'styleai_gemini_api_key';
const STORAGE_KEY_MODEL = 'styleai_gemini_model';

let serverBackendCache = null; // { available: boolean, model: string }

export async function detectServerBackend() {
  if (serverBackendCache !== null) return serverBackendCache;
  try {
    const res = await fetch('/api/tryon', { method: 'GET' });
    if (res.ok) {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const data = await res.json();
        serverBackendCache = {
          available: Boolean(data.available),
          model: data.model || 'gemini-2.5-flash-image'
        };
        return serverBackendCache;
      }
    }
  } catch (_) {}
  serverBackendCache = { available: false, model: '' };
  return serverBackendCache;
}

export function getEngineSettings() {
  return {
    apiKey: localStorage.getItem(STORAGE_KEY_API) || '',
    model: localStorage.getItem(STORAGE_KEY_MODEL) || 'gemini-2.5-flash-image'
  };
}

export function saveEngineSettings({ apiKey, model }) {
  if (apiKey && apiKey.trim()) {
    localStorage.setItem(STORAGE_KEY_API, apiKey.trim());
  } else {
    localStorage.removeItem(STORAGE_KEY_API);
  }
  if (model) {
    localStorage.setItem(STORAGE_KEY_MODEL, model);
  }
}

function parseDataUrl(dataUrl) {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('圖片格式無法解析，請重新上傳 JPG 或 PNG 圖片。');
  }
  return { mimeType: match[1], data: match[2] };
}

function resolveStyleConfig(styleId, customStyleText) {
  if (styleId === 'custom') {
    return buildCustomStyleConfig(customStyleText);
  }
  return STYLES_CATALOG[styleId] || STYLES_CATALOG.korean;
}

function buildStylingPrompt({ mode, styleId, customStyleText, bodyProfile, outfit, productStrategy, referenceStrategy }) {
  const style = resolveStyleConfig(styleId, customStyleText);
  const genderText =
    bodyProfile.gender === 'male'
      ? 'male'
      : bodyProfile.gender === 'neutral'
      ? 'gender-neutral / unisex'
      : 'female';

  const baseConstraints = [
    'You are an expert high-fashion AI virtual try-on studio.',
    'CRITICAL: Preserve the exact person from Image 1 — keep their face, facial features, skin tone, hair, expression, pose, and natural background lighting unchanged.',
    `Respect the person's body proportions accurately: height ${bodyProfile.height}cm, weight ${bodyProfile.weight}kg (BMI ${bodyProfile.bmi}, ${genderText} silhouette, recommended fit ${bodyProfile.recommendedSize}). Ensure natural fabric drape, realistic wrinkles, shadows, and proper garment length for their stature.`,
    'Produce a photorealistic, magazine-quality full/three-quarter fashion photograph with zero artifacts.'
  ];

  if (mode === 'reference') {
    if (referenceStrategy === 'inspired') {
      return [
        ...baseConstraints,
        'Task: Transfer the outfit styling, silhouette, and key fashion elements worn in Image 2 (the reference outfit photo) onto the person in Image 1.',
        `Adapt the fit and details gracefully to harmonize with the "${style.name}" (${style.enName}) direction (${style.promptKeywords}) and the user's height/weight proportions.`,
        'Do NOT copy the face or body of the model in Image 2 — ONLY transfer the clothing outfit onto the person from Image 1.'
      ].join('\n');
    }
    return [
      ...baseConstraints,
      'Task: Extract the COMPLETE clothing outfit worn in Image 2 (reference outfit photo) — including exact garments, cut, colors, patterns, textures, layering, and accessories — and dress the person in Image 1 in that exact outfit.',
      'CRITICAL: Do NOT copy the face, hair, or identity from Image 2. Keep Image 1’s exact person, face, pose, and background while seamlessly transferring the full outfit from Image 2 onto Image 1.'
    ].join('\n');
  }

  if (mode === 'product') {
    if (productStrategy === 'single') {
      return [
        ...baseConstraints,
        'Task: Dress the person in Image 1 with the exact clothing garment shown in Image 2.',
        'Keep the rest of the person’s outfit and background consistent while seamlessly fitting the new garment onto their body.'
      ].join('\n');
    }
    return [
      ...baseConstraints,
      `Task: Dress the person in Image 1 with the exact clothing garment shown in Image 2 as the centerpiece, and style the rest of the complete outfit in "${style.name}" (${style.enName}) style.`,
      `Style direction: ${style.promptKeywords}.`,
      `Complementary pieces to harmonize with the uploaded garment: Bottom: ${outfit.bottom.name}; Shoes: ${outfit.shoes.name}; Accessory: ${outfit.accessory.name}.`
    ].join('\n');
  }

  return [
    ...baseConstraints,
    `Task: Replace the person's clothing in Image 1 with a complete "${style.name}" (${style.enName}) outfit:`,
    `- Outer / Layer: ${outfit.outer.name}`,
    `- Top: ${outfit.top.name}`,
    `- Bottom: ${outfit.bottom.name}`,
    `- Shoes: ${outfit.shoes.name}`,
    `- Accessory: ${outfit.accessory.name}`,
    `Style direction: ${style.promptKeywords}.`
  ].join('\n');
}

// 呼叫 Google Gemini REST API 進行真實虛擬試穿
async function runGeminiTryOn(params, { apiKey, model }, onProgress) {
  onProgress?.('正在連接 Gemini 多模態試穿模型…', '傳送自拍與身形比例參數');
  const prompt = buildStylingPrompt(params);
  const selfiePart = parseDataUrl(params.selfieDataUrl);

  const parts = [
    { text: prompt },
    { inlineData: { mimeType: selfiePart.mimeType, data: selfiePart.data } }
  ];

  if (params.mode === 'product' && params.garmentDataUrl) {
    const garmentPart = parseDataUrl(params.garmentDataUrl);
    parts.push({ inlineData: { mimeType: garmentPart.mimeType, data: garmentPart.data } });
  } else if (params.mode === 'reference' && params.referenceDataUrl) {
    const refPart = parseDataUrl(params.referenceDataUrl);
    parts.push({ inlineData: { mimeType: refPart.mimeType, data: refPart.data } });
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  onProgress?.('AI 正在計算版型垂墜與光影合成…', `使用模型：${model}`);
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseModalities: ['IMAGE', 'TEXT']
      }
    })
  });

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const errJson = await response.json();
      detail = errJson?.error?.message || detail;
    } catch (_) {}
    throw new Error(`Gemini API 呼叫失敗：${detail}`);
  }

  const data = await response.json();
  const candidates = data?.candidates || [];
  for (const cand of candidates) {
    const resParts = cand?.content?.parts || [];
    for (const part of resParts) {
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType || 'image/png';
        return {
          imageUrl: `data:${mime};base64,${part.inlineData.data}`,
          engine: 'gemini',
          note: `已透過 ${model} 完成真實 AI 試穿合成`
        };
      }
    }
  }

  throw new Error('模型未回傳圖片，請確認選擇的模型支援圖像生成，或稍後再試。');
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('圖片載入失敗'));
    img.src = src;
  });
}

// 免 Key 互動展示模式：使用 Canvas 進行風格調色、單品視覺合成與時尚 Lookbook 排版預覽
async function runDemoTryOn(params, onProgress) {
  const style = resolveStyleConfig(params.styleId, params.customStyleText);

  onProgress?.('正在偵測人像輪廓與身形比例…', `${params.bodyProfile.height}cm / ${params.bodyProfile.weight}kg`);
  await new Promise((r) => setTimeout(r, 520));

  onProgress?.(`正在套用「${style.name}」色彩與版型配置…`, style.summary);
  await new Promise((r) => setTimeout(r, 620));

  const selfieImg = await loadImage(params.selfieDataUrl);
  const canvas = document.createElement('canvas');
  const W = 720;
  const H = 960;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 以 cover 方式繪製人像並套用該風格專屬濾鏡色調
  const scale = Math.max(W / selfieImg.width, H / selfieImg.height);
  const drawW = selfieImg.width * scale;
  const drawH = selfieImg.height * scale;
  const offsetX = (W - drawW) / 2;
  const offsetY = (H - drawH) / 2;

  ctx.save();
  ctx.filter = style.vibeFilter;
  ctx.drawImage(selfieImg, offsetX, offsetY, drawW, drawH);
  ctx.restore();

  // 柔和風格色調疊加（模擬該風格專屬棚拍光影）
  const tintGrad = ctx.createLinearGradient(0, 0, W, H);
  tintGrad.addColorStop(0, `${style.palette[0]}26`);
  tintGrad.addColorStop(1, `${style.palette[2]}33`);
  ctx.fillStyle = tintGrad;
  ctx.fillRect(0, 0, W, H);

  // 如果是單品實拍模式或範例圖套用模式，在右上角疊加高質感參考服裝合成卡
  const overlaySrc =
    params.mode === 'product'
      ? params.garmentDataUrl
      : params.mode === 'reference'
      ? params.referenceDataUrl
      : null;

  if (overlaySrc) {
    const refImg = await loadImage(overlaySrc);
    const cardW = 198;
    const cardH = 248;
    const cx = W - cardW - 24;
    const cy = 26;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.24)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    roundRect(ctx, cx, cy, cardW, cardH, 16);
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRect(ctx, cx + 10, cy + 10, cardW - 20, cardH - 54, 10);
    ctx.clip();
    const gScale = Math.max((cardW - 20) / refImg.width, (cardH - 54) / refImg.height);
    const gW = refImg.width * gScale;
    const gH = refImg.height * gScale;
    ctx.drawImage(refImg, cx + 10 + (cardW - 20 - gW) / 2, cy + 10 + (cardH - 54 - gH) / 2, gW, gH);
    ctx.restore();

    ctx.fillStyle = '#171615';
    ctx.font = '600 14px "Noto Sans TC", sans-serif';
    ctx.fillText(params.mode === 'reference' ? '套用範例服裝' : '目標試穿單品', cx + 14, cy + cardH - 24);
    ctx.fillStyle = '#8C867C';
    ctx.font = '500 12px "Noto Sans TC", sans-serif';
    const subLabel =
      params.mode === 'reference'
        ? params.referenceStrategy === 'exact'
          ? '整套服裝復刻模式'
          : '參考風格微調模式'
        : params.productStrategy === 'single'
        ? '單品替換模式'
        : '整套風格延伸';
    ctx.fillText(subLabel, cx + 14, cy + cardH - 7);
  }

  // 底部時尚雜誌感 Lookbook 資訊遮罩
  const bottomGrad = ctx.createLinearGradient(0, H - 250, 0, H);
  bottomGrad.addColorStop(0, 'rgba(23,22,21,0)');
  bottomGrad.addColorStop(0.45, 'rgba(23,22,21,0.62)');
  bottomGrad.addColorStop(1, 'rgba(23,22,21,0.88)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, H - 250, W, 250);

  // 風格色票點
  style.palette.forEach((hex, idx) => {
    ctx.beginPath();
    ctx.arc(36 + idx * 26, H - 134, 8, 0, Math.PI * 2);
    ctx.fillStyle = hex;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 34px "Cormorant Garamond", "Noto Serif TC", serif';
  ctx.fillText(`${style.name} · ${style.enName}`, 28, H - 82);

  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.font = '400 16px "Noto Sans TC", sans-serif';
  const outfitLine = `${params.outfit.outer.name} / ${params.outfit.top.name} / ${params.outfit.bottom.name}`;
  ctx.fillText(outfitLine.slice(0, 40), 28, H - 48);

  ctx.fillStyle = 'rgba(242,208,169,0.95)';
  ctx.font = '500 14px "Inter", "Noto Sans TC", sans-serif';
  ctx.fillText(
    `FIT PROFILE: ${params.bodyProfile.height}cm · ${params.bodyProfile.weight}kg · 建議尺碼 ${params.bodyProfile.recommendedSize}  |  DEMO PREVIEW`,
    28,
    H - 20
  );

  return {
    imageUrl: canvas.toDataURL('image/jpeg', 0.92),
    engine: 'demo',
    note: '目前為免 Key 互動展示預覽（點擊右上角填入 Gemini API Key 即可開啟真實 AI 換裝合成）'
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// 呼叫伺服器端 /api/tryon（免填 Key 真實試穿）
async function runServerTryOn(params, model, onProgress) {
  onProgress?.('正在連接雲端 AI 換裝引擎…', '安全伺服器模式（免填 API Key）');
  const prompt = buildStylingPrompt(params);
  const selfiePart = parseDataUrl(params.selfieDataUrl);

  const parts = [
    { text: prompt },
    { inlineData: { mimeType: selfiePart.mimeType, data: selfiePart.data } }
  ];

  if (params.mode === 'product' && params.garmentDataUrl) {
    const garmentPart = parseDataUrl(params.garmentDataUrl);
    parts.push({ inlineData: { mimeType: garmentPart.mimeType, data: garmentPart.data } });
  } else if (params.mode === 'reference' && params.referenceDataUrl) {
    const refPart = parseDataUrl(params.referenceDataUrl);
    parts.push({ inlineData: { mimeType: refPart.mimeType, data: refPart.data } });
  }

  onProgress?.('AI 正在計算版型垂墜與光影合成…', `使用模型：${model}`);
  const response = await fetch('/api/tryon', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ parts, model })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.imageUrl) {
    throw new Error(data.error || `雲端試穿呼叫失敗 (HTTP ${response.status})`);
  }

  return {
    imageUrl: data.imageUrl,
    engine: 'gemini',
    note: `已透過雲端 AI 引擎 (${data.model || model}) 完成真實換裝`
  };
}

export async function generateTryOn(params, onProgress) {
  const settings = getEngineSettings();
  if (settings.apiKey) {
    return await runGeminiTryOn(params, settings, onProgress);
  }
  const backend = await detectServerBackend();
  if (backend.available) {
    return await runServerTryOn(params, settings.model || backend.model, onProgress);
  }
  return await runDemoTryOn(params, onProgress);
}
