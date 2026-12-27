/**
 * 11 维情绪分析引擎（支持本地语义词典+规则，以及可选外部 LLM API 接入）
 * 支持情绪：开心、忧伤、紧张、迷茫、愤怒、害怕、惊讶、感激、嫉妒、羞耻、厌恶
 */

const EmotionEngine = (() => {
  const EMOTION_META = {
    joy:       { name: '开心', en: 'Joy',       accent: '#ffbe55', desc: '暖阳明媚 · 轻快大调韵律' },
    calm:      { name: '平静', en: 'Calm',      accent: '#5cd6b8', desc: '清风竹影 · 舒缓宁静心境' },
    sad:       { name: '忧伤', en: 'Melancholy',accent: '#6ca0ff', desc: '蓝色时期 · 静谧冷调构图' },
    tense:     { name: '紧张', en: 'Tension',   accent: '#ff5d6c', desc: '棱角分割 · 高对比静态张力' },
    confused:  { name: '迷茫', en: 'Confused',  accent: '#a799ff', desc: '错位迷宫 · 雾灰交叠平面' },
    angry:     { name: '愤怒', en: 'Anger',     accent: '#ff3b30', desc: '格尔尼卡张力 · 朱红墨线冲击' },
    fear:      { name: '害怕', en: 'Fear',      accent: '#7c8db5', desc: '幽暗影面 · 收缩锐角阴影' },
    surprised: { name: '惊讶', en: 'Surprise',  accent: '#ffd43b', desc: '放射解构 · 撞色圆弧星芒' },
    grateful:  { name: '感激', en: 'Grateful',  accent: '#ff8fa3', desc: '玫瑰时期 · 琥珀柔光拼贴' },
    jealous:   { name: '嫉妒', en: 'Jealousy',  accent: '#4cd964', desc: '冷翠交织 · 暗绿不对称切面' },
    shame:     { name: '羞耻', en: 'Shame',     accent: '#d97398', desc: '遮蔽叠层 · 绯红低垂弧线' },
    disgust:   { name: '厌恶', en: 'Disgust',   accent: '#a3b13b', desc: '粗粝拼贴 · 芥末泥褐扭曲面' }
  };

  const ALL_KEYS = Object.keys(EMOTION_META);

  const LEXICON = {
    joy: [
      ['开心', 2.6], ['快乐', 2.6], ['高兴', 2.4], ['幸福', 2.6], ['雀跃', 2.5],
      ['喜悦', 2.5], ['美好', 2.0], ['阳光', 1.7], ['灿烂', 2.0], ['哈哈', 2.2],
      ['微笑', 1.9], ['想笑', 2.1], ['轻松', 1.7], ['成功', 2.0], ['喜欢', 1.9],
      ['甜蜜', 2.2], ['爽', 1.8], ['太好', 2.2], ['庆祝', 2.1], ['兴奋', 2.1],
      ['满足', 1.9], ['明媚', 2.0], ['愉快', 2.3], ['欢乐', 2.4],
      ['happy', 2.6], ['joy', 2.6], ['glad', 2.1], ['cheerful', 2.3], ['delight', 2.4]
    ],
    calm: [
      ['平静', 2.9], ['安静', 2.7], ['宁静', 2.8], ['平和', 2.7], ['安宁', 2.7],
      ['放松', 2.5], ['惬意', 2.5], ['淡然', 2.6], ['从容', 2.5], ['清风', 2.0],
      ['静谧', 2.7], ['舒缓', 2.4], ['发呆', 2.1], ['悠闲', 2.5], ['独处', 2.1],
      ['安稳', 2.5], ['冥想', 2.6], ['湖面', 2.0], ['晚风', 2.1], ['月光', 2.0],
      ['喝茶', 2.1], ['散步', 2.0], ['踏实', 2.4], ['释然', 2.5], ['岁月静好', 2.8],
      ['calm', 2.9], ['peaceful', 2.8], ['serene', 2.8], ['quiet', 2.5], ['relaxed', 2.6]
    ],
    sad: [
      ['忧伤', 2.7], ['难过', 2.5], ['伤心', 2.6], ['悲伤', 2.7], ['失落', 2.4],
      ['孤单', 2.3], ['孤独', 2.4], ['寂寞', 2.3], ['眼泪', 2.3], ['哭', 2.2],
      ['遗憾', 2.1], ['离别', 2.2], ['思念', 2.0], ['回忆', 1.6], ['空荡', 2.0],
      ['细雨', 1.7], ['消沉', 2.3], ['低落', 2.3], ['心碎', 2.7], ['委屈', 2.1],
      ['绝望', 2.4], ['冷清', 2.0], ['告别', 2.0], ['叹气', 1.8],
      ['sad', 2.6], ['lonely', 2.4], ['cry', 2.3], ['tears', 2.2], ['melancholy', 2.7]
    ],
    tense: [
      ['紧张', 2.8], ['焦虑', 2.5], ['急促', 2.2], ['倒计时', 2.5], ['心跳', 2.0],
      ['压力', 2.2], ['紧急', 2.4], ['来不及', 2.4], ['喘不过气', 2.4], ['慌张', 2.3],
      ['悬念', 2.1], ['屏住呼吸', 2.4], ['不安', 2.1], ['着急', 2.2], ['截止', 2.0],
      ['考试', 1.8], ['紧绷', 2.4], ['忐忑', 2.3], ['压迫', 2.2], ['催促', 2.0],
      ['tense', 2.8], ['anxious', 2.5], ['stress', 2.3], ['urgent', 2.4], ['nervous', 2.6]
    ],
    confused: [
      ['迷茫', 2.9], ['困惑', 2.7], ['不知所措', 2.6], ['迷失', 2.6], ['茫然', 2.7],
      ['糊涂', 2.2], ['找不到方向', 2.7], ['方向', 1.5], ['犹豫', 2.2], ['纠结', 2.3],
      ['疑惑', 2.4], ['不明白', 2.2], ['看不清', 2.3], ['十字路口', 2.3], ['迷雾', 2.2],
      ['混沌', 2.2], ['怀疑人生', 2.4], ['何去何从', 2.6], ['茫茫', 2.2], ['无所适从', 2.6],
      ['confused', 2.8], ['lost', 2.3], ['puzzled', 2.5], ['uncertain', 2.4], ['bewildered', 2.7]
    ],
    angry: [
      ['愤怒', 2.9], ['生气', 2.7], ['气死', 2.8], ['暴怒', 2.9], ['恼火', 2.5],
      ['火大', 2.6], ['可恶', 2.5], ['混蛋', 2.6], ['忍无可忍', 2.8], ['凭什么', 2.4],
      ['发火', 2.6], ['怒火', 2.8], ['抓狂', 2.3], ['愤慨', 2.7], ['激怒', 2.7],
      ['烦躁', 2.1], ['讨厌死了', 2.3], ['冒火', 2.6], ['炸了', 2.2], ['不公平', 2.2],
      ['angry', 2.9], ['furious', 2.9], ['rage', 2.8], ['mad', 2.5], ['outraged', 2.8]
    ],
    fear: [
      ['害怕', 2.9], ['恐惧', 2.9], ['可怕', 2.7], ['吓人', 2.6], ['吓死', 2.7],
      ['发抖', 2.5], ['颤抖', 2.5], ['惊恐', 2.8], ['毛骨悚然', 2.8], ['胆战心惊', 2.8],
      ['漆黑', 2.0], ['黑影', 2.3], ['噩梦', 2.6], ['畏惧', 2.7], ['恐慌', 2.6],
      ['不敢', 2.2], ['惊吓', 2.5], ['阴森', 2.4], ['寒意', 2.2], ['危机', 2.1],
      ['fear', 2.9], ['scared', 2.8], ['afraid', 2.8], ['terrified', 2.9], ['horror', 2.8]
    ],
    surprised: [
      ['惊讶', 2.9], ['震惊', 2.8], ['惊喜', 2.6], ['竟然', 2.2], ['居然', 2.2],
      ['没想到', 2.6], ['不敢相信', 2.7], ['天哪', 2.5], ['哇', 2.1], ['惊呆', 2.8],
      ['意外', 2.4], ['不可思议', 2.7], ['目瞪口呆', 2.8], ['奇迹', 2.4], ['突然', 1.9],
      ['惊艳', 2.5], ['出乎意料', 2.7], ['愣住', 2.4], ['震撼', 2.6],
      ['surprised', 2.9], ['shocked', 2.8], ['amazed', 2.7], ['astonished', 2.8], ['wow', 2.3]
    ],
    grateful: [
      ['感激', 2.9], ['感谢', 2.8], ['谢谢', 2.7], ['感恩', 2.9], ['多亏', 2.5],
      ['幸好有你', 2.7], ['感动', 2.5], ['温暖', 2.0], ['珍惜', 2.2], ['知恩', 2.6],
      ['回报', 2.0], ['帮助', 2.0], ['陪伴', 2.1], ['致敬', 2.3], ['铭记', 2.2],
      ['热泪盈眶', 2.4], ['雪中送炭', 2.7], ['难忘', 1.9], ['有你真好', 2.7],
      ['grateful', 2.9], ['thankful', 2.9], ['thanks', 2.7], ['appreciate', 2.7], ['blessed', 2.5]
    ],
    jealous: [
      ['嫉妒', 3.0], ['羡慕', 2.3], ['眼红', 2.8], ['酸', 2.2], ['吃醋', 2.8],
      ['凭什么他', 2.7], ['凭什么她', 2.7], ['不甘心', 2.4], ['妒忌', 3.0], ['酸溜溜', 2.7],
      ['嫉恨', 2.9], ['红眼', 2.6], ['比不过', 2.3], ['抢走', 2.4], ['偏心', 2.4],
      ['为什么不是我', 2.8], ['心里发酸', 2.8], ['攀比', 2.3],
      ['jealous', 3.0], ['envy', 2.9], ['envious', 2.9], ['covet', 2.7], ['resent', 2.4]
    ],
    shame: [
      ['羞耻', 3.0], ['丢人', 2.8], ['丢脸', 2.8], ['尴尬', 2.6], ['愧疚', 2.7],
      ['羞愧', 2.9], ['无地自容', 3.0], ['脸红', 2.4], ['社死', 2.9], ['难为情', 2.6],
      ['不好意思', 2.2], ['忏悔', 2.5], ['自责', 2.6], ['对不起', 2.3], ['没脸见人', 2.9],
      ['羞赧', 2.6], ['出丑', 2.8], ['后悔', 2.2], ['懊悔', 2.4], ['内疚', 2.7],
      ['shame', 3.0], ['ashamed', 3.0], ['embarrassed', 2.8], ['guilty', 2.6], ['humiliated', 2.9]
    ],
    disgust: [
      ['厌恶', 3.0], ['恶心', 2.9], ['反感', 2.8], ['嫌弃', 2.7], ['讨厌', 2.4],
      ['呕吐', 2.8], ['作呕', 2.9], ['肮脏', 2.6], ['虚伪', 2.6], ['恶臭', 2.8],
      ['油腻', 2.3], ['受不了', 2.3], ['倒胃口', 2.8], ['令人发指', 2.7], ['龌龊', 2.8],
      ['卑鄙', 2.6], ['憎恶', 2.9], ['排斥', 2.4], ['脏', 2.1], ['鄙视', 2.6],
      ['disgust', 3.0], ['disgusting', 3.0], ['gross', 2.7], ['revolting', 2.9], ['nasty', 2.6]
    ]
  };

  const INTENSIFIERS = ['非常', '特别', '极其', '太', '无比', '真的', '十分', '超', '很', '极度', '实在', 'very', 'so', 'extremely'];
  const NEGATIONS = ['不', '没', '没有', '并非', '不再', '别', 'not', "don't", 'never'];

  function getSavedConfig() {
    try {
      const raw = localStorage.getItem('emotion_art_api_config');
      if (!raw) return { mode: 'local', endpoint: '', model: '', apiKey: '' };
      return JSON.parse(raw);
    } catch {
      return { mode: 'local', endpoint: '', model: '', apiKey: '' };
    }
  }

  function saveConfig(cfg) {
    localStorage.setItem('emotion_art_api_config', JSON.stringify(cfg));
  }

  function normalizeResult(rawScores, matchedKeywords, source, fallbackNotice = false) {
    let total = 0;
    for (const k of ALL_KEYS) {
      rawScores[k] = Math.max(0.01, Number(rawScores[k]) || 0.01);
      total += rawScores[k];
    }

    const scores = {};
    let dominant = 'joy';
    let maxVal = -1;
    for (const k of ALL_KEYS) {
      scores[k] = rawScores[k] / total;
      if (scores[k] > maxVal) {
        maxVal = scores[k];
        dominant = k;
      }
    }

    // 按权重降序排列，方便界面展示 Top 情绪
    const ranked = ALL_KEYS
      .map((k) => ({ key: k, score: scores[k], ...EMOTION_META[k] }))
      .sort((a, b) => b.score - a.score);

    const intensity = Math.min(1, Math.max(0.3, maxVal * 1.4 + Math.min(0.25, matchedKeywords.length * 0.06)));

    return {
      scores,
      ranked,
      dominant,
      label: EMOTION_META[dominant].name,
      en: EMOTION_META[dominant].en,
      desc: EMOTION_META[dominant].desc,
      accent: EMOTION_META[dominant].accent,
      intensity,
      keywords: matchedKeywords.slice(0, 6),
      source,
      fallbackNotice
    };
  }

  function analyzeLocal(text) {
    const clean = (text || '').trim();
    const rawScores = {};
    ALL_KEYS.forEach((k) => { rawScores[k] = 0.08; });

    if (!clean) {
      rawScores.joy = 0.6;
      rawScores.grateful = 0.25;
      return normalizeResult(rawScores, [], 'local');
    }

    const lower = clean.toLowerCase();
    const matchedKeywords = [];

    for (const [emotion, entries] of Object.entries(LEXICON)) {
      for (const [word, weight] of entries) {
        const idx = lower.indexOf(word);
        if (idx !== -1) {
          let w = weight;
          const prefix = lower.slice(Math.max(0, idx - 4), idx);
          if (INTENSIFIERS.some((k) => prefix.includes(k))) {
            w *= 1.35;
          }
          if (NEGATIONS.some((k) => prefix.includes(k))) {
            if (emotion === 'joy' || emotion === 'grateful') {
              rawScores.sad += w * 0.6;
            } else {
              rawScores.joy += w * 0.4;
            }
            w *= 0.2;
          }
          rawScores[emotion] += w;
          if (!matchedKeywords.includes(word)) {
            matchedKeywords.push(word);
          }
        }
      }
    }

    // 标点特征辅助
    const exclamations = (clean.match(/[!！]/g) || []).length;
    const ellipses = (clean.match(/(\.\.\.|……|。{2,})/g) || []).length;
    const questions = (clean.match(/[?？]/g) || []).length;

    if (exclamations > 0) {
      rawScores.surprised += exclamations * 0.35;
      rawScores.angry += exclamations * 0.25;
      rawScores.joy += exclamations * 0.25;
    }
    if (ellipses > 0) {
      rawScores.sad += ellipses * 0.55;
      rawScores.confused += ellipses * 0.45;
    }
    if (questions > 0) {
      rawScores.confused += questions * 0.65;
      rawScores.surprised += questions * 0.35;
    }

    // 若未命中任何词典，基于文本哈希稳定映射一种情绪
    if (matchedKeywords.length === 0) {
      let hash = 0;
      for (let i = 0; i < clean.length; i++) {
        hash = (hash * 31 + clean.charCodeAt(i)) % 997;
      }
      const pickKey = ALL_KEYS[hash % ALL_KEYS.length];
      rawScores[pickKey] += 1.6;
    }

    return normalizeResult(rawScores, matchedKeywords, 'local');
  }

  async function analyzeWithLLM(text, cfg) {
    const keysStr = ALL_KEYS.join(', ');
    const prompt = `你是一个情绪分析模型。请分析以下文本在 11 种情绪上的权重分布：
情绪键名：${keysStr}
分别对应：开心、忧伤、紧张、迷茫、愤怒、害怕、惊讶、感激、嫉妒、羞耻、厌恶。
严格返回 JSON（不要 Markdown 代码块，不要解释文字）：
{"scores": {"joy": 0.1, ...共11个键且总和为1}, "keywords": ["最多4个情绪关键词"]}
文本：${text}`;

    const res = await fetch(cfg.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${cfg.apiKey}`
      },
      body: JSON.stringify({
        model: cfg.model || 'gpt-4o-mini',
        temperature: 0.2,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!res.ok) throw new Error(`API 请求失败 (${res.status})`);
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || '';
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('模型未返回有效 JSON');
    const parsed = JSON.parse(jsonMatch[0]);

    const rawScores = parsed.scores || parsed;
    const keywords = Array.isArray(parsed.keywords) ? parsed.keywords : [];
    return normalizeResult(rawScores, keywords, 'llm');
  }

  async function analyze(text) {
    const cfg = getSavedConfig();
    if (cfg.mode === 'llm' && cfg.endpoint && cfg.apiKey && text.trim()) {
      try {
        return await analyzeWithLLM(text, cfg);
      } catch (err) {
        console.warn('LLM API 调用失败，已自动回退到本地情绪引擎:', err);
        const fallback = analyzeLocal(text);
        fallback.fallbackNotice = true;
        return fallback;
      }
    }
    return analyzeLocal(text);
  }

  function buildManualResult(emotionKey, text) {
    const key = EMOTION_META[emotionKey] ? emotionKey : 'calm';
    const base = analyzeLocal(text || '');
    const raw = { ...base.scores };
    ALL_KEYS.forEach((k) => { raw[k] = (raw[k] || 0.02) * 0.25; });
    raw[key] = 0.82;
    return normalizeResult(raw, ['自主选择情绪'], 'manual');
  }

  return {
    EMOTION_META,
    ALL_KEYS,
    analyze,
    analyzeLocal,
    buildManualResult,
    getSavedConfig,
    saveConfig
  };
})();
