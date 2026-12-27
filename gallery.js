/**
 * 「灵感画廊」16 件精选可试听视听作品库
 * 覆盖 7 大原创梦境风景世界、毕加索立体主义与银盐黑白 3 大艺术风格，横跨 12 种情绪。
 */

const InspirationGallery = (() => {
  const WORKS = [
    { id: 'gal-01', title: '金色余晖与山谷回声', emotion: 'joy',       artStyle: 'dream',  dreamIndex: 0, templateIndex: 0,  seed: 1102, text: '傍晚的暖阳洒满山谷，归鸟掠过金色的溪水，心里满是轻盈与雀跃。' },
    { id: 'gal-02', title: '月夜扁舟与静谧星河', emotion: 'calm',      artStyle: 'dream',  dreamIndex: 2, templateIndex: 1,  seed: 2205, text: '晚风轻拂湖面，一叶小舟静静泊在月光里，此刻只觉得岁月静好、内心安宁。' },
    { id: 'gal-03', title: '海岸灯塔的守望',     emotion: 'sad',       artStyle: 'dream',  dreamIndex: 1, templateIndex: 2,  seed: 3309, text: '远方的海浪拍打着礁石，灯塔独自亮起微光，思念在夜色中慢慢漫延。' },
    { id: 'gal-04', title: '红枫石桥与秋日私语', emotion: 'grateful',  artStyle: 'dream',  dreamIndex: 3, templateIndex: 4,  seed: 4412, text: '漫山红枫落在石桥边，感激生命中每一次温柔的相遇与真诚的陪伴。' },
    { id: 'gal-05', title: '晨光秘境与森林白鹿', emotion: 'calm',      artStyle: 'dream',  dreamIndex: 4, templateIndex: 15, seed: 5518, text: '清晨的第一缕光穿透林间，白鹿驻足凝望，整个世界都安静了下来。' },
    { id: 'gal-06', title: '细雨霓虹与独行伞影', emotion: 'sad',       artStyle: 'dream',  dreamIndex: 5, templateIndex: 6,  seed: 6624, text: '微雨打湿了傍晚的街道，路灯在积水里拉出长长倒影，心头泛起淡淡失落。' },
    { id: 'gal-07', title: '驶向海边的樱花列车', emotion: 'joy',       artStyle: 'dream',  dreamIndex: 6, templateIndex: 9,  seed: 7731, text: '粉色的樱花瓣随海风飘进车窗，列车正载着满怀期待开往晴朗的明天！' },
    { id: 'gal-08', title: '银盐暗房 · 雾中灯塔', emotion: 'confused',  artStyle: 'silver', dreamIndex: 1, templateIndex: 19, seed: 8836, text: '黑白胶片里的迷雾海岸，虽然暂时看不清远方，但灯塔始终在前方闪耀。' },
    { id: 'gal-09', title: '银盐暗房 · 雨夜街角', emotion: 'fear',      artStyle: 'silver', dreamIndex: 5, templateIndex: 11, seed: 9942, text: '静谧深沉的黑白雨夜，握紧手中的微光，每一步都在积蓄前行的勇气。' },
    { id: 'gal-10', title: '银盐暗房 · 森林光柱', emotion: 'shame',     artStyle: 'silver', dreamIndex: 4, templateIndex: 13, seed: 1054, text: '光影交错的林间小径，把刚才的小尴尬轻轻放下，风会带走所有局促。' },
    { id: 'gal-11', title: '立体主义 · 吉他与微风', emotion: 'joy',     artStyle: 'cubism', dreamIndex: 0, templateIndex: 1,  seed: 2167, text: '明快的色块与琴弦交织成一首即兴乐曲，把今天的好心情弹给风听！' },
    { id: 'gal-12', title: '立体主义 · 格尔尼卡之焰', emotion: 'angry', artStyle: 'cubism', dreamIndex: 0, templateIndex: 5,  seed: 3278, text: '锐利的几何切面与炽热朱红，直面内心积压的愤怒，然后痛快释放。' },
    { id: 'gal-13', title: '立体主义 · 倒计时脉冲', emotion: 'tense',   artStyle: 'cubism', dreamIndex: 1, templateIndex: 11, seed: 4389, text: '指针滴答逼近，紧绷的神经在几何星盘中交错，深呼吸一次稳住节拍。' },
    { id: 'gal-14', title: '立体主义 · 惊艳星芒',   emotion: 'surprised',artStyle: 'cubism', dreamIndex: 6, templateIndex: 17, seed: 5490, text: '意想不到的奇迹突然降临，日月同辉的撞色画面定格这份震撼瞬间！' },
    { id: 'gal-15', title: '立体主义 · 冷翠猫影',   emotion: 'jealous', artStyle: 'cubism', dreamIndex: 4, templateIndex: 8,  seed: 6501, text: '翡翠与暗绿交织的几何猫咪，把心里淡淡的酸涩转化为自我成长的灵感。' },
    { id: 'gal-16', title: '立体主义 · 浊雾与破界', emotion: 'disgust', artStyle: 'cubism', dreamIndex: 5, templateIndex: 18, seed: 7612, text: '果断远离一切消耗自己的杂音，破茧而出的彩窗蝶翼奔向清澈自由。' }
  ];

  // 使用离屏 Canvas 为画廊作品生成真实缩略图
  function renderWorkPreview(work) {
    const w = 360, h = 210;
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const ctx = off.getContext('2d');

    const createRng = (s) => {
      let a = s >>> 0;
      return () => {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };

    const rng = createRng(work.seed);
    if ((work.artStyle === 'dream' || work.artStyle === 'silver') && typeof DreamscapeEngine !== 'undefined') {
      DreamscapeEngine.drawScene(ctx, w, h, work.dreamIndex, work.emotion, rng);
      if (work.artStyle === 'silver') {
        try {
          const img = ctx.getImageData(0, 0, w, h);
          const d = img.data;
          for (let i = 0; i < d.length; i += 4) {
            let lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            lum = Math.max(0, Math.min(255, (lum - 128) * 1.2 + 128));
            d[i] = lum; d[i + 1] = lum; d[i + 2] = lum;
          }
          ctx.putImageData(img, 0, 0);
        } catch {}
      }
    } else {
      // 立体主义缩略预览色块构图
      const meta = EmotionEngine.EMOTION_META[work.emotion] || EmotionEngine.EMOTION_META.joy;
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#1B2030');
      g.addColorStop(1, meta.accent + '66');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      const cols = [meta.accent, '#F4EAD5', '#2B7A9B', '#E85D4A', '#1E2430'];
      for (let i = 0; i < 9; i++) {
        ctx.save();
        ctx.translate(rng() * w, rng() * h);
        ctx.rotate((rng() - 0.5) * 1.6);
        ctx.fillStyle = cols[i % cols.length];
        ctx.globalAlpha = 0.45 + rng() * 0.42;
        ctx.fillRect(-45, -35, 90, 70);
        ctx.strokeStyle = '#0D1017';
        ctx.lineWidth = 2;
        ctx.strokeRect(-45, -35, 90, 70);
        ctx.restore();
      }
    }
    return off.toDataURL('image/jpeg', 0.72);
  }

  return {
    WORKS,
    renderWorkPreview
  };
})();
