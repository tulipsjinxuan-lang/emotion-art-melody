/**
 * 毕加索立体主义（Cubism）风格静态抽象画生成引擎（6 大构图模板版）
 * - 完全静态绘制，无动态抖动与闪烁
 * - 内置 6 套截然不同的毕加索经典构图主体模板，点击“换一幅构图”轮换展示：
 *   1. 双面肖像 (Double Portrait)
 *   2. 立体吉他静物 (Cubist Guitar)
 *   3. 解构飞鸟与日月 (Dove & Celestial)
 *   4. 对望双人剪影 (Twin Faces)
 *   5. 桌畔花瓶静物 (Tabletop Vase)
 *   6. 牛角面具与光束 (Minotaur Mask)
 */

const ArtCanvasEngine = (() => {
  let canvas, ctx;
  let width = 0, height = 0, dpr = 1;
  let seed = 4217;
  let templateIndex = 0;
  let dreamIndex = 0;
  let artStyle = 'dream'; // 'dream' (梦境插画) | 'cubism' (立体主义) | 'silver' (银盐黑白)
  let currentEmotion = { dominant: 'calm', intensity: 0.7, label: '平静', en: 'Calm' };
  let transitionRafId = null;

  const STYLE_META = {
    dream:  { id: 'dream',  cn: '梦境插画', en: 'DREAMSCAPE' },
    cubism: { id: 'cubism', cn: '立体主义', en: 'CUBISM' },
    silver: { id: 'silver', cn: '银盐黑白', en: 'SILVER GELATIN' }
  };

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function lerpHex(hexA, hexB, t) {
    const [r1, g1, b1] = hexToRgb(hexA);
    const [r2, g2, b2] = hexToRgb(hexB);
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    // 转场中的插值色会被画作当作十六进制色再拼透明度，保持 #rrggbb 格式。
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  }

  function blendStyles(fromStyle, toStyle, t) {
    return {
      bg: lerpHex(fromStyle.bg, toStyle.bg, t),
      bgShade: lerpHex(fromStyle.bgShade, toStyle.bgShade, t),
      ink: lerpHex(fromStyle.ink, toStyle.ink, t),
      colors: fromStyle.colors.map((c, idx) => lerpHex(c, toStyle.colors[idx], t)),
      sharpness: fromStyle.sharpness + (toStyle.sharpness - fromStyle.sharpness) * t,
      lineWidth: fromStyle.lineWidth + (toStyle.lineWidth - fromStyle.lineWidth) * t,
      eyeStyle: t > 0.55 ? toStyle.eyeStyle : fromStyle.eyeStyle
    };
  }

  function cancelTransition() {
    if (transitionRafId) {
      cancelAnimationFrame(transitionRafId);
      transitionRafId = null;
    }
  }

  const TEMPLATES = [
    { id: 'portrait',   name: 'DOUBLE PORTRAIT',    cn: '双面肖像' },
    { id: 'guitar',     name: 'CUBIST GUITAR',      cn: '立体吉他静物' },
    { id: 'dove',       name: 'DOVE & SUN',         cn: '飞鸟与日月' },
    { id: 'twins',      name: 'TWIN DIALOGUE',      cn: '对望双人剪影' },
    { id: 'vase',       name: 'TABLETOP VASE',      cn: '桌畔花瓶静物' },
    { id: 'minotaur',   name: 'MINOTAUR MASK',      cn: '牛角图腾与光束' },
    { id: 'violin',     name: 'CUBIST VIOLIN',      cn: '小提琴与琴弓' },
    { id: 'harlequin',  name: 'HARLEQUIN MASK',     cn: '菱格小丑面具' },
    { id: 'cat',        name: 'GEOMETRIC CAT',      cn: '几何猫咪静坐' },
    { id: 'sailboat',   name: 'MEDITERRANEAN SAIL', cn: '地中海白帆' },
    { id: 'cityscape',  name: 'CUBIST HILLTOWN',    cn: '立体山城塔楼' },
    { id: 'clock',      name: 'DECONSTRUCTED CLOCK',cn: '解构怀表星盘' },
    { id: 'fish',       name: 'TWIN FISH TOTEM',    cn: '深海双鱼图腾' },
    { id: 'hand',       name: 'HAND & FLOWER',      cn: '托花之手' },
    { id: 'dancer',     name: 'CUBIST DANCER',      cn: '几何舞者剪影' },
    { id: 'owl',        name: 'PICASSO OWL',        cn: '智慧猫头鹰' },
    { id: 'candle',     name: 'CANDLE & BOOK',      cn: '烛台与书卷' },
    { id: 'sunmoon',    name: 'SUN & MOON FACE',    cn: '日月同辉脸谱' },
    { id: 'butterfly',  name: 'STAINED BUTTERFLY',  cn: '彩窗蝶翼' },
    { id: 'lighthouse', name: 'COASTAL LIGHTHOUSE', cn: '海岸灯塔浪花' }
  ];

  // 可复现伪随机数生成器（Mulberry32）
  function createRng(s) {
    let a = s >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 11 种情绪的毕加索艺术色板与造型参数
  const PICASSO_STYLES = {
    joy: {
      bg: '#F4EAD5',
      bgShade: '#E6D1A8',
      ink: '#1E2430',
      colors: ['#F2A900', '#E85D4A', '#2B7A9B', '#F7D060', '#58B19F', '#FFF6E3'],
      sharpness: 0.25,
      lineWidth: 3.2,
      eyeStyle: 'happy'
    },
    calm: {
      bg: '#E6F2EE',
      bgShade: '#CBE3DC',
      ink: '#1C3538',
      colors: ['#56A3A6', '#84C7AE', '#D4EDE8', '#3B6E75', '#A8D8C8', '#F6FBF9'],
      sharpness: 0.18,
      lineWidth: 2.6,
      eyeStyle: 'grateful'
    },
    sad: {
      bg: '#1A2B42',
      bgShade: '#0E192B',
      ink: '#09111E',
      colors: ['#2C4D75', '#4A739E', '#7BA0C2', '#1F3654', '#A8C0D6', '#3A506B'],
      sharpness: 0.35,
      lineWidth: 3.4,
      eyeStyle: 'sad'
    },
    tense: {
      bg: '#232024',
      bgShade: '#151217',
      ink: '#0D0B0E',
      colors: ['#C93838', '#D9822B', '#E8DFD1', '#544C52', '#8C2727', '#B5A898'],
      sharpness: 0.78,
      lineWidth: 3.8,
      eyeStyle: 'tense'
    },
    confused: {
      bg: '#2A2B36',
      bgShade: '#1E1F29',
      ink: '#13141C',
      colors: ['#7E7A9E', '#A8A5C4', '#6E8FA3', '#C9C4B8', '#4F526B', '#92A8B3'],
      sharpness: 0.55,
      lineWidth: 2.8,
      eyeStyle: 'confused'
    },
    angry: {
      bg: '#261414',
      bgShade: '#160B0B',
      ink: '#0A0707',
      colors: ['#D62828', '#F77F00', '#FCBF49', '#EAE2B7', '#7A1616', '#3D3535'],
      sharpness: 0.92,
      lineWidth: 4.3,
      eyeStyle: 'angry'
    },
    fear: {
      bg: '#161A26',
      bgShade: '#0C0F17',
      ink: '#07090F',
      colors: ['#343E59', '#5A6988', '#8B9BB4', '#262C3D', '#C5CDD9', '#4A4458'],
      sharpness: 0.72,
      lineWidth: 3.5,
      eyeStyle: 'fear'
    },
    surprised: {
      bg: '#1E2D4C',
      bgShade: '#131D33',
      ink: '#10141F',
      colors: ['#FFD43B', '#FF4D6D', '#2EC4B6', '#FFFFFF', '#FF9F1C', '#4361EE'],
      sharpness: 0.5,
      lineWidth: 3.6,
      eyeStyle: 'surprised'
    },
    grateful: {
      bg: '#F2DFD3',
      bgShade: '#E3C5B5',
      ink: '#3A2622',
      colors: ['#E07A7A', '#E8A87C', '#C38D9E', '#85A389', '#F6D8AE', '#B85D68'],
      sharpness: 0.2,
      lineWidth: 2.9,
      eyeStyle: 'grateful'
    },
    jealous: {
      bg: '#14241E',
      bgShade: '#0C1713',
      ink: '#070F0C',
      colors: ['#2D6A4F', '#52B788', '#95D5B2', '#4A2C5E', '#1B4332', '#B7B742'],
      sharpness: 0.68,
      lineWidth: 3.6,
      eyeStyle: 'jealous'
    },
    shame: {
      bg: '#2E1E26',
      bgShade: '#1E1319',
      ink: '#140B10',
      colors: ['#B5485D', '#D9889B', '#7A3E4D', '#E8C5C8', '#523440', '#9E6B77'],
      sharpness: 0.32,
      lineWidth: 3.0,
      eyeStyle: 'shame'
    },
    disgust: {
      bg: '#242618',
      bgShade: '#17190F',
      ink: '#0F1009',
      colors: ['#8A9A2B', '#6B6E3A', '#B5A642', '#4F4236', '#C2C49A', '#5E6B5C'],
      sharpness: 0.76,
      lineWidth: 3.7,
      eyeStyle: 'disgust'
    }
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawMasterpiece();
  }

  function drawPoly(pts, fill, stroke, lineWidth, alpha = 1) {
    ctx.save();
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.closePath();
    if (fill) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.globalAlpha = Math.min(1, alpha + 0.12);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  function fillCubistPattern(points, patternType, inkColor, rng) {
    ctx.save();
    ctx.beginPath();
    points.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
    ctx.closePath();
    ctx.clip();

    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);

    ctx.strokeStyle = inkColor;
    ctx.fillStyle = inkColor;
    ctx.globalAlpha = 0.16;

    if (patternType === 'hatch') {
      ctx.lineWidth = 1.4;
      const gap = 9 + Math.floor(rng() * 5);
      for (let x = minX - (maxY - minY); x < maxX + (maxY - minY); x += gap) {
        ctx.beginPath();
        ctx.moveTo(x, minY);
        ctx.lineTo(x + (maxY - minY) * 0.75, maxY);
        ctx.stroke();
      }
    } else if (patternType === 'dots') {
      const gap = 12;
      for (let x = minX; x < maxX; x += gap) {
        for (let y = minY; y < maxY; y += gap) {
          ctx.beginPath();
          ctx.arc(x, y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (patternType === 'stripes') {
      ctx.lineWidth = 2.0;
      const gap = 11;
      for (let y = minY; y < maxY; y += gap) {
        ctx.beginPath();
        ctx.moveTo(minX, y);
        ctx.lineTo(maxX, y);
        ctx.stroke();
      }
    } else if (patternType === 'grid') {
      ctx.lineWidth = 1.2;
      const gap = 16;
      for (let x = minX; x < maxX; x += gap) {
        ctx.beginPath();
        ctx.moveTo(x, minY);
        ctx.lineTo(x, maxY);
        ctx.stroke();
      }
      for (let y = minY; y < maxY; y += gap) {
        ctx.beginPath();
        ctx.moveTo(minX, y);
        ctx.lineTo(maxX, y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCanvasTexture(style, rng) {
    const grad = ctx.createRadialGradient(
      width * 0.5, height * 0.38, Math.min(width, height) * 0.08,
      width * 0.5, height * 0.45, Math.max(width, height) * 0.82
    );
    grad.addColorStop(0, style.bg);
    grad.addColorStop(1, style.bgShade);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.032)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.032)';
    for (let y = 0; y < height; y += 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(rng() * width, rng() * height, 1.4, 1.4);
    }
    ctx.restore();
  }

  function drawBackgroundPlanes(style, rng) {
    const planeCount = 12 + Math.floor(style.sharpness * 5);
    for (let i = 0; i < planeCount; i++) {
      const color = style.colors[Math.floor(rng() * style.colors.length)];
      const alpha = 0.28 + rng() * 0.4;
      const px = rng() * width;
      const py = rng() * height * 0.9;
      const w = (0.14 + rng() * 0.28) * Math.min(width, height);
      const h = (0.14 + rng() * 0.3) * Math.min(width, height);
      const skew = (rng() - 0.5) * w * (0.45 + style.sharpness * 0.7);
      const angle = (rng() - 0.5) * Math.PI * (0.35 + style.sharpness * 0.7);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);

      const pts = rng() < 0.32 + style.sharpness * 0.25
        ? [[-w * 0.5, h * 0.45], [skew * 0.5, -h * 0.55], [w * 0.55, h * 0.35]]
        : [[-w * 0.5, -h * 0.42], [w * 0.45 + skew * 0.35, -h * 0.52], [w * 0.55, h * 0.48], [-w * 0.45 + skew * 0.25, h * 0.5]];

      drawPoly(pts, color, style.ink, Math.max(1.3, style.lineWidth * 0.5), alpha);
      const roll = rng();
      if (roll < 0.18) fillCubistPattern(pts, 'hatch', style.ink, rng);
      else if (roll < 0.28) fillCubistPattern(pts, 'dots', style.ink, rng);
      else if (roll < 0.38) fillCubistPattern(pts, 'stripes', style.ink, rng);
      ctx.restore();
    }

    // 贯穿构图的几何参考分割线
    ctx.save();
    ctx.strokeStyle = style.ink;
    ctx.globalAlpha = 0.2;
    ctx.lineWidth = 1.6;
    const cx = width * 0.5, cy = height * 0.38;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI + (rng() - 0.5) * 0.35;
      const r = Math.max(width, height);
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  }

  // =========================================================================
  // 模板 1：双面肖像 (Double Portrait)
  // =========================================================================
  function drawTemplatePortrait(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.27;
    const cx = width * 0.5 + (rng() - 0.5) * s * 0.15;
    const cy = height * 0.37;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rng() - 0.5) * 0.1);

    // 背后弧形光环
    ctx.beginPath();
    ctx.arc(-s * 0.18, -s * 0.08, s * 1.12, Math.PI * 0.2, Math.PI * 1.45);
    ctx.closePath();
    ctx.fillStyle = style.colors[2];
    ctx.globalAlpha = 0.78;
    ctx.fill();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = style.lineWidth;
    ctx.stroke();

    // 肩部几何块
    const shoulders = [[-s * 0.85, s * 1.22], [-s * 0.48, s * 0.72], [s * 0.52, s * 0.68], [s * 0.92, s * 1.22]];
    drawPoly(shoulders, style.colors[3], style.ink, style.lineWidth, 0.88);
    fillCubistPattern(shoulders, 'stripes', style.ink, rng);

    // 左/右分裂脸庞
    const leftFace = [[0, -s * 0.92], [-s * 0.68, -s * 0.62], [-s * 0.78, s * 0.18], [-s * 0.42, s * 0.82], [s * 0.06, s * 0.78], [-s * 0.08, 0]];
    const rightFace = [[0, -s * 0.92], [s * 0.64, -s * 0.58], [s * 0.78, s * 0.05], [s * 0.52, s * 0.78], [s * 0.06, s * 0.78], [-s * 0.08, 0]];
    drawPoly(leftFace, style.colors[0], style.ink, style.lineWidth, 0.92);
    drawPoly(rightFace, style.colors[1], style.ink, style.lineWidth, 0.92);
    fillCubistPattern(rightFace, 'hatch', style.ink, rng);

    // 侧影鼻梁折线
    ctx.beginPath();
    ctx.moveTo(s * 0.04, -s * 0.86);
    ctx.lineTo(-s * 0.05, -s * 0.25);
    ctx.lineTo(s * 0.24, s * 0.18);
    ctx.lineTo(-s * 0.06, s * 0.26);
    ctx.lineTo(s * 0.05, s * 0.74);
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = style.lineWidth * 1.15;
    ctx.stroke();

    drawCubistEyes(style, s);
    drawCubistMouth(style, s);
    ctx.restore();
  }

  function drawCubistEyes(style, s) {
    const eType = style.eyeStyle;
    const lx = -s * 0.36, ly = -s * 0.18;
    const rx = s * 0.34, ry = -s * 0.26;

    const almond = (x, y, a, b, rot, px = 0, py = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(-a, 0);
      ctx.quadraticCurveTo(0, -b * 1.35, a, 0);
      ctx.quadraticCurveTo(0, b * 1.35, -a, 0);
      ctx.closePath();
      ctx.fillStyle = '#F7F3EA';
      ctx.fill();
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = style.lineWidth * 0.85;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px, py, Math.min(a, b) * 0.52, 0, Math.PI * 2);
      ctx.fillStyle = style.ink;
      ctx.fill();
      ctx.restore();
    };

    if (eType === 'happy' || eType === 'grateful') {
      ctx.save();
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = style.lineWidth;
      ctx.beginPath();
      ctx.arc(lx, ly + s * 0.04, s * 0.15, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();
      almond(rx, ry, s * 0.17, s * 0.11, -0.1);
    } else if (eType === 'sad') {
      almond(lx, ly, s * 0.17, s * 0.1, 0.22, 0, s * 0.03);
      almond(rx, ry + s * 0.06, s * 0.16, s * 0.1, -0.22, 0, s * 0.03);
      drawPoly([[lx - s * 0.04, ly + s * 0.12], [lx - s * 0.12, ly + s * 0.42], [lx + s * 0.04, ly + s * 0.36]], '#A8C0D6', style.ink, 2);
    } else if (eType === 'angry') {
      almond(lx, ly, s * 0.18, s * 0.09, 0.28, s * 0.03, 0);
      almond(rx, ry, s * 0.18, s * 0.09, -0.32, -s * 0.03, 0);
      ctx.save();
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = style.lineWidth * 1.35;
      ctx.beginPath();
      ctx.moveTo(lx - s * 0.2, ly - s * 0.22);
      ctx.lineTo(lx + s * 0.18, ly - s * 0.08);
      ctx.moveTo(rx + s * 0.2, ry - s * 0.22);
      ctx.lineTo(rx - s * 0.18, ry - s * 0.06);
      ctx.stroke();
      ctx.restore();
    } else if (eType === 'surprised') {
      [[lx, ly, s * 0.16], [rx, ry, s * 0.19]].forEach(([x, y, r]) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = style.ink;
        ctx.lineWidth = style.lineWidth;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, r * 0.36, 0, Math.PI * 2);
        ctx.fillStyle = style.ink;
        ctx.fill();
      });
    } else if (eType === 'shame') {
      ctx.save();
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = style.lineWidth;
      ctx.beginPath();
      ctx.arc(lx, ly - s * 0.04, s * 0.14, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx, ry - s * 0.02, s * 0.14, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.restore();
    } else {
      almond(lx, ly, s * 0.17, s * 0.1, eType === 'disgust' ? -0.24 : 0.08, eType === 'jealous' ? s * 0.06 : 0, 0);
      almond(rx, ry, s * 0.16, s * 0.11, eType === 'disgust' ? 0.28 : -0.1, eType === 'jealous' ? s * 0.06 : 0, 0);
    }
  }

  function drawCubistMouth(style, s) {
    const my = s * 0.46;
    ctx.save();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = style.lineWidth;
    ctx.lineCap = 'round';
    const e = style.eyeStyle;
    ctx.beginPath();
    if (e === 'happy' || e === 'grateful') {
      ctx.moveTo(-s * 0.24, my - s * 0.02);
      ctx.quadraticCurveTo(0, my + s * 0.18, s * 0.24, my - s * 0.05);
    } else if (e === 'sad' || e === 'shame') {
      ctx.moveTo(-s * 0.2, my + s * 0.08);
      ctx.quadraticCurveTo(0, my - s * 0.08, s * 0.2, my + s * 0.08);
    } else if (e === 'surprised') {
      ctx.arc(0, my + s * 0.04, s * 0.11, 0, Math.PI * 2);
      ctx.fillStyle = style.colors[1];
      ctx.fill();
    } else if (e === 'angry' || e === 'tense' || e === 'disgust') {
      ctx.moveTo(-s * 0.24, my + s * 0.04);
      ctx.lineTo(-s * 0.08, my - s * 0.04);
      ctx.lineTo(s * 0.08, my + s * 0.05);
      ctx.lineTo(s * 0.24, my - s * 0.03);
    } else {
      ctx.moveTo(-s * 0.2, my + s * 0.02);
      ctx.bezierCurveTo(-s * 0.06, my - s * 0.08, s * 0.08, my + s * 0.1, s * 0.22, my - s * 0.02);
    }
    ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // 模板 2：立体主义吉他静物 (Cubist Guitar Still Life)
  // =========================================================================
  function drawTemplateGuitar(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.3;
    const cx = width * 0.5;
    const cy = height * 0.38;

    ctx.save();
    ctx.translate(cx, cy);

    // 背后倾斜的乐谱纸片拼贴
    const sheet = [[-s * 1.15, -s * 0.65], [s * 0.35, -s * 0.85], [s * 0.55, s * 0.72], [-s * 0.95, s * 0.88]];
    drawPoly(sheet, style.colors[5], style.ink, style.lineWidth * 0.8, 0.85);
    fillCubistPattern(sheet, 'stripes', style.ink, rng);

    // 桌面暗色块
    const table = [[-s * 1.35, s * 0.55], [s * 1.35, s * 0.38], [s * 1.45, s * 1.1], [-s * 1.4, s * 1.15]];
    drawPoly(table, style.colors[3], style.ink, style.lineWidth, 0.82);
    fillCubistPattern(table, 'grid', style.ink, rng);

    // 斜置解构吉他主体
    ctx.save();
    ctx.rotate(-0.28 + (rng() - 0.5) * 0.14);

    // 左半琴身（柔和曲线）
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.65);
    ctx.bezierCurveTo(-s * 0.55, -s * 0.62, -s * 0.55, -s * 0.12, -s * 0.25, -s * 0.02);
    ctx.bezierCurveTo(-s * 0.72, s * 0.12, -s * 0.72, s * 0.85, 0, s * 0.85);
    ctx.closePath();
    ctx.fillStyle = style.colors[0];
    ctx.globalAlpha = 0.94;
    ctx.fill();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = style.lineWidth;
    ctx.stroke();

    // 右半琴身（错位几何切割面）
    const rightBody = [
      [s * 0.04, -s * 0.58],
      [s * 0.52, -s * 0.45],
      [s * 0.32, s * 0.04],
      [s * 0.68, s * 0.35],
      [s * 0.48, s * 0.92],
      [0, s * 0.85]
    ];
    drawPoly(rightBody, style.colors[1], style.ink, style.lineWidth, 0.93);
    fillCubistPattern(rightBody, 'hatch', style.ink, rng);

    // 琴颈与琴头
    const neck = [[-s * 0.11, -s * 1.25], [s * 0.11, -s * 1.25], [s * 0.14, -s * 0.35], [-s * 0.14, -s * 0.35]];
    drawPoly(neck, style.colors[2], style.ink, style.lineWidth, 0.95);

    // 标志性黑色/撞色音孔（正圆 + 半圆错位）
    ctx.beginPath();
    ctx.arc(-s * 0.04, s * 0.12, s * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = style.ink;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(s * 0.08, s * 0.16, s * 0.16, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.fillStyle = style.colors[4];
    ctx.fill();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // 琴桥与 5 根贯穿琴弦
    drawPoly([[-s * 0.24, s * 0.52], [s * 0.24, s * 0.52], [s * 0.2, s * 0.61], [-s * 0.2, s * 0.61]], style.ink, style.ink, 1);
    ctx.strokeStyle = style.colors[5];
    ctx.lineWidth = 1.6;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.042, -s * 1.2);
      ctx.lineTo(i * s * 0.052, s * 0.55);
      ctx.stroke();
    }
    ctx.restore();

    // 右侧立体派解构高脚酒杯
    const glassCup = [[s * 0.65, -s * 0.18], [s * 1.05, -s * 0.22], [s * 0.92, s * 0.22], [s * 0.74, s * 0.2]];
    drawPoly(glassCup, style.colors[4], style.ink, style.lineWidth * 0.9, 0.88);
    ctx.beginPath();
    ctx.moveTo(s * 0.83, s * 0.21);
    ctx.lineTo(s * 0.83, s * 0.64);
    ctx.moveTo(s * 0.66, s * 0.64);
    ctx.lineTo(s * 1.0, s * 0.64);
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = style.lineWidth;
    ctx.stroke();

    ctx.restore();
  }

  // =========================================================================
  // 模板 3：解构飞鸟与日月 (Dove & Celestial)
  // =========================================================================
  function drawTemplateDove(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.3;
    const cx = width * 0.5;
    const cy = height * 0.37;

    ctx.save();
    ctx.translate(cx, cy);

    // 背后被十字切割的立体主义太阳/月亮圆盘
    const sunX = s * 0.55, sunY = -s * 0.42, sunR = s * 0.48;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fillStyle = style.colors[3];
    ctx.globalAlpha = 0.88;
    ctx.fill();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = style.lineWidth;
    ctx.stroke();

    // 日月四象限色块切割
    ctx.beginPath();
    ctx.moveTo(sunX, sunY);
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 0.5);
    ctx.closePath();
    ctx.fillStyle = style.colors[0];
    ctx.fill();
    ctx.stroke();

    // 放射光芒折线
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      ctx.beginPath();
      ctx.moveTo(sunX + Math.cos(a) * (sunR + 8), sunY + Math.sin(a) * (sunR + 8));
      ctx.lineTo(sunX + Math.cos(a) * (sunR + s * 0.24), sunY + Math.sin(a) * (sunR + s * 0.24));
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // 展翅立体派飞鸟：后翼（深色几何扇面）
    const backWing = [[-s * 0.15, -s * 0.08], [-s * 1.18, -s * 0.72], [-s * 0.82, s * 0.14], [-s * 0.25, s * 0.22]];
    drawPoly(backWing, style.colors[2], style.ink, style.lineWidth, 0.9);
    fillCubistPattern(backWing, 'hatch', style.ink, rng);

    // 飞鸟流线与多边形结合躯干
    const body = [[-s * 0.85, s * 0.48], [-s * 0.25, -s * 0.12], [s * 0.48, -s * 0.22], [s * 0.82, -s * 0.08], [s * 0.32, s * 0.35], [-s * 0.48, s * 0.58]];
    drawPoly(body, style.colors[5], style.ink, style.lineWidth, 0.94);

    // 前翼（明快多片几何羽翼）
    const wing1 = [[-s * 0.1, s * 0.05], [-s * 0.62, -s * 0.92], [s * 0.08, -s * 0.65], [s * 0.18, s * 0.02]];
    const wing2 = [[-s * 0.05, s * 0.02], [-s * 0.92, -s * 0.42], [-s * 0.45, -s * 0.75], [s * 0.02, -s * 0.12]];
    drawPoly(wing1, style.colors[0], style.ink, style.lineWidth, 0.92);
    drawPoly(wing2, style.colors[1], style.ink, style.lineWidth, 0.88);
    fillCubistPattern(wing1, 'dots', style.ink, rng);

    // 尾羽扇面
    const tail = [[-s * 0.78, s * 0.44], [-s * 1.28, s * 0.78], [-s * 0.88, s * 0.92], [-s * 0.46, s * 0.56]];
    drawPoly(tail, style.colors[4], style.ink, style.lineWidth, 0.9);

    // 鸟眼与几何喙部
    ctx.beginPath();
    ctx.arc(s * 0.46, -s * 0.08, s * 0.065, 0, Math.PI * 2);
    ctx.fillStyle = style.ink;
    ctx.fill();
    drawPoly([[s * 0.68, -s * 0.15], [s * 0.98, -s * 0.06], [s * 0.7, s * 0.03]], style.colors[0], style.ink, 2.4);

    // 橄榄枝曲线与几何叶
    ctx.beginPath();
    ctx.moveTo(s * 0.88, -s * 0.05);
    ctx.quadraticCurveTo(s * 1.05, s * 0.35, s * 0.72, s * 0.62);
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    [ [s * 0.95, s * 0.16, 0.4], [s * 0.86, s * 0.38, -0.5], [s * 0.75, s * 0.54, 0.3] ].forEach(([lx, ly, rot]) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.11, s * 0.045, 0, 0, Math.PI * 2);
      ctx.fillStyle = style.colors[4];
      ctx.fill();
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  // =========================================================================
  // 模板 4：对望双人剪影 (Twin Faces in Dialogue)
  // =========================================================================
  function drawTemplateTwins(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.29;
    const cx = width * 0.5;
    const cy = height * 0.38;

    ctx.save();
    ctx.translate(cx, cy);

    // 外框画廊拱门背景
    ctx.beginPath();
    ctx.arc(0, -s * 0.12, s * 1.08, Math.PI, 0);
    ctx.lineTo(s * 1.08, s * 0.95);
    ctx.lineTo(-s * 1.08, s * 0.95);
    ctx.closePath();
    ctx.fillStyle = style.colors[3];
    ctx.globalAlpha = 0.45;
    ctx.fill();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = style.lineWidth;
    ctx.stroke();

    // 左侧人像（暖亮色面，面向右）
    const leftProfile = [
      [-s * 0.95, -s * 0.75],
      [-s * 0.05, -s * 0.85],
      [s * 0.04, -s * 0.32],
      [s * 0.24, -s * 0.02], // 鼻尖嵌入中线
      [s * 0.02, s * 0.16],
      [s * 0.1, s * 0.38],
      [-s * 0.06, s * 0.72],
      [-s * 0.88, s * 0.85]
    ];
    drawPoly(leftProfile, style.colors[0], style.ink, style.lineWidth, 0.92);

    // 右侧人像（对比色面，与左脸共享中轴边界，面向左）
    const rightProfile = [
      [-s * 0.05, -s * 0.85],
      [s * 0.92, -s * 0.72],
      [s * 0.86, s * 0.85],
      [-s * 0.06, s * 0.72],
      [s * 0.1, s * 0.38],
      [s * 0.02, s * 0.16],
      [s * 0.24, -s * 0.02],
      [s * 0.04, -s * 0.32]
    ];
    drawPoly(rightProfile, style.colors[1], style.ink, style.lineWidth, 0.92);
    fillCubistPattern(rightProfile, 'hatch', style.ink, rng);

    // 两只遥遥相对的毕加索眼睛
    const drawSideEye = (x, y, flip) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flip, 1);
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, 0);
      ctx.quadraticCurveTo(0, -s * 0.16, s * 0.16, 0);
      ctx.quadraticCurveTo(0, s * 0.16, -s * 0.18, 0);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = style.lineWidth * 0.85;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s * 0.04, 0, s * 0.065, 0, Math.PI * 2);
      ctx.fillStyle = style.ink;
      ctx.fill();
      ctx.restore();
    };
    drawSideEye(-s * 0.34, -s * 0.22, 1);
    drawSideEye(s * 0.42, -s * 0.14, -1);

    // 底部交叠的圆弧颈部与色块
    ctx.beginPath();
    ctx.arc(0, s * 0.82, s * 0.42, Math.PI, 0);
    ctx.fillStyle = style.colors[2];
    ctx.fill();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = style.lineWidth;
    ctx.stroke();

    ctx.restore();
  }

  // =========================================================================
  // 模板 5：桌畔花瓶与果盘静物 (Tabletop Vase Still Life)
  // =========================================================================
  function drawTemplateVase(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.29;
    const cx = width * 0.5;
    const cy = height * 0.39;

    ctx.save();
    ctx.translate(cx, cy);

    // 左侧窗框与斜射光束
    const win = [[-s * 1.25, -s * 0.95], [-s * 0.35, -s * 0.95], [-s * 0.35, s * 0.35], [-s * 1.25, s * 0.45]];
    drawPoly(win, style.colors[2], style.ink, style.lineWidth, 0.72);
    fillCubistPattern(win, 'grid', style.ink, rng);

    // 倾斜立体派桌面
    const desk = [[-s * 1.38, s * 0.28], [s * 1.28, s * 0.15], [s * 1.48, s * 1.05], [-s * 1.28, s * 1.12]];
    drawPoly(desk, style.colors[3], style.ink, style.lineWidth, 0.9);
    fillCubistPattern(desk, 'stripes', style.ink, rng);

    // 抽象花束枝干与立体派花朵
    const flowers = [
      { x: -s * 0.35, y: -s * 0.68, r: s * 0.22, col: style.colors[1] },
      { x: s * 0.08,  y: -s * 0.86, r: s * 0.26, col: style.colors[0] },
      { x: s * 0.44,  y: -s * 0.56, r: s * 0.2,  col: style.colors[4] }
    ];
    flowers.forEach((f) => {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.12);
      ctx.quadraticCurveTo(f.x * 0.5, f.y * 0.4, f.x, f.y);
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = style.lineWidth;
      ctx.stroke();

      // 几何花瓣（多边形 + 圆心）
      ctx.save();
      ctx.translate(f.x, f.y);
      for (let k = 0; k < 5; k++) {
        ctx.rotate((Math.PI * 2) / 5);
        drawPoly([[0, 0], [-f.r * 0.38, -f.r], [f.r * 0.38, -f.r * 0.85]], f.col, style.ink, 2.2, 0.92);
      }
      ctx.beginPath();
      ctx.arc(0, 0, f.r * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = style.colors[5];
      ctx.fill();
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    });

    // 居中解构双耳花瓶（左右分裂着色）
    const vaseL = [[-s * 0.22, -s * 0.18], [0, -s * 0.18], [0, s * 0.72], [-s * 0.32, s * 0.72], [-s * 0.45, s * 0.25]];
    const vaseR = [[0, -s * 0.18], [s * 0.24, -s * 0.18], [s * 0.46, s * 0.28], [s * 0.28, s * 0.72], [0, s * 0.72]];
    drawPoly(vaseL, style.colors[0], style.ink, style.lineWidth, 0.95);
    drawPoly(vaseR, style.colors[1], style.ink, style.lineWidth, 0.95);
    fillCubistPattern(vaseR, 'dots', style.ink, rng);

    // 花瓶双耳弧线
    ctx.beginPath();
    ctx.arc(-s * 0.36, s * 0.14, s * 0.18, Math.PI * 0.5, Math.PI * 1.5);
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = style.lineWidth;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.36, s * 0.18, s * 0.18, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();

    // 右侧立体派果盘与几何水果
    const bowl = [[s * 0.52, s * 0.52], [s * 1.18, s * 0.46], [s * 1.02, s * 0.76], [s * 0.66, s * 0.78]];
    drawPoly(bowl, style.colors[5], style.ink, style.lineWidth, 0.92);
    ctx.beginPath();
    ctx.arc(s * 0.78, s * 0.44, s * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = style.colors[4];
    ctx.fill();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    drawPoly([[s * 0.88, s * 0.5], [s * 1.02, s * 0.22], [s * 1.12, s * 0.48]], style.colors[0], style.ink, 2.6);

    ctx.restore();
  }

  // =========================================================================
  // 模板 6：牛角面具与光束神殿 (Minotaur Mask & Beam)
  // =========================================================================
  function drawTemplateMinotaur(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.28;
    const cx = width * 0.5;
    const cy = height * 0.38;

    ctx.save();
    ctx.translate(cx, cy);

    // 背后斜穿而下的格尔尼卡式三角光束
    const beam = [[-s * 0.2, -s * 1.35], [s * 0.35, -s * 1.35], [s * 1.35, s * 1.15], [-s * 1.15, s * 1.15]];
    drawPoly(beam, style.colors[5], null, 0, 0.18);

    // 新月形几何双角（左右略微不对称，极具雕塑感）
    const leftHorn = [[-s * 0.38, -s * 0.45], [-s * 1.05, -s * 0.88], [-s * 0.82, -s * 0.22], [-s * 0.45, -s * 0.12]];
    const rightHorn = [[s * 0.38, -s * 0.48], [s * 1.12, -s * 0.94], [s * 0.84, -s * 0.18], [s * 0.44, -s * 0.1]];
    drawPoly(leftHorn, style.colors[3], style.ink, style.lineWidth, 0.95);
    drawPoly(rightHorn, style.colors[5], style.ink, style.lineWidth, 0.95);
    fillCubistPattern(leftHorn, 'hatch', style.ink, rng);

    // 盾形面具主脸（左/右/下三切面解构）
    const maskL = [[0, -s * 0.68], [-s * 0.68, -s * 0.42], [-s * 0.52, s * 0.45], [0, s * 0.85]];
    const maskR = [[0, -s * 0.68], [s * 0.68, -s * 0.38], [s * 0.54, s * 0.42], [0, s * 0.85]];
    drawPoly(maskL, style.colors[0], style.ink, style.lineWidth, 0.94);
    drawPoly(maskR, style.colors[1], style.ink, style.lineWidth, 0.94);
    fillCubistPattern(maskR, 'dots', style.ink, rng);

    // 额头中心几何菱形印记
    const diamond = [[0, -s * 0.54], [s * 0.16, -s * 0.32], [0, -s * 0.12], [-s * 0.16, -s * 0.32]];
    drawPoly(diamond, style.colors[2], style.ink, style.lineWidth * 0.9, 0.95);

    // 锐利几何双眼
    drawPoly([[-s * 0.44, -s * 0.12], [-s * 0.14, -s * 0.18], [-s * 0.18, s * 0.02], [-s * 0.42, s * 0.02]], '#FFFFFF', style.ink, 2.8);
    drawPoly([[s * 0.16, -s * 0.16], [s * 0.46, -s * 0.08], [s * 0.42, s * 0.06], [s * 0.18, s * 0.02]], '#FFFFFF', style.ink, 2.8);
    ctx.fillStyle = style.ink;
    ctx.beginPath();
    ctx.arc(-s * 0.28, -s * 0.06, s * 0.055, 0, Math.PI * 2);
    ctx.arc(s * 0.31, -s * 0.04, s * 0.055, 0, Math.PI * 2);
    ctx.fill();

    // 鼻环与口鼻几何体块
    const muzzle = [[-s * 0.32, s * 0.28], [s * 0.32, s * 0.24], [s * 0.24, s * 0.74], [-s * 0.24, s * 0.74]];
    drawPoly(muzzle, style.colors[4], style.ink, style.lineWidth, 0.92);
    ctx.beginPath();
    ctx.arc(0, s * 0.62, s * 0.16, 0, Math.PI * 2);
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = style.lineWidth * 1.1;
    ctx.stroke();

    ctx.restore();
  }

  // =========================================================================
  // 新增模板 7 ~ 20：14 套风格迥异的毕加索立体主义构图主体
  // =========================================================================

  // 模板 7：小提琴与琴弓
  function drawTemplateViolin(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.29;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.38);
    ctx.rotate(0.24);
    const leftWing = [[0, -s * 0.8], [-s * 0.55, -s * 0.45], [-s * 0.22, 0], [-s * 0.65, s * 0.55], [0, s * 0.92]];
    const rightWing = [[0, -s * 0.8], [s * 0.5, -s * 0.38], [s * 0.24, s * 0.06], [s * 0.62, s * 0.52], [0, s * 0.92]];
    drawPoly(leftWing, style.colors[0], style.ink, style.lineWidth, 0.94);
    drawPoly(rightWing, style.colors[1], style.ink, style.lineWidth, 0.94);
    fillCubistPattern(rightWing, 'stripes', style.ink, rng);
    drawPoly([[-s * 0.08, -s * 1.28], [s * 0.08, -s * 1.28], [s * 0.1, s * 0.3], [-s * 0.1, s * 0.3]], style.colors[2], style.ink, style.lineWidth, 0.95);
    // 标志性立体派 F 音孔
    ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth;
    ctx.beginPath(); ctx.moveTo(-s * 0.28, -s * 0.1); ctx.quadraticCurveTo(-s * 0.16, s * 0.12, -s * 0.32, s * 0.34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.28, -s * 0.06); ctx.quadraticCurveTo(s * 0.16, s * 0.16, s * 0.32, s * 0.36); ctx.stroke();
    // 斜穿琴弓
    ctx.beginPath(); ctx.moveTo(-s * 1.1, s * 0.38); ctx.lineTo(s * 1.15, -s * 0.42);
    ctx.strokeStyle = style.colors[5]; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = style.ink; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  // 模板 8：菱格小丑面具（致敬毕加索《丑角》系列）
  function drawTemplateHarlequin(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.28;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.38);
    // 经典双角小丑帽
    drawPoly([[-s * 0.1, -s * 0.45], [-s * 0.95, -s * 0.85], [-s * 0.62, -s * 0.1]], style.colors[1], style.ink, style.lineWidth, 0.95);
    drawPoly([[s * 0.1, -s * 0.45], [s * 0.95, -s * 0.82], [s * 0.62, -s * 0.08]], style.colors[2], style.ink, style.lineWidth, 0.95);
    // 菱格拼贴脸部与衣领
    const mask = [[0, -s * 0.58], [s * 0.62, -s * 0.12], [s * 0.44, s * 0.65], [0, s * 0.86], [-s * 0.44, s * 0.65], [-s * 0.62, -s * 0.12]];
    drawPoly(mask, style.colors[0], style.ink, style.lineWidth, 0.94);
    fillCubistPattern(mask, 'grid', style.ink, rng);
    drawPoly([[0, -s * 0.58], [s * 0.62, -s * 0.12], [0, s * 0.18], [-s * 0.62, -s * 0.12]], style.colors[3], style.ink, style.lineWidth * 0.8, 0.82);
    // 菱形眼眶
    drawPoly([[-s * 0.32, -s * 0.16], [-s * 0.16, -s * 0.04], [-s * 0.32, s * 0.08], [-s * 0.48, -s * 0.04]], '#FFF', style.ink, 2.6);
    drawPoly([[s * 0.32, -s * 0.16], [s * 0.48, -s * 0.04], [s * 0.32, s * 0.08], [s * 0.16, -s * 0.04]], '#FFF', style.ink, 2.6);
    ctx.fillStyle = style.ink;
    ctx.beginPath(); ctx.arc(-s * 0.32, -s * 0.04, s * 0.05, 0, Math.PI * 2); ctx.arc(s * 0.32, -s * 0.04, s * 0.05, 0, Math.PI * 2); ctx.fill();
    // 折线褶皱领口
    drawPoly([[-s * 0.72, s * 0.95], [-s * 0.36, s * 0.68], [0, s * 0.92], [s * 0.36, s * 0.68], [s * 0.72, s * 0.95]], style.colors[4], style.ink, style.lineWidth, 0.92);
    ctx.restore();
  }

  // 模板 9：几何猫咪静坐
  function drawTemplateCat(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.28;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.39);
    // 卷曲几何猫尾
    ctx.beginPath(); ctx.moveTo(s * 0.42, s * 0.72); ctx.bezierCurveTo(s * 1.15, s * 0.62, s * 1.08, -s * 0.25, s * 0.72, -s * 0.18);
    ctx.strokeStyle = style.colors[2]; ctx.lineWidth = s * 0.15; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth; ctx.stroke();
    // 身体左右分裂三角
    const bodyL = [[0, -s * 0.18], [-s * 0.58, s * 0.88], [0, s * 0.88]];
    const bodyR = [[0, -s * 0.18], [s * 0.56, s * 0.88], [0, s * 0.88]];
    drawPoly(bodyL, style.colors[0], style.ink, style.lineWidth, 0.95);
    drawPoly(bodyR, style.colors[1], style.ink, style.lineWidth, 0.95);
    fillCubistPattern(bodyR, 'hatch', style.ink, rng);
    // 猫耳与六边形猫头
    drawPoly([[-s * 0.46, -s * 0.35], [-s * 0.55, -s * 0.92], [-s * 0.08, -s * 0.55]], style.colors[3], style.ink, style.lineWidth, 0.95);
    drawPoly([[s * 0.46, -s * 0.35], [s * 0.55, -s * 0.92], [s * 0.08, -s * 0.55]], style.colors[4], style.ink, style.lineWidth, 0.95);
    const head = [[-s * 0.48, -s * 0.38], [0, -s * 0.62], [s * 0.48, -s * 0.38], [s * 0.36, s * 0.04], [0, s * 0.12], [-s * 0.36, s * 0.04]];
    drawPoly(head, style.colors[5], style.ink, style.lineWidth, 0.94);
    // 错位大猫眼与胡须
    ctx.fillStyle = style.colors[0]; ctx.strokeStyle = style.ink; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(-s * 0.2, -s * 0.28, s * 0.11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.2, -s * 0.22, s * 0.11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = style.ink;
    ctx.fillRect(-s * 0.22, -s * 0.35, s * 0.04, s * 0.14);
    ctx.fillRect(s * 0.18, -s * 0.29, s * 0.04, s * 0.14);
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, -s * 0.04); ctx.lineTo(-s * 0.72, -s * 0.1);
    ctx.moveTo(-s * 0.28, s * 0.02); ctx.lineTo(-s * 0.7, s * 0.08);
    ctx.moveTo(s * 0.28, -s * 0.04); ctx.lineTo(s * 0.72, -s * 0.1);
    ctx.moveTo(s * 0.28, s * 0.02); ctx.lineTo(s * 0.7, s * 0.08);
    ctx.stroke();
    ctx.restore();
  }

  // 模板 10：地中海白帆
  function drawTemplateSailboat(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.3;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.39);
    // 几何海浪块
    drawPoly([[-s * 1.35, s * 0.45], [s * 1.35, s * 0.38], [s * 1.4, s * 1.05], [-s * 1.4, s * 1.05]], style.colors[2], style.ink, style.lineWidth, 0.88);
    fillCubistPattern([[-s * 1.35, s * 0.45], [s * 1.35, s * 0.38], [s * 1.4, s * 1.05], [-s * 1.4, s * 1.05]], 'stripes', style.ink, rng);
    // 背后太阳圆盘
    ctx.beginPath(); ctx.arc(-s * 0.68, -s * 0.52, s * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = style.colors[3]; ctx.fill(); ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth; ctx.stroke();
    // 左右交叠立体白帆
    drawPoly([[-s * 0.04, -s * 0.95], [-s * 0.82, s * 0.36], [-s * 0.04, s * 0.36]], style.colors[5], style.ink, style.lineWidth, 0.95);
    const sailR = [[s * 0.04, -s * 0.82], [s * 0.94, s * 0.34], [s * 0.04, s * 0.42]];
    drawPoly(sailR, style.colors[0], style.ink, style.lineWidth, 0.93);
    fillCubistPattern(sailR, 'dots', style.ink, rng);
    // 船身梯形
    drawPoly([[-s * 0.92, s * 0.42], [s * 0.98, s * 0.38], [s * 0.64, s * 0.78], [-s * 0.68, s * 0.78]], style.colors[1], style.ink, style.lineWidth, 0.96);
    ctx.restore();
  }

  // 模板 11：立体山城塔楼（致敬毕加索《奥尔塔的水库》早期分析立体主义）
  function drawTemplateCityscape(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.3;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.4);
    const blocks = [
      { pts: [[-s * 1.15, s * 0.85], [-s * 1.15, -s * 0.15], [-s * 0.55, -s * 0.35], [-s * 0.55, s * 0.85]], col: style.colors[2], pat: 'hatch' },
      { pts: [[-s * 0.62, s * 0.85], [-s * 0.62, -s * 0.62], [s * 0.05, -s * 0.88], [s * 0.05, s * 0.85]], col: style.colors[0], pat: 'grid' },
      { pts: [[0, s * 0.85], [0, -s * 0.48], [s * 0.68, -s * 0.68], [s * 0.68, s * 0.85]], col: style.colors[1], pat: 'stripes' },
      { pts: [[s * 0.52, s * 0.85], [s * 0.52, -s * 0.12], [s * 1.15, -s * 0.28], [s * 1.15, s * 0.85]], col: style.colors[3], pat: 'dots' }
    ];
    blocks.forEach((b) => {
      drawPoly(b.pts, b.col, style.ink, style.lineWidth, 0.94);
      fillCubistPattern(b.pts, b.pat, style.ink, rng);
    });
    // 建筑拱窗与高塔尖顶
    drawPoly([[-s * 0.34, -s * 0.76], [-s * 0.22, -s * 1.15], [-s * 0.08, -s * 0.82]], style.colors[4], style.ink, style.lineWidth, 0.95);
    [[-s * 0.88, s * 0.1], [-s * 0.34, -s * 0.25], [s * 0.28, -s * 0.12], [s * 0.8, s * 0.18]].forEach(([wx, wy]) => {
      drawPoly([[wx - 12, wy - 18], [wx + 12, wy - 22], [wx + 12, wy + 18], [wx - 12, wy + 22]], style.colors[5], style.ink, 2.4, 0.92);
    });
    ctx.restore();
  }

  // 模板 12：解构怀表与星盘
  function drawTemplateClock(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.29;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.38);
    // 外星盘环
    ctx.beginPath(); ctx.arc(0, 0, s * 0.98, 0, Math.PI * 2);
    ctx.fillStyle = style.colors[2]; ctx.globalAlpha = 0.72; ctx.fill();
    ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth; ctx.stroke();
    // 裂开的左右表盘
    ctx.beginPath(); ctx.arc(-s * 0.08, 0, s * 0.76, Math.PI * 0.5, Math.PI * 1.5); ctx.closePath();
    ctx.fillStyle = style.colors[5]; ctx.globalAlpha = 0.94; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.1, s * 0.06, s * 0.74, -Math.PI * 0.5, Math.PI * 0.5); ctx.closePath();
    ctx.fillStyle = style.colors[0]; ctx.fill(); ctx.stroke();
    // 12 刻度放射短线
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.58, Math.sin(a) * s * 0.58);
      ctx.lineTo(Math.cos(a) * s * 0.74, Math.sin(a) * s * 0.74);
      ctx.strokeStyle = style.ink; ctx.lineWidth = i % 3 === 0 ? 4 : 2; ctx.stroke();
    }
    // 几何指针与怀表顶环
    drawPoly([[0, 0], [-s * 0.08, -s * 0.52], [s * 0.06, -s * 0.48]], style.ink, style.ink, 1);
    drawPoly([[0, 0], [s * 0.58, s * 0.18], [s * 0.5, s * 0.28]], style.colors[1], style.ink, 2.4);
    ctx.beginPath(); ctx.arc(0, -s * 1.08, s * 0.16, 0, Math.PI * 2);
    ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth; ctx.stroke();
    ctx.restore();
  }

  // 模板 13：深海双鱼图腾
  function drawTemplateFish(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.3;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.38);
    // 居中圆环水波
    ctx.beginPath(); ctx.arc(0, 0, s * 0.96, 0, Math.PI * 2);
    ctx.fillStyle = style.colors[2]; ctx.globalAlpha = 0.55; ctx.fill();
    ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth; ctx.stroke();
    const drawCubistFish = (yOff, flip, colA, colB) => {
      ctx.save(); ctx.translate(0, yOff); ctx.scale(flip, 1);
      const body = [[-s * 0.65, 0], [-s * 0.1, -s * 0.36], [s * 0.58, -s * 0.06], [-s * 0.1, s * 0.34]];
      drawPoly(body, colA, style.ink, style.lineWidth, 0.94);
      fillCubistPattern(body, 'hatch', style.ink, rng);
      drawPoly([[s * 0.48, 0], [s * 0.94, -s * 0.36], [s * 0.82, 0], [s * 0.94, s * 0.36]], colB, style.ink, style.lineWidth, 0.94);
      ctx.beginPath(); ctx.arc(-s * 0.32, -s * 0.05, s * 0.07, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-s * 0.34, -s * 0.05, s * 0.03, 0, Math.PI * 2);
      ctx.fillStyle = style.ink; ctx.fill();
      ctx.restore();
    };
    drawCubistFish(-s * 0.34, 1, style.colors[0], style.colors[3]);
    drawCubistFish(s * 0.36, -1, style.colors[1], style.colors[4]);
    ctx.restore();
  }

  // 模板 14：托花之手（致敬毕加索《和平之花》）
  function drawTemplateHand(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.28;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.39);
    // 手腕与手掌几何块
    const palm = [[-s * 0.32, s * 0.95], [-s * 0.44, s * 0.25], [s * 0.38, s * 0.18], [s * 0.28, s * 0.95]];
    drawPoly(palm, style.colors[3], style.ink, style.lineWidth, 0.94);
    fillCubistPattern(palm, 'hatch', style.ink, rng);
    // 握花手指
    for (let i = 0; i < 4; i++) {
      const fx = -s * 0.36 + i * s * 0.22;
      drawPoly([[fx, s * 0.26], [fx + s * 0.15, s * 0.24], [fx + s * 0.17, -s * 0.08], [fx - s * 0.02, -s * 0.06]], style.colors[5], style.ink, 2.6, 0.95);
    }
    // 粗茎与盛放立体派大花
    ctx.beginPath(); ctx.moveTo(0, s * 0.72); ctx.lineTo(0, -s * 0.45);
    ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth * 1.3; ctx.stroke();
    for (let k = 0; k < 6; k++) {
      ctx.save(); ctx.translate(0, -s * 0.52); ctx.rotate((k / 6) * Math.PI * 2);
      drawPoly([[0, 0], [-s * 0.16, -s * 0.44], [s * 0.16, -s * 0.38]], k % 2 === 0 ? style.colors[0] : style.colors[1], style.ink, 2.6, 0.94);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, -s * 0.52, s * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = style.colors[4]; ctx.fill(); ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth; ctx.stroke();
    ctx.restore();
  }

  // 模板 15：几何舞者剪影
  function drawTemplateDancer(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.29;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.38);
    // 舞台聚光斜三角
    drawPoly([[0, -s * 1.15], [-s * 1.05, s * 0.98], [s * 1.05, s * 0.98]], style.colors[5], null, 0, 0.18);
    // 舞者头部与上扬双臂
    ctx.beginPath(); ctx.arc(0, -s * 0.72, s * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = style.colors[0]; ctx.fill(); ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.78, -s * 0.65); ctx.lineTo(0, -s * 0.38); ctx.lineTo(s * 0.82, -s * 0.78);
    ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth * 1.5; ctx.lineCap = 'round'; ctx.stroke();
    // 沙漏形立体舞裙
    const torso = [[-s * 0.24, -s * 0.42], [s * 0.24, -s * 0.42], [0, s * 0.04]];
    const skirtL = [[0, -s * 0.02], [-s * 0.76, s * 0.62], [0, s * 0.68]];
    const skirtR = [[0, -s * 0.02], [s * 0.78, s * 0.52], [0, s * 0.68]];
    drawPoly(torso, style.colors[2], style.ink, style.lineWidth, 0.95);
    drawPoly(skirtL, style.colors[1], style.ink, style.lineWidth, 0.95);
    drawPoly(skirtR, style.colors[3], style.ink, style.lineWidth, 0.95);
    fillCubistPattern(skirtR, 'dots', style.ink, rng);
    // 舞步双腿
    ctx.beginPath();
    ctx.moveTo(-s * 0.14, s * 0.65); ctx.lineTo(-s * 0.26, s * 1.02);
    ctx.moveTo(s * 0.14, s * 0.65); ctx.lineTo(s * 0.46, s * 0.98);
    ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth * 1.3; ctx.stroke();
    ctx.restore();
  }

  // 模板 16：智慧猫头鹰（致敬毕加索陶瓷猫头鹰）
  function drawTemplateOwl(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.28;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.38);
    // 栖木枝条
    ctx.beginPath(); ctx.moveTo(-s * 1.05, s * 0.82); ctx.lineTo(s * 1.05, s * 0.74);
    ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth * 1.6; ctx.stroke();
    // 猫头鹰几何躯体与双翼
    const body = [[-s * 0.58, -s * 0.55], [0, -s * 0.78], [s * 0.58, -s * 0.55], [s * 0.66, s * 0.32], [0, s * 0.82], [-s * 0.66, s * 0.32]];
    drawPoly(body, style.colors[0], style.ink, style.lineWidth, 0.94);
    const belly = [[0, -s * 0.08], [s * 0.44, s * 0.35], [0, s * 0.8], [-s * 0.44, s * 0.35]];
    drawPoly(belly, style.colors[3], style.ink, style.lineWidth, 0.92);
    fillCubistPattern(belly, 'stripes', style.ink, rng);
    // 标志性大圆猫头鹰双眼与菱形喙
    [[-s * 0.24, -s * 0.32], [s * 0.24, -s * 0.32]].forEach(([ex, ey]) => {
      ctx.beginPath(); ctx.arc(ex, ey, s * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = style.colors[5]; ctx.fill(); ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex, ey, s * 0.09, 0, Math.PI * 2);
      ctx.fillStyle = style.ink; ctx.fill();
    });
    drawPoly([[0, -s * 0.26], [s * 0.1, -s * 0.08], [0, s * 0.06], [-s * 0.1, -s * 0.08]], style.colors[1], style.ink, 2.6, 0.96);
    ctx.restore();
  }

  // 模板 17：烛台与书卷（致敬毕加索《蜡烛静物》）
  function drawTemplateCandle(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.29;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.39);
    // 烛光暖晕几何放射菱形
    drawPoly([[0, -s * 1.15], [s * 0.62, -s * 0.52], [0, s * 0.05], [-s * 0.62, -s * 0.52]], style.colors[3], style.ink, 1.8, 0.45);
    // 展开的立体书卷
    const bookL = [[-s * 1.05, s * 0.42], [-s * 0.02, s * 0.54], [-s * 0.12, s * 0.92], [-s * 1.12, s * 0.78]];
    const bookR = [[s * 0.02, s * 0.54], [s * 1.05, s * 0.38], [s * 1.12, s * 0.76], [s * 0.12, s * 0.92]];
    drawPoly(bookL, style.colors[5], style.ink, style.lineWidth, 0.95);
    drawPoly(bookR, style.colors[2], style.ink, style.lineWidth, 0.95);
    fillCubistPattern(bookL, 'stripes', style.ink, rng);
    // 蜡烛柱与烛台
    drawPoly([[-s * 0.16, -s * 0.38], [s * 0.16, -s * 0.38], [s * 0.2, s * 0.54], [-s * 0.2, s * 0.54]], style.colors[0], style.ink, style.lineWidth, 0.95);
    // 立体几何火焰
    drawPoly([[0, -s * 0.96], [s * 0.22, -s * 0.56], [0, -s * 0.38], [-s * 0.22, -s * 0.56]], style.colors[1], style.ink, style.lineWidth, 0.96);
    drawPoly([[0, -s * 0.78], [s * 0.1, -s * 0.54], [0, -s * 0.42], [-s * 0.1, -s * 0.54]], style.colors[5], null, 0, 0.9);
    ctx.restore();
  }

  // 模板 18：日月同辉脸谱
  function drawTemplateSunMoon(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.29;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.38);
    // 放射三角太阳芒（右半）
    for (let i = -3; i <= 3; i++) {
      const a = (i / 6) * Math.PI;
      drawPoly([
        [Math.cos(a - 0.18) * s * 0.75, Math.sin(a - 0.18) * s * 0.75],
        [Math.cos(a) * s * 1.15, Math.sin(a) * s * 1.15],
        [Math.cos(a + 0.18) * s * 0.75, Math.sin(a + 0.18) * s * 0.75]
      ], style.colors[0], style.ink, 2.4, 0.92);
    }
    // 左半月面 + 右半日面
    ctx.beginPath(); ctx.arc(0, 0, s * 0.78, Math.PI * 0.5, Math.PI * 1.5); ctx.closePath();
    ctx.fillStyle = style.colors[2]; ctx.fill(); ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.78, -Math.PI * 0.5, Math.PI * 0.5); ctx.closePath();
    ctx.fillStyle = style.colors[3]; ctx.fill(); ctx.stroke();
    // 弯月侧脸轮廓线
    ctx.beginPath(); ctx.moveTo(0, -s * 0.78); ctx.quadraticCurveTo(s * 0.24, -s * 0.22, -s * 0.18, s * 0.08);
    ctx.quadraticCurveTo(s * 0.14, s * 0.36, 0, s * 0.78);
    ctx.strokeStyle = style.ink; ctx.lineWidth = style.lineWidth * 1.15; ctx.stroke();
    // 一闭一睁日月双眸
    ctx.beginPath(); ctx.arc(-s * 0.34, -s * 0.12, s * 0.12, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.36, -s * 0.14, s * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.36, -s * 0.14, s * 0.06, 0, Math.PI * 2);
    ctx.fillStyle = style.ink; ctx.fill();
    ctx.restore();
  }

  // 模板 19：彩窗蝶翼
  function drawTemplateButterfly(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.29;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.38);
    const drawWing = (flip) => {
      ctx.save(); ctx.scale(flip, 1);
      const upper = [[0, -s * 0.12], [s * 0.98, -s * 0.88], [s * 1.12, -s * 0.05], [s * 0.28, s * 0.12]];
      const lower = [[0, s * 0.08], [s * 0.86, s * 0.14], [s * 0.68, s * 0.86], [0, s * 0.45]];
      drawPoly(upper, flip === 1 ? style.colors[0] : style.colors[1], style.ink, style.lineWidth, 0.94);
      drawPoly(lower, flip === 1 ? style.colors[2] : style.colors[3], style.ink, style.lineWidth, 0.94);
      fillCubistPattern(lower, 'dots', style.ink, rng);
      ctx.beginPath(); ctx.arc(s * 0.62, -s * 0.28, s * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = style.colors[5]; ctx.fill(); ctx.strokeStyle = style.ink; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.restore();
    };
    drawWing(1);
    drawWing(-1);
    // 蝴蝶身躯与触角
    drawPoly([[-s * 0.08, -s * 0.52], [s * 0.08, -s * 0.52], [s * 0.06, s * 0.64], [-s * 0.06, s * 0.64]], style.ink, style.ink, 1);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.52); ctx.quadraticCurveTo(-s * 0.24, -s * 0.92, -s * 0.38, -s * 0.86);
    ctx.moveTo(0, -s * 0.52); ctx.quadraticCurveTo(s * 0.24, -s * 0.92, s * 0.38, -s * 0.86);
    ctx.strokeStyle = style.ink; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.restore();
  }

  // 模板 20：海岸灯塔与浪花
  function drawTemplateLighthouse(style, rng) {
    const s = Math.min(width, height * 0.85) * 0.29;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.39);
    // 左右探照光束
    drawPoly([[-s * 0.16, -s * 0.58], [-s * 1.38, -s * 0.95], [-s * 1.38, -s * 0.22]], style.colors[3], null, 0, 0.35);
    drawPoly([[s * 0.16, -s * 0.58], [s * 1.38, -s * 0.92], [s * 1.38, -s * 0.18]], style.colors[3], null, 0, 0.35);
    // 礁石与立体海浪
    drawPoly([[-s * 1.25, s * 0.88], [-s * 0.52, s * 0.42], [s * 0.48, s * 0.45], [s * 1.25, s * 0.88]], style.colors[2], style.ink, style.lineWidth, 0.92);
    // 灯塔分段条纹塔身
    drawPoly([[-s * 0.32, s * 0.52], [s * 0.32, s * 0.52], [s * 0.22, -s * 0.42], [-s * 0.22, -s * 0.42]], style.colors[5], style.ink, style.lineWidth, 0.96);
    drawPoly([[-s * 0.28, s * 0.18], [s * 0.28, s * 0.18], [s * 0.25, -s * 0.12], [-s * 0.25, -s * 0.12]], style.colors[1], style.ink, 2.4, 0.95);
    // 灯室与尖顶
    drawPoly([[-s * 0.24, -s * 0.42], [s * 0.24, -s * 0.42], [s * 0.24, -s * 0.72], [-s * 0.24, -s * 0.72]], style.colors[0], style.ink, style.lineWidth, 0.96);
    drawPoly([[-s * 0.3, -s * 0.72], [s * 0.3, -s * 0.72], [0, -s * 1.04]], style.colors[1], style.ink, style.lineWidth, 0.96);
    ctx.restore();
  }

  function drawSignature(style, tpl) {
    // 中窄屏上签名会落进顶部导航区域，影响阅读，直接让画面保持干净。
    if (width < 1200) return;
    ctx.save();
    ctx.fillStyle = artStyle === 'dream' ? 'rgba(255,255,255,0.65)' : style.ink;
    ctx.globalAlpha = artStyle === 'dream' ? 0.65 : 0.32;
    ctx.font = 'italic 600 13px Georgia, serif';
    ctx.textAlign = 'right';
    const st = STYLE_META[artStyle] || STYLE_META.dream;
    ctx.fillText(
      `${st.en} · ${tpl.name} · ${(currentEmotion.en || 'ART').toUpperCase()} #${String(seed % 1000).padStart(3, '0')}`,
      width - 28,
      82
    );
    ctx.restore();
  }

  // 施加经典银盐黑白暗房滤镜（去色 + 高对比 + 四角暗角 + 细腻胶片颗粒）
  function applySilverGelatinFilter(targetCtx, w, h, rng) {
    try {
      const imgData = targetCtx.getImageData(0, 0, targetCtx.canvas.width, targetCtx.canvas.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        let lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        // S 曲线微增银盐对比度
        lum = Math.max(0, Math.min(255, (lum - 128) * 1.22 + 128));
        d[i] = lum;
        d[i + 1] = lum;
        d[i + 2] = Math.min(255, lum * 0.99);
      }
      targetCtx.putImageData(imgData, 0, 0);
    } catch {
      // fallback
    }
    // 胶片四角暗角与微颗粒
    targetCtx.save();
    const vig = targetCtx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.48)');
    targetCtx.fillStyle = vig;
    targetCtx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      targetCtx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
      targetCtx.fillRect(rng() * w, rng() * h, 1.5, 1.5);
    }
    targetCtx.restore();
  }

  function blendDreamTheme(fromT, toT, t) {
    return {
      sky: fromT.sky.map((c, i) => lerpHex(c, toT.sky[i], t)),
      glow: lerpHex(fromT.glow, toT.glow, t),
      far: lerpHex(fromT.far, toT.far, t),
      mid: lerpHex(fromT.mid, toT.mid, t),
      near: lerpHex(fromT.near, toT.near, t),
      accent: lerpHex(fromT.accent, toT.accent, t),
      dark: t > 0.5 ? toT.dark : fromT.dark
    };
  }

  function drawMasterpiece(overrideStyle = null, overrideDreamTheme = null) {
    if (!ctx || width === 0 || height === 0) return;
    const dom = currentEmotion?.dominant || 'calm';
    const style = overrideStyle || PICASSO_STYLES[dom] || PICASSO_STYLES.calm;
    const rng = createRng(seed);

    ctx.clearRect(0, 0, width, height);

    let activeTpl;
    if ((artStyle === 'dream' || artStyle === 'silver') && typeof DreamscapeEngine !== 'undefined') {
      // 梦境插画 & 银盐黑白（基于 7 大原创风景世界）
      activeTpl = DreamscapeEngine.drawScene(ctx, width, height, dreamIndex, dom, rng, overrideDreamTheme);
      if (artStyle === 'silver') {
        applySilverGelatinFilter(ctx, width, height, rng);
      }
    } else {
      // 20 套毕加索立体主义静态画作
      activeTpl = TEMPLATES[templateIndex % TEMPLATES.length];
      drawCanvasTexture(style, rng);
      drawBackgroundPlanes(style, rng);
      switch (activeTpl.id) {
        case 'portrait':   drawTemplatePortrait(style, rng); break;
        case 'guitar':     drawTemplateGuitar(style, rng); break;
        case 'dove':       drawTemplateDove(style, rng); break;
        case 'twins':      drawTemplateTwins(style, rng); break;
        case 'vase':       drawTemplateVase(style, rng); break;
        case 'minotaur':   drawTemplateMinotaur(style, rng); break;
        case 'violin':     drawTemplateViolin(style, rng); break;
        case 'harlequin':  drawTemplateHarlequin(style, rng); break;
        case 'cat':        drawTemplateCat(style, rng); break;
        case 'sailboat':   drawTemplateSailboat(style, rng); break;
        case 'cityscape':  drawTemplateCityscape(style, rng); break;
        case 'clock':      drawTemplateClock(style, rng); break;
        case 'fish':       drawTemplateFish(style, rng); break;
        case 'hand':       drawTemplateHand(style, rng); break;
        case 'dancer':     drawTemplateDancer(style, rng); break;
        case 'owl':        drawTemplateOwl(style, rng); break;
        case 'candle':     drawTemplateCandle(style, rng); break;
        case 'sunmoon':    drawTemplateSunMoon(style, rng); break;
        case 'butterfly':  drawTemplateButterfly(style, rng); break;
        case 'lighthouse': drawTemplateLighthouse(style, rng); break;
        default:           drawTemplatePortrait(style, rng); break;
      }
    }

    drawSignature(style, activeTpl);
  }

  /**
   * 从当前情绪配色缓慢、平滑渐变至“开心”情绪配色（兼容梦境插画与立体主义）
   */
  function transitionToJoy(durationMs = 2800, onComplete) {
    cancelTransition();
    const fromDom = currentEmotion?.dominant || 'sad';
    const fromStyle = PICASSO_STYLES[fromDom] || PICASSO_STYLES.sad;
    const toStyle = PICASSO_STYLES.joy;
    const fromDream = typeof DreamscapeEngine !== 'undefined' ? DreamscapeEngine.getTheme(fromDom) : null;
    const toDream = typeof DreamscapeEngine !== 'undefined' ? DreamscapeEngine.getTheme('joy') : null;

    if (fromDom === 'joy') {
      drawMasterpiece();
      if (onComplete) onComplete();
      return;
    }

    const startTime = performance.now();
    const step = (now) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / durationMs);
      const eased = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      const blendedStyle = blendStyles(fromStyle, toStyle, eased);
      const blendedDream = fromDream && toDream ? blendDreamTheme(fromDream, toDream, eased) : null;
      drawMasterpiece(blendedStyle, blendedDream);

      if (rawT < 1) {
        transitionRafId = requestAnimationFrame(step);
      } else {
        transitionRafId = null;
        currentEmotion = { ...currentEmotion, dominant: 'joy', label: '开心', en: 'Joy' };
        drawMasterpiece();
        if (onComplete) onComplete();
      }
    };

    transitionRafId = requestAnimationFrame(step);
  }

  function setArtStyle(newStyle) {
    cancelTransition();
    if (STYLE_META[newStyle]) {
      artStyle = newStyle;
      drawMasterpiece();
    }
    return STYLE_META[artStyle];
  }

  function getArtStyle() {
    return STYLE_META[artStyle] || STYLE_META.dream;
  }

  function setEmotion(result, { keepComposition = false } = {}) {
    cancelTransition();
    const changedDominant = currentEmotion?.dominant !== result?.dominant;
    currentEmotion = result;
    if (changedDominant && !keepComposition) {
      if (artStyle === 'cubism') {
        templateIndex = (templateIndex + 1) % TEMPLATES.length;
      } else if (typeof DreamscapeEngine !== 'undefined') {
        dreamIndex = (dreamIndex + 1) % DreamscapeEngine.SCENES.length;
      }
      seed = Math.floor(Math.random() * 90000) + 1000;
    }
    drawMasterpiece();
  }

  function regenerate() {
    cancelTransition();
    if (artStyle === 'cubism') {
      templateIndex = (templateIndex + 1) % TEMPLATES.length;
    } else if (typeof DreamscapeEngine !== 'undefined') {
      dreamIndex = (dreamIndex + 1) % DreamscapeEngine.SCENES.length;
    }
    seed = Math.floor(Math.random() * 90000) + 1000;
    drawMasterpiece();
    return getCurrentTemplate();
  }

  function getCurrentTemplate() {
    if ((artStyle === 'dream' || artStyle === 'silver') && typeof DreamscapeEngine !== 'undefined') {
      return DreamscapeEngine.SCENES[dreamIndex % DreamscapeEngine.SCENES.length];
    }
    return TEMPLATES[templateIndex % TEMPLATES.length];
  }

  function getState() {
    return {
      artStyle,
      templateIndex: templateIndex % TEMPLATES.length,
      dreamIndex: typeof DreamscapeEngine !== 'undefined' ? (dreamIndex % DreamscapeEngine.SCENES.length) : 0,
      seed
    };
  }

  function setState(state) {
    cancelTransition();
    if (state?.artStyle && STYLE_META[state.artStyle]) {
      artStyle = state.artStyle;
    }
    if (typeof state?.templateIndex === 'number' && !Number.isNaN(state.templateIndex)) {
      templateIndex = ((state.templateIndex % TEMPLATES.length) + TEMPLATES.length) % TEMPLATES.length;
    }
    if (typeof state?.dreamIndex === 'number' && !Number.isNaN(state.dreamIndex) && typeof DreamscapeEngine !== 'undefined') {
      dreamIndex = ((state.dreamIndex % DreamscapeEngine.SCENES.length) + DreamscapeEngine.SCENES.length) % DreamscapeEngine.SCENES.length;
    }
    if (typeof state?.seed === 'number' && !Number.isNaN(state.seed)) {
      seed = state.seed;
    }
    drawMasterpiece();
  }

  // 生成可分享的文艺「文字心情明信片」PNG（画作 + 文字 + 情绪印章 + 日期）
  function exportPostcard({ text = '', emotionLabel = '平静', author = '' } = {}) {
    const pw = 1080, ph = 1320;
    const off = document.createElement('canvas');
    off.width = pw;
    off.height = ph;
    const octx = off.getContext('2d');

    // 明信片温润卡纸底色
    octx.fillStyle = '#FCF9F2';
    octx.fillRect(0, 0, pw, ph);

    // 上部画作区域（留出画廊白边）
    const pad = 48;
    const artW = pw - pad * 2;
    const artH = 820;
    octx.save();
    octx.beginPath();
    octx.roundRect(pad, pad, artW, artH, 20);
    octx.clip();
    octx.drawImage(canvas, 0, 0, canvas.width, canvas.height, pad, pad, artW, artH);
    octx.restore();

    // 下部文字排版区
    const tpl = getCurrentTemplate();
    const st = getArtStyle();
    octx.fillStyle = '#2B2420';
    octx.font = '600 32px "PingFang SC", "Microsoft YaHei", sans-serif';
    const quote = `“${(text || '此刻的心境，化作一幅风景与一段旋律。').trim()}”`;
    // 自动换行绘制
    const maxW = pw - pad * 2;
    let line = '', y = pad + artH + 74;
    for (const ch of quote) {
      if (octx.measureText(line + ch).width > maxW) {
        octx.fillText(line, pad, y);
        line = ch;
        y += 48;
      } else {
        line += ch;
      }
    }
    if (line) octx.fillText(line, pad, y);

    // 底部落款与情绪印章
    octx.strokeStyle = 'rgba(43,36,32,0.14)';
    octx.lineWidth = 2;
    octx.beginPath();
    octx.moveTo(pad, ph - 128);
    octx.lineTo(pw - pad, ph - 128);
    octx.stroke();

    const dateStr = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
    octx.fillStyle = '#7A685B';
    octx.font = '500 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    octx.fillText(`情绪：${emotionLabel}  ·  ${st.cn} · ${tpl.cn}`, pad, ph - 74);

    octx.textAlign = 'right';
    octx.fillText(`${author ? author + ' · ' : ''}${dateStr}`, pw - pad, ph - 74);

    const link = document.createElement('a');
    link.download = `mood-postcard-${currentEmotion.dominant || 'art'}-${Date.now()}.png`;
    link.href = off.toDataURL('image/png');
    link.click();
  }

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  function exportPNG() {
    const tpl = getCurrentTemplate();
    const link = document.createElement('a');
    link.download = `${artStyle}-${tpl.id}-${currentEmotion.dominant || 'art'}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  return {
    init,
    setArtStyle,
    getArtStyle,
    setEmotion,
    transitionToJoy,
    regenerate,
    getCurrentTemplate,
    getState,
    setState,
    exportPNG,
    exportPostcard
  };
})();
