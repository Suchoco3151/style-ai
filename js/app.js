// ============================================================================
// STYLÉ AI — 主互動控制器
// ============================================================================

import {
  STYLES_CATALOG,
  buildCustomStyleConfig,
  analyzeBodyProfile,
  generateRandomOutfit,
  createSamplePortraitDataUrl,
  createSampleGarmentDataUrl
} from './stylesData.js';
import {
  generateTryOn,
  getEngineSettings,
  saveEngineSettings,
  detectServerBackend
} from './aiEngine.js';

const state = {
  mode: 'shuffle', // 'shuffle' | 'product' | 'reference'
  styleId: 'korean',
  customStyleText: '',
  height: 165,
  weight: 54,
  gender: 'female',
  productStrategy: 'styled', // 'styled' | 'single'
  referenceStrategy: 'exact', // 'exact' | 'inspired'
  selfieDataUrl: null,
  garmentDataUrl: null,
  referenceImages: [], // [{ id, name, dataUrl }]
  activeReferenceId: null,
  outfit: null,
  lockedKeys: new Set(),
  history: [],
  activeHistoryId: null,
  isGenerating: false,
  cameraTarget: null, // 'selfie' | 'garment' | 'reference'
  cameraStream: null
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

// ---------- Toast ----------
let toastTimer = null;
function showToast(msg, durationMs = 3600) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), durationMs);
}

// ---------- Init ----------
function init() {
  renderStyleCards();
  state.outfit = generateRandomOutfit(state.styleId);
  updateBodyInsight();
  renderOutfitBreakdown();
  updateEngineBadge();
  bindEvents();

  // 預設先載入一組示範模特兒，讓用戶一打開就能立刻點擊體驗
  loadSampleSelfie('female', true);
}

function getActiveStyleConfig() {
  if (state.styleId === 'custom') {
    return buildCustomStyleConfig(state.customStyleText);
  }
  return STYLES_CATALOG[state.styleId] || STYLES_CATALOG.korean;
}

function syncCustomStyleBox() {
  const isCustom = state.styleId === 'custom';
  $('#customStyleBox')?.classList.toggle('active', isCustom);
  const badge = $('#customStyleBadge');
  if (badge) {
    badge.textContent = isCustom ? `已啟用：${state.customStyleText || '自訂風格'}` : '點擊輸入即可套用';
  }
  $$('[data-custom-preset]').forEach((btn) =>
    btn.classList.toggle('active', isCustom && btn.dataset.customPreset === state.customStyleText)
  );
}

function activateCustomStyle(text, silent = false) {
  const trimmed = (text || '').trim();
  if (!trimmed) {
    showToast('請輸入想要的風格，例如：泳裝、龐克風');
    return;
  }
  state.customStyleText = trimmed;
  state.styleId = 'custom';
  state.lockedKeys.clear();
  state.outfit = generateRandomOutfit('custom', null, state.lockedKeys, state.customStyleText);
  $('#customStyleInput').value = trimmed;
  renderStyleCards();
  syncCustomStyleBox();
  renderOutfitBreakdown();
  if (!silent) showToast(`已套用自訂風格「${trimmed}」`);
}

// ---------- Render 4 Style Cards ----------
function renderStyleCards() {
  const container = $('#stylesGrid');
  container.innerHTML = '';

  Object.values(STYLES_CATALOG).forEach((style) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `style-card ${style.id === state.styleId ? 'active' : ''}`;
    btn.dataset.styleId = style.id;
    btn.innerHTML = `
      <div class="style-card-top">
        <span class="style-name">${style.name}</span>
        <span class="style-en">${style.enName}</span>
      </div>
      <div class="style-tags">${style.summary}</div>
      <div class="swatches">
        ${style.palette.map((c) => `<span class="swatch" style="background:${c}"></span>`).join('')}
      </div>
    `;
    btn.addEventListener('click', () => {
      if (state.styleId === style.id) return;
      state.styleId = style.id;
      state.lockedKeys.clear();
      state.outfit = generateRandomOutfit(style.id);
      renderStyleCards();
      syncCustomStyleBox();
      renderOutfitBreakdown();
      showToast(`已切換至「${style.name}」並重新搭配單品`);
    });
    container.appendChild(btn);
  });
}

// ---------- Body Profile Insight ----------
function updateBodyInsight() {
  const profile = analyzeBodyProfile(state.height, state.weight, state.gender);
  $('#heightVal').textContent = state.height;
  $('#weightVal').textContent = state.weight;
  $('#bodyInsightText').innerHTML = `<strong>${profile.summaryText}</strong><br/>${profile.strategyTip}`;
  $('#stylistTipText').textContent = `${profile.summaryText} — ${profile.strategyTip}`;
  return profile;
}

// ---------- Outfit Breakdown List ----------
function renderOutfitBreakdown() {
  const style = getActiveStyleConfig();
  const modeLabel =
    state.mode === 'product'
      ? '單品實拍延伸提案'
      : state.mode === 'reference'
      ? '範例服裝套用模式'
      : '風格隨機提案';
  $('#lookbookKicker').textContent = `${style.enName.toUpperCase()} · ${modeLabel}`;
  $('#lookbookTitle').textContent = style.name;
  $('#lookbookNote').textContent = style.summary;

  const list = $('#outfitList');
  list.innerHTML = '';

  const order = ['outer', 'top', 'bottom', 'shoes', 'accessory'];
  order.forEach((key) => {
    const item = state.outfit[key];
    const isLocked = state.lockedKeys.has(key);
    const row = document.createElement('div');
    row.className = `outfit-item ${isLocked ? 'locked' : ''}`;
    row.innerHTML = `
      <div class="item-swatch" style="background:${item.color}"></div>
      <div class="item-info">
        <div class="item-cat">${item.category}</div>
        <div class="item-name">${item.name}</div>
        <div class="item-fit">${item.fitNote}</div>
      </div>
      <button class="lock-btn" type="button" title="${isLocked ? '取消鎖定' : '鎖定此單品，換一套時保留'}">
        ${isLocked ? '🔒' : '🔓'}
      </button>
    `;
    row.querySelector('.lock-btn').addEventListener('click', () => {
      if (state.lockedKeys.has(key)) {
        state.lockedKeys.delete(key);
      } else {
        state.lockedKeys.add(key);
      }
      renderOutfitBreakdown();
    });
    list.appendChild(row);
  });
}

// ---------- Image Loading & Auto-Compression Helpers ----------
// 自動將手機高解析度照片縮放壓縮至長邊 1024px 以內（約 100-180KB），避免超過 Vercel 4.5MB 上限並加速 AI 生成
function compressDataUrl(dataUrl, maxSide = 1024, quality = 0.86) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxSide || height > maxSide) {
        const ratio = Math.min(maxSide / width, maxSide / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const compressed = await compressDataUrl(reader.result);
      resolve(compressed);
    };
    reader.onerror = () => reject(new Error('讀取圖片失敗'));
    reader.readAsDataURL(file);
  });
}

function setSelfie(dataUrl, label = '已上傳自拍') {
  state.selfieDataUrl = dataUrl;
  $('#selfieThumb').src = dataUrl;
  $('#selfieFileName').textContent = label;
  $('#selfieEmpty').style.display = 'none';
  $('#selfiePreviewWrap').style.display = 'flex';
  $('#selfieDropzone').classList.add('has-image');
}

function setGarment(dataUrl, label = '目標單品') {
  state.garmentDataUrl = dataUrl;
  $('#garmentThumb').src = dataUrl;
  $('#garmentFileName').textContent = label;
  $('#garmentEmpty').style.display = 'none';
  $('#garmentPreviewWrap').style.display = 'flex';
  $('#garmentDropzone').classList.add('has-image');
}

function addReferenceImage(dataUrl, label = '服裝範例圖') {
  const id = `ref-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  state.referenceImages.unshift({ id, name: label, dataUrl });
  state.activeReferenceId = id;
  renderReferenceGallery();
}

function getActiveReference() {
  return state.referenceImages.find((r) => r.id === state.activeReferenceId) || null;
}

function renderReferenceGallery() {
  const hasAny = state.referenceImages.length > 0;
  $('#refEmpty').style.display = hasAny ? 'none' : 'flex';
  $('#refGalleryWrap').style.display = hasAny ? 'block' : 'none';
  $('#refDropzone').classList.toggle('has-image', hasAny);

  const container = $('#refGallery');
  container.innerHTML = '';
  state.referenceImages.forEach((item, idx) => {
    const isActive = item.id === state.activeReferenceId;
    const card = document.createElement('div');
    card.className = `ref-thumb-card ${isActive ? 'active' : ''}`;
    card.innerHTML = `
      <img src="${item.dataUrl}" alt="${item.name}" />
      <span class="ref-thumb-badge">${isActive ? '套用中' : `範例 ${idx + 1}`}</span>
      <button class="ref-thumb-remove" type="button" title="移除此範例圖">×</button>
    `;
    card.addEventListener('click', (e) => {
      if (e.target.closest('.ref-thumb-remove')) return;
      state.activeReferenceId = item.id;
      renderReferenceGallery();
      showToast(`已切換套用：${item.name}`);
    });
    card.querySelector('.ref-thumb-remove').addEventListener('click', (e) => {
      e.stopPropagation();
      state.referenceImages = state.referenceImages.filter((r) => r.id !== item.id);
      if (state.activeReferenceId === item.id) {
        state.activeReferenceId = state.referenceImages[0]?.id || null;
      }
      renderReferenceGallery();
    });
    container.appendChild(card);
  });
}

function loadSampleSelfie(variant, silent = false) {
  const url = createSamplePortraitDataUrl(variant);
  setSelfie(url, variant === 'female' ? '示範模特兒 A（164cm / 50kg）' : '示範模特兒 B（178cm / 70kg）');
  if (variant === 'female') {
    state.height = 164;
    state.weight = 50;
    state.gender = 'female';
  } else {
    state.height = 178;
    state.weight = 70;
    state.gender = 'male';
  }
  $('#heightSlider').value = state.height;
  $('#weightSlider').value = state.weight;
  syncGenderPills();
  updateBodyInsight();
  $$('[data-sample-selfie]').forEach((b) =>
    b.classList.toggle('active', b.dataset.sampleSelfie === variant)
  );
  if (!silent) showToast('已套用示範模特兒照片與身形數值');
}

function loadSampleGarment(type) {
  const url = createSampleGarmentDataUrl(type);
  const names = {
    denim: '示範單品・水洗丹寧夾克',
    blazer: '示範單品・燕麥西裝外套',
    french: '示範單品・法式條紋針織衫',
    linen: '示範單品・苔蘚綠棉麻襯衫'
  };
  setGarment(url, names[type] || '示範單品');
  $$('[data-sample-garment]').forEach((b) =>
    b.classList.toggle('active', b.dataset.sampleGarment === type)
  );
  showToast(`已載入${names[type]}`);
}

function syncGenderPills() {
  $$('.gender-pill').forEach((p) => p.classList.toggle('active', p.dataset.gender === state.gender));
}

// ---------- Comparison Slider ----------
function updateComparePosition(percent) {
  const pct = Math.max(0, Math.min(100, Number(percent)));
  $('#beforeWrap').style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
  $('#compareDivider').style.left = `${pct}%`;
  $('#compareRange').value = pct;
}

function showResultOnStage(record) {
  $('#canvasPlaceholder').style.display = 'none';
  $('#compareContainer').style.display = 'block';
  $('#stageToolbar').style.display = 'flex';
  $('#beforeImg').src = record.beforeUrl;
  $('#afterImg').src = record.afterUrl;
  $('#afterPillLabel').textContent =
    record.engine === 'gemini' ? `Gemini AI · ${record.styleName}` : `展示預覽 · ${record.styleName}`;
  // 預設顯示 22% 原圖、78% 穿搭後，一眼就能看到變化又能拖曳對比
  updateComparePosition(22);
}

// ---------- History Lookbook ----------
function renderHistory() {
  const bar = $('#historyBar');
  const list = $('#historyList');
  if (state.history.length === 0) {
    bar.style.display = 'none';
    return;
  }
  bar.style.display = 'block';
  list.innerHTML = '';

  state.history.forEach((rec) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `history-card ${rec.id === state.activeHistoryId ? 'active' : ''}`;
    card.innerHTML = `
      <img src="${rec.afterUrl}" alt="${rec.styleName}" />
      <div class="history-card-meta">
        <div class="history-card-style">${rec.styleName}</div>
        <div class="history-card-time">${rec.timeLabel}</div>
      </div>
    `;
    card.addEventListener('click', () => {
      state.activeHistoryId = rec.id;
      showResultOnStage(rec);
      renderHistory();
    });
    list.appendChild(card);
  });
}

// ---------- Generate Try-On ----------
async function handleGenerate() {
  if (state.isGenerating) return;
  if (!state.selfieDataUrl) {
    showToast('請先上傳自拍或選擇一位示範模特兒');
    return;
  }
  if (state.mode === 'product' && !state.garmentDataUrl) {
    showToast('請先上傳想要的單品照片，或點選下方示範單品');
    return;
  }
  const activeRef = getActiveReference();
  if (state.mode === 'reference' && !activeRef) {
    showToast('請先丟入至少一張服裝範例圖！');
    return;
  }

  state.isGenerating = true;
  $('#generateBtn').disabled = true;
  if ($('#mobileGenerateBtn')) $('#mobileGenerateBtn').disabled = true;
  $('#scanOverlay').classList.remove('hidden');

  if (window.innerWidth <= 1120) {
    $('#canvasFrame').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const bodyProfile = updateBodyInsight();
  const style = getActiveStyleConfig();

  try {
    const result = await generateTryOn(
      {
        mode: state.mode,
        styleId: state.styleId,
        customStyleText: state.customStyleText,
        bodyProfile,
        outfit: state.outfit,
        productStrategy: state.productStrategy,
        referenceStrategy: state.referenceStrategy,
        selfieDataUrl: state.selfieDataUrl,
        garmentDataUrl: state.garmentDataUrl,
        referenceDataUrl: activeRef?.dataUrl || null
      },
      (step, sub) => {
        $('#scanStep').textContent = step;
        $('#scanSub').textContent = sub || '';
      }
    );

    const now = new Date();
    const record = {
      id: `${Date.now()}`,
      beforeUrl: state.selfieDataUrl,
      afterUrl: result.imageUrl,
      styleName: style.name,
      engine: result.engine,
      timeLabel: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    };

    state.history.unshift(record);
    if (state.history.length > 10) state.history.pop();
    state.activeHistoryId = record.id;

    showResultOnStage(record);
    renderHistory();
    showToast(result.note);
  } catch (err) {
    console.error(err);
    showToast(err.message || '生成過程發生錯誤', 7500);
  } finally {
    state.isGenerating = false;
    $('#generateBtn').disabled = false;
    if ($('#mobileGenerateBtn')) $('#mobileGenerateBtn').disabled = false;
    $('#scanOverlay').classList.add('hidden');
  }
}

// ---------- Camera Capture ----------
function isMobileDevice() {
  return window.matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

async function openCamera(target) {
  // 手機裝置優先呼叫原生高畫質相機（前鏡頭自拍 / 後鏡頭拍衣服），免受限於瀏覽器 WebRTC 權限
  if (isMobileDevice()) {
    const nativeInput =
      target === 'selfie'
        ? $('#selfieNativeCamera')
        : target === 'reference'
        ? $('#refNativeCamera')
        : $('#garmentNativeCamera');
    if (nativeInput) {
      nativeInput.click();
      return;
    }
  }

  state.cameraTarget = target;
  $('#cameraModalTitle').textContent =
    target === 'selfie'
      ? '相機即時自拍'
      : target === 'reference'
      ? '相機拍攝服裝範例'
      : '相機實拍衣服單品';
  $('#cameraModal').classList.remove('hidden');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: target === 'selfie' ? 'user' : 'environment' },
      audio: false
    });
    state.cameraStream = stream;
    $('#cameraVideo').srcObject = stream;
  } catch (err) {
    closeCamera();
    showToast('無法存取相機，請確認瀏覽器權限或改用上傳照片');
  }
}

function closeCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
  $('#cameraVideo').srcObject = null;
  $('#cameraModal').classList.add('hidden');
}

function snapCameraPhoto() {
  const video = $('#cameraVideo');
  if (!video.videoWidth) return;
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);

  if (state.cameraTarget === 'selfie') {
    setSelfie(dataUrl, '即時相機自拍');
    $$('[data-sample-selfie]').forEach((b) => b.classList.remove('active'));
  } else if (state.cameraTarget === 'reference') {
    addReferenceImage(dataUrl, '相機拍攝範例圖');
  } else {
    setGarment(dataUrl, '即時實拍單品');
    $$('[data-sample-garment]').forEach((b) => b.classList.remove('active'));
  }
  closeCamera();
  showToast('拍攝完成！');
}

// ---------- Settings Badge & Modal ----------
async function updateEngineBadge() {
  const { apiKey, model } = getEngineSettings();
  const dot = $('#engineStatusDot');
  const text = $('#engineStatusText');
  if (apiKey) {
    dot.classList.add('live');
    text.textContent = `Gemini 真實試穿已連線（${model.replace('gemini-', '')}）`;
    return;
  }
  const backend = await detectServerBackend();
  if (backend.available) {
    dot.classList.add('live');
    text.textContent = '雲端真實 AI 試穿已啟用';
  } else {
    dot.classList.remove('live');
    text.textContent = '展示模式（點此填入 Gemini API Key）';
  }
}

// ---------- Event Binding ----------
function bindEvents() {
  // Mode tabs
  $$('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.mode = tab.dataset.mode;
      $$('.mode-tab').forEach((t) => {
        const active = t.dataset.mode === state.mode;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      const isProduct = state.mode === 'product';
      const isRef = state.mode === 'reference';
      $('#productPanel').classList.toggle('hidden', !isProduct);
      $('#referencePanel').classList.toggle('hidden', !isRef);
      const hasSecondPanel = isProduct || isRef;
      $('#metricsNum').textContent = hasSecondPanel ? '03' : '02';
      $('#stylesNum').textContent = hasSecondPanel ? '04' : '03';
      renderOutfitBreakdown();

      if (isProduct && !state.garmentDataUrl) {
        loadSampleGarment('denim');
      }
    });
  });

  // Selfie upload & dropzone
  const bindDropzone = (zoneSel, inputSel, onFile) => {
    const zone = $(zoneSel);
    const input = $(inputSel);
    input.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = await readFileAsDataUrl(file);
      onFile(url, file.name);
      input.value = '';
    });
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('dragover');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', async (e) => {
      e.preventDefault();
      zone.classList.remove('dragover');
      const file = e.dataTransfer.files?.[0];
      if (!file || !file.type.startsWith('image/')) return;
      const url = await readFileAsDataUrl(file);
      onFile(url, file.name);
    });
  };

  bindDropzone('#selfieDropzone', '#selfieInput', (url, name) => {
    setSelfie(url, name);
    $$('[data-sample-selfie]').forEach((b) => b.classList.remove('active'));
    showToast('自拍已上傳！');
  });

  bindDropzone('#garmentDropzone', '#garmentInput', (url, name) => {
    setGarment(url, name);
    $$('[data-sample-garment]').forEach((b) => b.classList.remove('active'));
    showToast('單品照片已上傳！');
  });

  // Reference outfit gallery (supports multi-file upload & drag-and-drop)
  const refZone = $('#refDropzone');
  const refInput = $('#refInput');
  const handleRefFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    for (const file of files) {
      const url = await readFileAsDataUrl(file);
      addReferenceImage(url, file.name);
    }
    showToast(`已加入 ${files.length} 張服裝範例圖！`);
  };
  refInput.addEventListener('change', async (e) => {
    await handleRefFiles(e.target.files);
    refInput.value = '';
  });
  refZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    refZone.classList.add('dragover');
  });
  refZone.addEventListener('dragleave', () => refZone.classList.remove('dragover'));
  refZone.addEventListener('drop', async (e) => {
    e.preventDefault();
    refZone.classList.remove('dragover');
    await handleRefFiles(e.dataTransfer.files);
  });

  $('#refUploadBtn').addEventListener('click', () => $('#refInput').click());
  $('#refAddMoreBtn').addEventListener('click', () => $('#refInput').click());
  $('#refCameraBtn').addEventListener('click', () => openCamera('reference'));
  $('#refClearBtn').addEventListener('click', () => {
    state.referenceImages = [];
    state.activeReferenceId = null;
    renderReferenceGallery();
    showToast('已清空範例圖庫');
  });
  $('#refNativeCamera').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    addReferenceImage(url, '手機拍攝範例圖');
    showToast('已加入服裝範例圖！');
    e.target.value = '';
  });
  $$('.ref-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.referenceStrategy = btn.dataset.refMode;
      $$('.ref-opt').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  $('#selfieUploadBtn').addEventListener('click', () => $('#selfieInput').click());
  $('#selfieChangeBtn').addEventListener('click', () => $('#selfieInput').click());
  $('#selfieCameraBtn').addEventListener('click', () => openCamera('selfie'));
  $('#selfieRetakeBtn').addEventListener('click', () => openCamera('selfie'));

  $('#selfieNativeCamera').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    setSelfie(url, '手機自拍照片');
    $$('[data-sample-selfie]').forEach((b) => b.classList.remove('active'));
    showToast('自拍拍攝完成！');
    e.target.value = '';
  });

  $('#garmentNativeCamera').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    setGarment(url, '手機實拍單品');
    $$('[data-sample-garment]').forEach((b) => b.classList.remove('active'));
    showToast('單品拍攝完成！');
    e.target.value = '';
  });

  $('#garmentUploadBtn').addEventListener('click', () => $('#garmentInput').click());
  $('#garmentChangeBtn').addEventListener('click', () => $('#garmentInput').click());
  $('#garmentCameraBtn').addEventListener('click', () => openCamera('garment'));

  $$('[data-sample-selfie]').forEach((btn) =>
    btn.addEventListener('click', () => loadSampleSelfie(btn.dataset.sampleSelfie))
  );
  $$('[data-sample-garment]').forEach((btn) =>
    btn.addEventListener('click', () => loadSampleGarment(btn.dataset.sampleGarment))
  );

  // Product try-on strategy
  $$('.tryon-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.productStrategy = btn.dataset.strategy;
      $$('.tryon-opt').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  // Body metrics
  $('#heightSlider').addEventListener('input', (e) => {
    state.height = Number(e.target.value);
    updateBodyInsight();
  });
  $('#weightSlider').addEventListener('input', (e) => {
    state.weight = Number(e.target.value);
    updateBodyInsight();
  });
  $$('.gender-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      state.gender = pill.dataset.gender;
      syncGenderPills();
      updateBodyInsight();
    });
  });

  // Custom style input & presets
  $('#applyCustomStyleBtn')?.addEventListener('click', () => {
    activateCustomStyle($('#customStyleInput').value);
  });
  $('#customStyleInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      activateCustomStyle(e.target.value);
    }
  });
  $('#customStyleInput')?.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    if (val) {
      state.customStyleText = val;
      if (state.styleId !== 'custom') {
        state.styleId = 'custom';
        state.lockedKeys.clear();
        renderStyleCards();
      }
      state.outfit = generateRandomOutfit('custom', state.outfit, state.lockedKeys, val);
      syncCustomStyleBox();
      renderOutfitBreakdown();
    }
  });
  $$('[data-custom-preset]').forEach((btn) => {
    btn.addEventListener('click', () => activateCustomStyle(btn.dataset.customPreset));
  });

  // Shuffle & Generate
  const doShuffle = () => {
    state.outfit = generateRandomOutfit(
      state.styleId,
      state.outfit,
      state.lockedKeys,
      state.customStyleText
    );
    renderOutfitBreakdown();
    showToast('已為你亂數重新搭配一套單品！');
  };
  $('#shuffleBtn').addEventListener('click', doShuffle);
  $('#mobileShuffleBtn')?.addEventListener('click', doShuffle);
  $('#generateBtn').addEventListener('click', handleGenerate);
  $('#mobileGenerateBtn')?.addEventListener('click', handleGenerate);
  $('#regenBtn').addEventListener('click', () => {
    state.outfit = generateRandomOutfit(
      state.styleId,
      state.outfit,
      state.lockedKeys,
      state.customStyleText
    );
    renderOutfitBreakdown();
    handleGenerate();
  });

  // Compare slider & Download
  $('#compareRange').addEventListener('input', (e) => updateComparePosition(e.target.value));
  $('#resetSliderBtn').addEventListener('click', () => updateComparePosition(0));
  $('#downloadBtn').addEventListener('click', () => {
    const active = state.history.find((h) => h.id === state.activeHistoryId);
    if (!active) return;
    const a = document.createElement('a');
    a.href = active.afterUrl;
    a.download = `STYLE-AI-${active.styleName}-${Date.now()}.jpg`;
    a.click();
    showToast('穿搭圖片已開始下載');
  });

  // Settings Modal
  $('#openSettingsBtn').addEventListener('click', () => {
    const s = getEngineSettings();
    $('#apiKeyInput').value = s.apiKey;
    $('#modelSelect').value = s.model;
    $('#settingsModal').classList.remove('hidden');
  });
  $('#closeSettingsBtn').addEventListener('click', () => $('#settingsModal').classList.add('hidden'));
  $('#saveSettingsBtn').addEventListener('click', () => {
    saveEngineSettings({
      apiKey: $('#apiKeyInput').value,
      model: $('#modelSelect').value
    });
    updateEngineBadge();
    $('#settingsModal').classList.add('hidden');
    showToast('AI 引擎設定已儲存');
  });
  $('#clearKeyBtn').addEventListener('click', () => {
    saveEngineSettings({ apiKey: '', model: $('#modelSelect').value });
    $('#apiKeyInput').value = '';
    updateEngineBadge();
    $('#settingsModal').classList.add('hidden');
    showToast('已切換回免 Key 展示模式');
  });

  // Camera Modal
  $('#closeCameraBtn').addEventListener('click', closeCamera);
  $('#cancelCameraBtn').addEventListener('click', closeCamera);
  $('#snapPhotoBtn').addEventListener('click', snapCameraPhoto);
}

init();
