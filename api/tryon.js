// ============================================================================
// Vercel Serverless Function: /api/tryon
// 將 GEMINI_API_KEY 安全保存在伺服器端，並內建模型自動備援與清楚錯誤回報
// ============================================================================

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb'
    }
  }
};

async function callGeminiModel(apiKey, modelName, parts) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    modelName
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const upstream = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseModalities: ['IMAGE', 'TEXT']
      }
    })
  });

  const text = await upstream.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch (_) {
    data = { error: { message: text.slice(0, 200) } };
  }

  return { ok: upstream.ok, status: upstream.status, data };
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({
      available: Boolean(process.env.GEMINI_API_KEY),
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash-image'
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(503).json({
      error: 'Vercel 後端尚未設定 GEMINI_API_KEY 環境變數，請至 Settings → Environment Variables 新增並重新部署。'
    });
  }

  try {
    const { parts, model } = req.body || {};
    if (!Array.isArray(parts) || parts.length < 2) {
      return res.status(400).json({ error: '缺少必要圖片或提示詞參數。' });
    }

    const primaryModel = model || process.env.GEMINI_MODEL || 'gemini-2.5-flash-image';
    const fallbackModels = [
      primaryModel,
      'gemini-2.5-flash-image',
      'gemini-2.0-flash-exp-image-generation'
    ].filter((v, i, arr) => arr.indexOf(v) === i);

    let lastError = '未知錯誤';
    let lastStatus = 500;

    for (const candidateModel of fallbackModels) {
      const result = await callGeminiModel(apiKey, candidateModel, parts);
      if (result.ok) {
        const candidates = result.data?.candidates || [];
        for (const cand of candidates) {
          const resParts = cand?.content?.parts || [];
          for (const part of resParts) {
            if (part.inlineData?.data) {
              const mime = part.inlineData.mimeType || 'image/png';
              return res.status(200).json({
                imageUrl: `data:${mime};base64,${part.inlineData.data}`,
                model: candidateModel
              });
            }
          }
        }
        lastStatus = 502;
        lastError = `模型 (${candidateModel}) 未回傳圖片（可能觸發安全過濾或姿勢不清晰），請換一張照片再試。`;
        continue;
      }

      lastStatus = result.status;
      lastError = result.data?.error?.message || `HTTP ${result.status}`;
      // 404 或模型不支援時才自動嘗試下一個備援模型；若是 401/403/429 直接回報清楚原因
      if (result.status !== 404 && result.status !== 400) {
        break;
      }
    }

    return res.status(lastStatus).json({
      error: `Gemini 回報錯誤 (${lastStatus})：${lastError}`
    });
  } catch (err) {
    return res.status(500).json({
      error: `伺服器內部錯誤：${err?.message || 'Unknown error'}`
    });
  }
}
