// ============================================================================
// 4 大熱門風格定義、單品資料庫與身形比例演算法
// ============================================================================

export const STYLES_CATALOG = {
  korean: {
    id: 'korean',
    name: '韓系清新',
    enName: 'Korean Minimal',
    summary: '大地色系、Oversize、舒適日常',
    palette: ['#D9C5B2', '#F5F0E6', '#8C7A6B', '#4A4238'],
    paletteNames: ['燕麥米', '奶油白', '摩卡棕', '暖灰'],
    vibeFilter: 'contrast(0.96) brightness(1.04) saturate(0.88) sepia(0.08)',
    promptKeywords:
      'Korean minimalist fashion, soft earth tones (oatmeal, cream, warm beige, mocha), clean oversized silhouette, relaxed everyday Seoul street style, natural soft lighting',
    outfits: {
      outer: [
        { name: '燕麥色落肩西裝外套', color: '#D9C5B2', fitNote: '微寬肩線修飾頭身比' },
        { name: '奶油白針織開襟罩衫', color: '#F3EDE2', fitNote: '柔軟垂墜，拉長上身視覺' },
        { name: '卡其短版風衣夾克', color: '#BFA98E', fitNote: '高腰短版設計，極致顯腿長' },
        { name: '淺灰毛呢大衣', color: '#C5C2BC', fitNote: '俐落直筒剪裁，氣質加分' }
      ],
      top: [
        { name: '雲朵感羅紋打底上衣', color: '#FAF8F5', fitNote: '貼合不緊繃，適合紮進褲頭' },
        { name: '霧霾藍寬鬆條紋襯衫', color: '#A9BAC9', fitNote: '韓系定番清爽配色' },
        { name: '奶茶色重磅落肩大學 T', color: '#C9B199', fitNote: 'Oversize 鬆弛日常感' },
        { name: '象牙白方領針織衫', color: '#EFE9DD', fitNote: '露出鎖骨線條更顯瘦' }
      ],
      bottom: [
        { name: '高腰奶油白落地寬褲', color: '#F0EAE0', fitNote: '垂直褶皺修飾腿型' },
        { name: '水洗淺藍直筒牛仔褲', color: '#9AB2C9', fitNote: '微寬直筒，百搭清新' },
        { name: '深摩卡打褶西裝長褲', color: '#6E5C4F', fitNote: '上淺下深穩定重心' },
        { name: '米杏色 A 字中長裙', color: '#DFD2C0', fitNote: '藏住胯寬，溫柔知性' }
      ],
      shoes: [
        { name: '米白厚底復古慢跑鞋', color: '#ECE7DF', fitNote: '微增高 3.5cm 優化比例' },
        { name: '焦糖棕軟皮樂福鞋', color: '#7A5238', fitNote: '質感亮點，適合通勤' },
        { name: '極簡帆布低筒餅乾鞋', color: '#F5F2EB', fitNote: '減齡清爽日常必備' }
      ],
      accessory: [
        { name: '柔軟皮革雲朵腋下包', color: '#C6A98B', fitNote: '提升視覺重心' },
        { name: '細框琥珀色造型眼鏡', color: '#7D5A3B', fitNote: '增添韓系知性氛圍' },
        { name: '極簡銀色層次鎖骨鍊', color: '#D4D6D8', fitNote: '低調點亮領口' }
      ]
    }
  },

  streetwear: {
    id: 'streetwear',
    name: '美式街頭',
    enName: 'American Streetwear',
    summary: '丹寧、工裝、潮流感',
    palette: ['#2B3A4A', '#4F5D4E', '#1F1F1F', '#C85A32'],
    paletteNames: ['重磅丹寧', '軍裝綠', '炭黑', '復古橘'],
    vibeFilter: 'contrast(1.08) saturate(1.1) brightness(0.98)',
    promptKeywords:
      'American streetwear fashion, vintage washed denim, utility cargo pants, boxy oversized heavyweight tee or varsity jacket, urban New York / LA street vibe, bold trendy proportions',
    outfits: {
      outer: [
        { name: '水洗做舊重磅丹寧外套', color: '#465F7A', fitNote: '挺括版型撐起俐落肩線' },
        { name: '美式復古拼接棒球外套', color: '#27382F', fitNote: '街頭焦點單品，層次感強' },
        { name: '炭黑多口袋飛行夾克 MA-1', color: '#262626', fitNote: '短寬剪裁強化街頭比例' },
        { name: '格紋法蘭絨寬鬆襯衫外套', color: '#8C3B2B', fitNote: '敞開穿打造隨性層次' }
      ],
      top: [
        { name: '水洗炭灰復古印花重磅 T', color: '#424242', fitNote: '280g 磅數不貼身不顯胖' },
        { name: '美式學院風連帽衛衣', color: '#243447', fitNote: '立體帽型修飾頭肩比' },
        { name: '白底復古字體 Boxy 短 T', color: '#F2F0EB', fitNote: '微短寬版型，拉高腰線' },
        { name: '軍綠華夫格長袖衛衣', color: '#536150', fitNote: '粗獷質感，單穿內搭皆宜' }
      ],
      bottom: [
        { name: '軍綠色多口袋工裝降落傘褲', color: '#4F5D4E', fitNote: '立體大口袋修飾下身線條' },
        { name: '復古刷色寬版 Baggy 牛仔褲', color: '#546E8A', fitNote: '微堆疊褲腳展現街頭靈魂' },
        { name: '炭黑重磅水洗棉質寬短褲', color: '#2E2E2E', fitNote: '搭配長襪營造美式運動感' },
        { name: '卡其色寬筒伐木工裝褲', color: '#A38B6D', fitNote: '硬挺斜紋布超有型' }
      ],
      shoes: [
        { name: '經典黑白復古高筒板鞋', color: '#222222', fitNote: '街頭穿搭萬用神鞋' },
        { name: '復古麂皮工裝厚底靴', color: '#9C734B', fitNote: '份量感十足，平衡寬褲' },
        { name: '灰銀機能老爹運動鞋', color: '#9EA3A8', fitNote: '增添 Y2K 潮流細節' }
      ],
      accessory: [
        { name: '美式刺繡水洗老帽', color: '#2B3A4A', fitNote: '小臉神器兼點亮造型' },
        { name: '粗鍊條古巴金屬項鍊', color: '#BFC3C7', fitNote: '強化街頭潮流辨識度' },
        { name: '尼龍機能斜背郵差包', color: '#1F1F1F', fitNote: '實用又增加上半身層次' }
      ]
    }
  },

  french: {
    id: 'french',
    name: '法式優雅',
    enName: 'French Chic',
    summary: '剪裁俐落、經典黑白灰、氣質風',
    palette: ['#1C1C1C', '#F7F5F0', '#8E8D8A', '#7A2E3A'],
    paletteNames: ['極致黑', '珍珠白', '巴黎灰', '勃根地紅'],
    vibeFilter: 'contrast(1.05) saturate(0.82) brightness(1.01)',
    promptKeywords:
      'Parisian French chic fashion, sharp tailored silhouettes, timeless monochrome palette (black, crisp white, charcoal grey, subtle burgundy), effortless sophistication, editorial Vogue Paris aesthetic',
    outfits: {
      outer: [
        { name: '巴黎剪裁收腰黑色西裝外套', color: '#1E1E1E', fitNote: '精準收腰，勾勒高級輪廓' },
        { name: '黑白千鳥格小香風短外套', color: '#4A4A4A', fitNote: '提高腰線，自帶名媛氣場' },
        { name: '煙灰色雙排扣長版風衣', color: '#7D7D7A', fitNote: '俐落大氣，步履生風' },
        { name: '象牙白極簡無領毛呢外套', color: '#EFECE6', fitNote: '乾淨俐落，襯托好氣色' }
      ],
      top: [
        { name: '黑白法式條紋船領針織衫', color: '#2B2B2B', fitNote: '經典巴黎女孩必備單品' },
        { name: '珍珠白真絲光澤垂墜襯衫', color: '#F7F5F0', fitNote: '自然光澤感提升高級度' },
        { name: '極致黑微高領合身針織上衣', color: '#1C1C1C', fitNote: '顯瘦百搭，突顯脖頸線條' },
        { name: '霧灰羊毛微 V 領針織衫', color: '#8C8B88', fitNote: '低調知性、溫柔有力量' }
      ],
      bottom: [
        { name: '高腰黑色俐落九分煙管褲', color: '#1A1A1A', fitNote: '露出最細腳踝，視覺顯瘦 3kg' },
        { name: '深灰高腰垂墜西裝長褲', color: '#5A5A58', fitNote: '拉長腿部比例，極具都會感' },
        { name: '復古深藍高腰直筒丹寧褲', color: '#28384D', fitNote: '法式優雅必備的隨性平衡' },
        { name: '黑色緞面斜裁中長裙', color: '#222222', fitNote: '走路帶出優雅流動感' }
      ],
      shoes: [
        { name: '漆皮黑圓頭瑪莉珍平底鞋', color: '#1C1C1C', fitNote: '經典法式浪漫靈魂' },
        { name: '尖頭低跟小貓跟短靴', color: '#2B2B2B', fitNote: '延伸腳背線條更顯修長' },
        { name: '黑白拼色法式芭蕾舞鞋', color: '#EAE6DF', fitNote: '輕盈優雅，久走也舒適' }
      ],
      accessory: [
        { name: '勃根地紅真絲小方巾', color: '#7A2E3A', fitNote: '黑白灰中的點睛法式紅' },
        { name: '金色復古幾何耳環', color: '#C9A86A', fitNote: '提亮臉部輪廓光澤' },
        { name: '硬挺黑色方盒手提包', color: '#1E1E1E', fitNote: '俐落線條呼應整體剪裁' }
      ]
    }
  },

  japanese: {
    id: 'japanese',
    name: '日系休閒',
    enName: 'Japanese Casual',
    summary: '層次穿搭、棉麻材質、自然感',
    palette: ['#E8E0D0', '#6B7B69', '#5A6E82', '#9E7B56'],
    paletteNames: ['原色棉麻', '苔蘚綠', '藍染靛', '木質棕'],
    vibeFilter: 'contrast(0.94) brightness(1.03) saturate(0.92) sepia(0.1)',
    promptKeywords:
      'Japanese casual Mori / City Boy layered fashion, natural breathable cotton and linen fabrics, relaxed boxy layering, muted organic colors (ecru, sage green, indigo, warm wood brown), effortless natural daylight',
    outfits: {
      outer: [
        { name: '原色亞麻無領寬鬆罩衫', color: '#E3DAC9', fitNote: '透氣自然紋理，輕盈無壓' },
        { name: '苔蘚綠機能防潑水連帽外套', color: '#647362', fitNote: 'City Boy 定番戶外層次' },
        { name: '藍染棉質多口袋工裝襯衫', color: '#4A5F75', fitNote: '越穿越有味道的自然色落' },
        { name: '木質棕針織粗棒開襟背心', color: '#947454', fitNote: '疊穿白襯衫打造日系層次' }
      ],
      top: [
        { name: '米白立領棉麻寬鬆襯衫', color: '#F4EFE4', fitNote: '微露下擺營造日系層次感' },
        { name: '純白重磅竹節棉長袖 T', color: '#FAF8F3', fitNote: '百搭打底，露出袖口細節' },
        { name: '霧綠細條紋寬版牛津襯衫', color: '#899A88', fitNote: '清爽文青氣質滿分' },
        { name: '淺沙色亞麻混紡套頭衫', color: '#D8CEBC', fitNote: '寬鬆微繭型，舒適藏肉' }
      ],
      bottom: [
        { name: '卡其氣球剪裁九分棉質寬褲', color: '#C4B396', fitNote: '日系標誌性繭型輪廓' },
        { name: '深靛藍原色寬鬆丹寧寬褲', color: '#35485E', fitNote: '捲起褲管露白襪超道地' },
        { name: '原色亞麻抽繩直筒長褲', color: '#DFD7C8', fitNote: '輕盈垂墜，自然森系感' },
        { name: '橄欖綠高腰打褶斜紋褲', color: '#5F6B54', fitNote: '立體褲型，兼顧俐落與舒適' }
      ],
      shoes: [
        { name: '米白帆布硫化懶人鞋', color: '#EFEAE0', fitNote: '自然日系日常首選' },
        { name: '深棕麂皮勃肯風包頭拖鞋', color: '#7D5C43', fitNote: '搭配白長襪展現日系鬆弛感' },
        { name: '復古灰藍跑鞋', color: '#7C8B99', fitNote: 'City Boy 標配機能感' }
      ],
      accessory: [
        { name: '厚磅原色帆布托特包', color: '#E5DEC9', fitNote: '大容量又極具日系文青感' },
        { name: '米白粗針織毛帽 / 漁夫帽', color: '#EAE3D5', fitNote: '增加造型完整度' },
        { name: '日系復古銀框圓眼鏡', color: '#A6A8AB', fitNote: '溫潤書卷氣息加分' }
      ]
    }
  }
};

// 根據身高、體重、性別計算身形比例與穿搭策略
export function analyzeBodyProfile(heightCm, weightKg, gender = 'female') {
  const h = Number(heightCm) || 165;
  const w = Number(weightKg) || 55;
  const bmi = +(w / ((h / 100) ** 2)).toFixed(1);

  let statureLabel = '標準身高';
  let heightTip = '各種衣長都能輕鬆駕馭，善用上短下長可再拉長比例';
  const shortThreshold = gender === 'male' ? 170 : 158;
  const tallThreshold = gender === 'male' ? 180 : 168;

  if (h < shortThreshold) {
    statureLabel = '嬌小修長潛力';
    heightTip = '建議選擇短版外套或將上衣紮入高腰褲，視覺立刻增高 5–8cm';
  } else if (h >= tallThreshold) {
    statureLabel = '高挑衣架子';
    heightTip = '非常適合長版大衣、落地寬褲與大面積層次疊穿，氣場十足';
  }

  let buildLabel = '勻稱身形';
  let buildTip = '可大膽嘗試修身與微寬鬆對比版型';
  let recommendedSize = 'M';

  if (bmi < 18.5) {
    buildLabel = '纖細骨感';
    buildTip = '推薦硬挺材質、落肩 Oversize 與多層次疊穿，增加份量感';
    recommendedSize = h >= tallThreshold ? 'M（微寬鬆）' : 'S / M';
  } else if (bmi < 23.5) {
    buildLabel = '標準勻稱';
    buildTip = '版型容錯率高，強調腰線與自然垂墜布料最加分';
    recommendedSize = h >= tallThreshold ? 'L' : 'M';
  } else if (bmi < 27) {
    buildLabel = '微肉豐潤';
    buildTip = '推薦直筒垂墜褲型、V 領/敞開外套打造縱向延伸線條，顯瘦度極佳';
    recommendedSize = h >= tallThreshold ? 'XL' : 'L';
  } else {
    buildLabel = '厚實大器';
    buildTip = '選擇重磅硬挺布料（避免軟塌貼身），善用同色系內搭拉長視覺';
    recommendedSize = 'XL / 2XL';
  }

  return {
    height: h,
    weight: w,
    bmi,
    gender,
    statureLabel,
    buildLabel,
    recommendedSize,
    summaryText: `${statureLabel}・${buildLabel}（BMI ${bmi}｜建議版型 ${recommendedSize}）`,
    strategyTip: `${heightTip}；${buildTip}。`
  };
}

// 根據自訂輸入文字動態建立專屬風格設定（支援泳裝、龐克、Y2K、禮服等任何風格）
export function buildCustomStyleConfig(rawText = '') {
  const text = (rawText || '').trim() || '自訂專屬風格';
  const lower = text.toLowerCase();

  let palette = ['#171615', '#9C6644', '#D9C5B2', '#F5F0E6'];
  let vibeFilter = 'contrast(1.04) saturate(1.05)';
  let outfits = {
    outer: [
      { name: `「${text}」特色造型外搭 / 罩衫`, color: '#2B2927', fitNote: '呼應自訂主題輪廓' },
      { name: `「${text}」吸睛層次外套`, color: '#6E5C4F', fitNote: '強化整體風格辨識度' }
    ],
    top: [
      { name: `「${text}」核心主角上衣 / 主體服裝`, color: '#9C6644', fitNote: '依身形比例精準貼合' },
      { name: `「${text}」設計感主題上身`, color: '#D9C5B2', fitNote: '展現自訂穿搭亮點' }
    ],
    bottom: [
      { name: `「${text}」搭配主題下身`, color: '#33312E', fitNote: '拉長腿部線條比例' },
      { name: `「${text}」協調剪裁下著`, color: '#5A554E', fitNote: '與上身視覺完美平衡' }
    ],
    shoes: [
      { name: `「${text}」專屬搭配鞋款`, color: '#1F1E1D', fitNote: '收尾整體造型氣場' }
    ],
    accessory: [
      { name: `「${text}」畫龍點睛主題配件`, color: '#C9A86A', fitNote: '提升造型完整度' }
    ]
  };

  if (/泳|比基尼|海邊|沙灘|渡假|swim|bikini|beach/i.test(lower)) {
    palette = ['#1D7A8A', '#F4D35E', '#EE964B', '#FAF5EB'];
    vibeFilter = 'contrast(1.05) brightness(1.05) saturate(1.16)';
    outfits = {
      outer: [
        { name: '透膚亞麻海灘防曬罩衫', color: '#FAF5EB', fitNote: '輕盈飄逸，防曬又修飾手臂' },
        { name: '鉤針鏤空渡假感針織罩衣', color: '#EDE0C8', fitNote: '若隱若現提升層次與質感' }
      ],
      top: [
        { name: `「${text}」主題剪裁泳裝`, color: '#1D7A8A', fitNote: '貼合身形曲線，突顯腰臀比' },
        { name: `「${text}」美背設計感海灘服裝`, color: '#EE964B', fitNote: '俐落剪裁超顯腿長' }
      ],
      bottom: [
        { name: '高腰開衩雪紡沙灘長裙 / 海灘褲', color: '#F4D35E', fitNote: '修飾胯寬，拉長視覺比例' },
        { name: '抽繩亞麻渡假短褲', color: '#E8DFCF', fitNote: '清爽透氣，下水散步皆宜' }
      ],
      shoes: [
        { name: '極簡皮革細帶海灘涼鞋', color: '#C49A6C', fitNote: '延伸腳背線條更修長' }
      ],
      accessory: [
        { name: '大帽簷編織草帽 ＋ 復古墨鏡', color: '#D9C29C', fitNote: '小臉神器兼渡假氛圍滿分' }
      ]
    };
  } else if (/龐克|搖滾|暗黑|哥德|punk|rock|goth|dark/i.test(lower)) {
    palette = ['#111111', '#8B1E24', '#5C5C5C', '#C0C5CE'];
    vibeFilter = 'contrast(1.18) saturate(0.88) brightness(0.95)';
    outfits = {
      outer: [
        { name: '重磅鉚釘騎士皮夾克', color: '#141414', fitNote: '硬挺肩線打造強烈龐克氣場' },
        { name: '破壞水洗黑色丹寧背心', color: '#2B2B2B', fitNote: '金屬扣細節超有態度' }
      ],
      top: [
        { name: '暗黑破洞網紗疊穿樂團 T', color: '#1F1F1F', fitNote: '層次感與叛逆街頭張力兼具' },
        { name: '酒紅黑格紋拉鍊馬甲上衣', color: '#7A1C22', fitNote: '英倫龐克經典核心元素' }
      ],
      bottom: [
        { name: '金屬鍊條繫帶黑色工裝褲', color: '#181818', fitNote: '俐落收束修飾腿型' },
        { name: '暗紅格紋百褶裙 ＋ 網襪層次', color: '#6E1D23', fitNote: '經典龐克視覺焦點' }
      ],
      shoes: [
        { name: '厚底 8 孔黑色馬汀軍靴', color: '#111111', fitNote: '視覺增高 5cm，氣勢拉滿' }
      ],
      accessory: [
        { name: '金屬頸鍊（Choker）＋ 銀色褲鍊', color: '#BFC5CC', fitNote: '龐克靈魂必備金屬配件' }
      ]
    };
  } else if (/禮服|晚宴|派對|華麗|婚禮|gown|party|dress/i.test(lower)) {
    palette = ['#1C1A24', '#C9A86A', '#7A2E3A', '#F4EFE6'];
    vibeFilter = 'contrast(1.08) brightness(1.02) saturate(1.04)';
    outfits = {
      outer: [
        { name: '絲絨光澤短版披肩 / 禮服西外', color: '#1C1A24', fitNote: '優雅修飾肩頸線條' }
      ],
      top: [
        { name: `「${text}」立體剪裁主體禮服`, color: '#7A2E3A', fitNote: '高腰收束凸顯修長身段' }
      ],
      bottom: [
        { name: '垂墜緞面修身開衩裙襬 / 禮服褲', color: '#221F2B', fitNote: '走動自帶高級光澤' }
      ],
      shoes: [
        { name: '香檳金尖頭細跟高跟鞋', color: '#C9A86A', fitNote: '極致拉長腿部比例' }
      ],
      accessory: [
        { name: '珍珠垂墜耳環 ＋ 金屬晚宴手拿包', color: '#F4EFE6', fitNote: '點亮臉部光澤與貴氣感' }
      ]
    };
  }

  return {
    id: 'custom',
    name: text,
    enName: 'Custom Style',
    summary: `自訂風格：${text}`,
    palette,
    paletteNames: ['主題主色', '亮點色', '過渡色', '襯托色'],
    vibeFilter,
    promptKeywords: `Custom requested fashion style / outfit theme: "${text}". Design an authentic, cohesive, high-fashion outfit strictly matching "${text}" with realistic fabric textures and flattering proportions.`,
    outfits
  };
}

// 隨機挑選一套穿搭（支援保留已鎖定的單品，也支援自訂風格）
export function generateRandomOutfit(styleId, currentOutfit = null, lockedKeys = new Set(), customStyleText = '') {
  const style =
    styleId === 'custom'
      ? buildCustomStyleConfig(customStyleText)
      : STYLES_CATALOG[styleId] || STYLES_CATALOG.korean;
  const categories = [
    { key: 'outer', label: '外套 / 層次' },
    { key: 'top', label: '上衣' },
    { key: 'bottom', label: '下身' },
    { key: 'shoes', label: '鞋款' },
    { key: 'accessory', label: '配件亮點' }
  ];

  const result = {};
  for (const cat of categories) {
    if (lockedKeys.has(cat.key) && currentOutfit && currentOutfit[cat.key]) {
      result[cat.key] = currentOutfit[cat.key];
      continue;
    }
    const pool = style.outfits[cat.key];
    let picked = pool[Math.floor(Math.random() * pool.length)];
    // 盡量避免跟上一套抽到完全一樣的單品
    if (pool.length > 1 && currentOutfit && currentOutfit[cat.key]?.name === picked.name) {
      const others = pool.filter((item) => item.name !== picked.name);
      picked = others[Math.floor(Math.random() * others.length)];
    }
    result[cat.key] = { ...picked, category: cat.label, key: cat.key };
  }
  return result;
}

// 產生內建示範模特兒與示範單品圖片（使用 Canvas 繪製高質感向量時尚插畫，零外鏈破圖風險）
export function createSamplePortraitDataUrl(variant = 'female') {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');

  // 棚拍背景漸層
  const bg = ctx.createLinearGradient(0, 0, 0, 800);
  if (variant === 'female') {
    bg.addColorStop(0, '#EFECE6');
    bg.addColorStop(1, '#DDD6CA');
  } else {
    bg.addColorStop(0, '#E8ECEF');
    bg.addColorStop(1, '#CFD6DD');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 600, 800);

  // 柔和棚燈光暈
  const glow = ctx.createRadialGradient(300, 260, 40, 300, 260, 340);
  glow.addColorStop(0, 'rgba(255,255,255,0.65)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 600, 800);

  // 簡約時尚人台剪影
  ctx.save();
  ctx.translate(300, 0);

  // 頭髮後層
  ctx.fillStyle = variant === 'female' ? '#362C27' : '#262524';
  if (variant === 'female') {
    ctx.beginPath();
    ctx.ellipse(0, 175, 58, 76, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 頭部與頸部
  ctx.fillStyle = '#E8C5AE';
  ctx.fillRect(-16, 195, 32, 48);
  ctx.beginPath();
  ctx.ellipse(0, 155, 42, 52, 0, 0, Math.PI * 2);
  ctx.fill();

  // 瀏海 / 髮型
  ctx.fillStyle = variant === 'female' ? '#362C27' : '#262524';
  ctx.beginPath();
  ctx.arc(0, 140, 44, Math.PI, Math.PI * 2);
  ctx.fill();

  // 簡約五官
  ctx.fillStyle = '#3B302A';
  ctx.beginPath();
  ctx.arc(-14, 154, 3, 0, Math.PI * 2);
  ctx.arc(14, 154, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#B87E6B';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 173, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // 基礎素色白 T（等待換裝）
  const shoulderW = variant === 'female' ? 76 : 92;
  ctx.fillStyle = '#F7F5F2';
  ctx.beginPath();
  ctx.moveTo(-shoulderW, 248);
  ctx.quadraticCurveTo(0, 228, shoulderW, 248);
  ctx.lineTo(shoulderW + 18, 395);
  ctx.lineTo(shoulderW - 14, 405);
  ctx.lineTo(shoulderW - 22, 320);
  ctx.lineTo(shoulderW - 26, 465);
  ctx.lineTo(-(shoulderW - 26), 465);
  ctx.lineTo(-(shoulderW - 22), 320);
  ctx.lineTo(-(shoulderW - 14), 405);
  ctx.lineTo(-(shoulderW + 18), 395);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#DDD7CE';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 基礎素色長褲
  const waistW = variant === 'female' ? 50 : 64;
  ctx.fillStyle = '#4B525C';
  ctx.beginPath();
  ctx.moveTo(-waistW, 465);
  ctx.lineTo(waistW, 465);
  ctx.lineTo(waistW + 8, 760);
  ctx.lineTo(10, 760);
  ctx.lineTo(0, 545);
  ctx.lineTo(-10, 760);
  ctx.lineTo(-(waistW + 8), 760);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // 底部浮水印提示
  ctx.fillStyle = 'rgba(23,22,21,0.45)';
  ctx.font = '500 18px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    variant === 'female' ? 'DEMO MODEL A · 164cm / 50kg' : 'DEMO MODEL B · 178cm / 70kg',
    300,
    785
  );

  return canvas.toDataURL('image/png');
}

export function createSampleGarmentDataUrl(type = 'denim') {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#F6F4EF';
  ctx.fillRect(0, 0, 480, 480);

  const configs = {
    denim: { title: '水洗復古丹寧夾克', color: '#465F7A', accent: '#2D4157', tag: '美式街頭' },
    blazer: { title: '燕麥色落肩西裝外套', color: '#D6C2AE', accent: '#B39B83', tag: '韓系清新' },
    french: { title: '經典黑白條紋針織衫', color: '#202020', accent: '#F4F2ED', tag: '法式優雅' },
    linen: { title: '苔蘚綠棉麻工裝襯衫', color: '#657563', accent: '#485746', tag: '日系休閒' }
  };
  const cfg = configs[type] || configs.denim;

  ctx.save();
  ctx.translate(240, 220);

  // 衣服外型
  ctx.fillStyle = cfg.color;
  ctx.beginPath();
  ctx.moveTo(-95, -110);
  ctx.lineTo(-35, -135);
  ctx.lineTo(35, -135);
  ctx.lineTo(95, -110);
  ctx.lineTo(148, 35);
  ctx.lineTo(100, 52);
  ctx.lineTo(75, -35);
  ctx.lineTo(75, 130);
  ctx.lineTo(-75, 130);
  ctx.lineTo(-75, -35);
  ctx.lineTo(-100, 52);
  ctx.lineTo(-148, 35);
  ctx.closePath();
  ctx.fill();

  // 細節（條紋或鈕扣）
  if (type === 'french') {
    ctx.fillStyle = cfg.accent;
    for (let y = -95; y <= 110; y += 26) {
      ctx.fillRect(-74, y, 148, 9);
    }
  } else {
    ctx.strokeStyle = cfg.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -120);
    ctx.lineTo(0, 130);
    ctx.stroke();
    ctx.fillStyle = cfg.accent;
    for (let y = -70; y <= 80; y += 45) {
      ctx.beginPath();
      ctx.arc(12, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  ctx.fillStyle = '#171615';
  ctx.font = '600 22px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(cfg.title, 240, 412);
  ctx.fillStyle = '#8C867C';
  ctx.font = '500 16px "Noto Sans TC", sans-serif';
  ctx.fillText(`示範單品 · ${cfg.tag}`, 240, 442);

  return canvas.toDataURL('image/png');
}
