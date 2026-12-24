// ============================================================================
// Vercel Serverless Function: /api/tryon
// 將 GEMINI_API_KEY 安全保存在伺服器端，讓訪客無需填入 API Key 即可進行真實 AI 換裝
// ============================================================================

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '15mb'
    }
  }
};

export default async function handler(req, res) {
  if (req.method === 'GET') {
    // 供前端偵測後端是否已設定好伺服器金鑰
    return res.status(200).json({
      available: Boolean(process.env.GEMINI_API_KEY),
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash-image'
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: '伺服器尚未設定 GEMINI_API_KEY 環境變數。'
    });
  }

  try {
    const { parts, model } = req.body || {};
    if (!Array.isArray(parts) || parts.length < 2) {
      return res.status(400).json({ error: '缺少必要圖片或提示詞參數。' });
    }

    const targetModel = model || process.env.GEMINI_MODEL || 'gemini-2.5-flash-image';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      targetModel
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

    const data = await upstream.json();
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: data?.error?.message || `Gemini API 錯誤 (HTTP ${upstream.status})`
      });
    }

    const candidates = data?.candidates || [];
    for (const cand of candidates) {
      const resParts = cand?.content?.parts || [];
      for (const part of resParts) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType || 'image/png';
          return res.status(200).json({
            imageUrl: `data:${mime};base64,${part.inlineData.data}`,
            model: targetModel
          });
        }
      }
    }

    return res.status(502).json({
      error: 'AI 模型未回傳圖片，請稍後再試或更換一張正面清晰照片。'
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || '伺服器內部錯誤'
    });
  }
}
