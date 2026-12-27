/**
 * 原创「梦境插画」7 大风景世界渲染引擎
 * 1. 落日山谷 (sunset_valley)
 * 2. 海边灯塔 (sea_lighthouse)
 * 3. 月夜湖泊 (moon_lake)
 * 4. 秋日红枫 (autumn_maple)
 * 5. 森林白鹿 (forest_deer)
 * 6. 雨中街道 (rain_street)
 * 7. 樱花列车 (sakura_train)
 *
 * 根据当前情绪的色板自动联动天空光影、山海层次与点缀细节，画面静谧唯美。
 */

const DreamscapeEngine = (() => {
  const SCENES = [
    { id: 'sunset_valley',    name: 'SUNSET VALLEY',    cn: '落日山谷' },
    { id: 'sea_lighthouse',   name: 'SEA LIGHTHOUSE',   cn: '海边灯塔' },
    { id: 'moon_lake',        name: 'MOONLIT LAKE',     cn: '月夜湖泊' },
    { id: 'autumn_maple',     name: 'AUTUMN MAPLE',     cn: '秋日红枫' },
    { id: 'forest_deer',      name: 'FOREST DEER',      cn: '森林白鹿' },
    { id: 'rain_street',      name: 'RAINY STREET',     cn: '雨中街道' },
    { id: 'sakura_train',     name: 'SAKURA TRAIN',     cn: '樱花列车' },
    { id: 'snow_cabin',       name: 'SNOWY CABIN',      cn: '雪夜木屋' },
    { id: 'desert_dune',      name: 'STARLIT DUNES',    cn: '星河沙丘' },
    { id: 'cloud_castle',     name: 'CLOUD ISLAND',     cn: '云海浮岛' },
    { id: 'bamboo_mist',      name: 'MISTY BAMBOO',     cn: '烟雨竹林' },
    { id: 'aurora_fjord',     name: 'AURORA FJORD',     cn: '极光峡湾' },
    { id: 'sunflower_field',  name: 'WINDMILL FIELD',   cn: '风车花海' },
    { id: 'ancient_bridge',   name: 'WATER TOWN',       cn: '江南水乡' },
    { id: 'whale_sky',        name: 'SKY WHALE',        cn: '云端鲸落' },
    { id: 'lavender_hill',    name: 'LAVENDER HILLS',   cn: '薰衣草坡' },
    { id: 'hot_air_balloons', name: 'DAWN BALLOONS',    cn: '晨曦热气球' },
    { id: 'lotus_pond',       name: 'LOTUS POND',       cn: '夏夜荷塘' },
    { id: 'cliff_torii',      name: 'CLIFF ARCH',       cn: '海崖孤门' },
    { id: 'bookshop_window',  name: 'WARM WINDOW',      cn: '暖灯书窗' }
  ];

  // 12 种情绪对应的梦境光影色板（天空顶/中/底、主光色、远山/中景/前景、点缀光）
  const MOOD_THEMES = {
    joy:       { sky: ['#2B5876', '#E88D67', '#F9D976'], glow: '#FFF3B0', far: '#C46D5E', mid: '#8C4A56', near: '#3B2838', accent: '#FFD166', dark: false },
    calm:      { sky: ['#1F4E5F', '#56A3A6', '#D4EDE8'], glow: '#F4FBF8', far: '#4C8B94', mid: '#2D6673', near: '#173A47', accent: '#A8E6CF', dark: false },
    sad:       { sky: ['#0F1B33', '#233B63', '#52739C'], glow: '#CFE2F5', far: '#2C466E', mid: '#1C3050', near: '#0E192E', accent: '#8FB8E8', dark: true },
    tense:     { sky: ['#1A1019', '#4A192C', '#9E3333'], glow: '#FFB870', far: '#521E2C', mid: '#33121E', near: '#16090F', accent: '#FF6B4A', dark: true },
    confused:  { sky: ['#23253A', '#4A4E73', '#9694B5'], glow: '#E6E4F5', far: '#54577A', mid: '#383B57', near: '#1E2033', accent: '#C5C0E8', dark: true },
    angry:     { sky: ['#22090C', '#6B131C', '#D14526'], glow: '#FFD166', far: '#731B1B', mid: '#451014', near: '#1C070A', accent: '#FF8533', dark: true },
    fear:      { sky: ['#0B0F1A', '#1A2438', '#3B4D6B'], glow: '#B8C9E0', far: '#222F47', mid: '#151E30', near: '#090D17', accent: '#7E96B8', dark: true },
    surprised: { sky: ['#192A56', '#5F27CD', '#FF9F43'], glow: '#FFF2A6', far: '#4A368A', mid: '#2F2463', near: '#16133B', accent: '#FFD43B', dark: false },
    grateful:  { sky: ['#4A324B', '#C96F7C', '#F7C59F'], glow: '#FFF0D6', far: '#9C586B', mid: '#6B3B52', near: '#361E30', accent: '#FFE0B5', dark: false },
    jealous:   { sky: ['#0E1F1A', '#1E4D3E', '#589C7A'], glow: '#D2F5C4', far: '#235947', mid: '#163B2F', near: '#0A211A', accent: '#8CE99A', dark: true },
    shame:     { sky: ['#2B1824', '#6E324B', '#C97B8B'], glow: '#FADCE0', far: '#7A3D54', mid: '#4D2436', near: '#24111B', accent: '#F2A6B3', dark: true },
    disgust:   { sky: ['#1C1F14', '#464D2B', '#8E914C'], glow: '#E8E6B5', far: '#4C5230', mid: '#32361F', near: '#181A0F', accent: '#C7C96B', dark: true }
  };

  function getTheme(emotionKey) {
    return MOOD_THEMES[emotionKey] || MOOD_THEMES.calm;
  }

  function drawSky(ctx, w, h, theme) {
    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    grad.addColorStop(0, theme.sky[0]);
    grad.addColorStop(0.55, theme.sky[1]);
    grad.addColorStop(1, theme.sky[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  function drawStars(ctx, w, h, rng, count = 48) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const x = rng() * w;
      const y = rng() * h * 0.45;
      const r = 0.7 + rng() * 1.6;
      ctx.fillStyle = `rgba(255,255,255,${(0.28 + rng() * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawClouds(ctx, w, h, theme, rng) {
    ctx.save();
    ctx.fillStyle = theme.glow;
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < 4; i++) {
      const cx = w * (0.14 + i * 0.24) + (rng() - 0.5) * 40;
      const cy = h * (0.14 + (i % 2) * 0.09);
      const rx = 55 + rng() * 55;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, rx * 0.26, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + rx * 0.45, cy - 8, rx * 0.6, rx * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMountainLayer(ctx, w, h, baseY, amp, color, rng, seedShift = 0) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, baseY);
    const steps = 10;
    for (let i = 1; i <= steps; i++) {
      const x = (i / steps) * w;
      const ridge = Math.sin(i * 1.3 + seedShift) * amp + Math.cos(i * 2.1 + seedShift) * (amp * 0.45);
      const y = baseY - Math.abs(ridge) + (rng() - 0.5) * amp * 0.25;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  // 1. 落日山谷
  function drawSunsetValley(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawClouds(ctx, w, h, theme, rng);

    // 柔和落日与光晕
    const sx = w * 0.52, sy = h * 0.34, sr = Math.min(w, h) * 0.11;
    const g = ctx.createRadialGradient(sx, sy, sr * 0.2, sx, sy, sr * 3.2);
    g.addColorStop(0, theme.glow);
    g.addColorStop(0.35, `${theme.accent}66`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(sx, sy, sr * 3.2, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = theme.glow;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();

    // 三层山谷
    drawMountainLayer(ctx, w, h, h * 0.56, h * 0.12, theme.far, rng, 1.2);
    drawMountainLayer(ctx, w, h, h * 0.65, h * 0.1, theme.mid, rng, 2.7);
    drawMountainLayer(ctx, w, h, h * 0.74, h * 0.08, theme.near, rng, 4.1);

    // 蜿蜒反光山溪
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.59);
    ctx.bezierCurveTo(w * 0.42, h * 0.68, w * 0.62, h * 0.78, w * 0.46, h);
    ctx.lineTo(w * 0.56, h);
    ctx.bezierCurveTo(w * 0.68, h * 0.78, w * 0.48, h * 0.68, w * 0.53, h * 0.59);
    ctx.closePath();
    ctx.fillStyle = theme.glow;
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.restore();

    // 远空归鸟剪影
    ctx.save();
    ctx.strokeStyle = theme.near;
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const bx = w * (0.28 + i * 0.07) + (rng() - 0.5) * 20;
      const by = h * (0.24 + (i % 3) * 0.045);
      ctx.beginPath();
      ctx.moveTo(bx - 9, by + 3);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 9, by + 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. 海边灯塔
  function drawSeaLighthouse(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    if (theme.dark) drawStars(ctx, w, h, rng, 45);
    else drawClouds(ctx, w, h, theme, rng);

    const horizon = h * 0.56;
    // 大海渐变
    const sea = ctx.createLinearGradient(0, horizon, 0, h);
    sea.addColorStop(0, theme.far);
    sea.addColorStop(0.5, theme.mid);
    sea.addColorStop(1, theme.near);
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizon, w, h - horizon);

    // 粼粼波光
    ctx.save();
    ctx.strokeStyle = theme.glow;
    ctx.lineCap = 'round';
    for (let i = 0; i < 28; i++) {
      const wy = horizon + 12 + rng() * (h - horizon - 20);
      const wx = rng() * w;
      const wl = 24 + rng() * 68;
      ctx.globalAlpha = 0.14 + rng() * 0.25;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + wl, wy); ctx.stroke();
    }
    ctx.restore();

    // 右侧礁石与灯塔
    const lx = w * 0.68, ly = horizon + 10;
    ctx.fillStyle = theme.near;
    ctx.beginPath();
    ctx.moveTo(w * 0.48, h);
    ctx.quadraticCurveTo(w * 0.6, horizon - 10, w * 0.85, horizon + 18);
    ctx.lineTo(w, horizon + 10);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // 灯塔旋转光束
    ctx.save();
    const beamY = ly - 155;
    const beamG = ctx.createLinearGradient(lx, beamY, lx - w * 0.55, beamY - 40);
    beamG.addColorStop(0, `${theme.glow}BB`);
    beamG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(lx, beamY);
    ctx.lineTo(lx - w * 0.58, beamY - 95);
    ctx.lineTo(lx - w * 0.58, beamY + 45);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 塔身与红白条纹
    ctx.fillStyle = '#F8F4EC';
    ctx.beginPath();
    ctx.moveTo(lx - 26, ly + 8); ctx.lineTo(lx + 26, ly + 8);
    ctx.lineTo(lx + 15, ly - 140); ctx.lineTo(lx - 15, ly - 140);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#E05A4F';
    ctx.fillRect(lx - 22, ly - 48, 44, 24);
    ctx.fillRect(lx - 18, ly - 104, 36, 22);

    // 灯室与尖顶
    ctx.fillStyle = theme.glow;
    ctx.fillRect(lx - 16, ly - 166, 32, 26);
    ctx.fillStyle = '#E05A4F';
    ctx.beginPath();
    ctx.moveTo(lx - 22, ly - 166); ctx.lineTo(lx + 22, ly - 166); ctx.lineTo(lx, ly - 194);
    ctx.closePath(); ctx.fill();
  }

  // 3. 月夜湖泊
  function drawMoonLake(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawStars(ctx, w, h, rng, 70);

    const mx = w * 0.5, my = h * 0.28, mr = Math.min(w, h) * 0.085;
    const mg = ctx.createRadialGradient(mx, my, mr * 0.3, mx, my, mr * 3.5);
    mg.addColorStop(0, theme.glow);
    mg.addColorStop(0.4, `${theme.glow}44`);
    mg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(mx, my, mr * 3.5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = theme.glow;
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();

    const horizon = h * 0.55;
    drawMountainLayer(ctx, w, h, horizon + 6, h * 0.09, theme.far, rng, 0.8);

    // 静谧湖面
    const lake = ctx.createLinearGradient(0, horizon, 0, h);
    lake.addColorStop(0, theme.mid);
    lake.addColorStop(1, theme.near);
    ctx.fillStyle = lake;
    ctx.fillRect(0, horizon, w, h - horizon);

    // 月光倒影
    ctx.save();
    ctx.fillStyle = theme.glow;
    for (let i = 0; i < 18; i++) {
      const ry = horizon + 10 + i * 16;
      const rw = Math.max(12, mr * 1.6 - i * 4.5);
      ctx.globalAlpha = 0.35 - i * 0.015;
      ctx.fillRect(mx - rw * 0.5 + Math.sin(i) * 6, ry, rw, 4);
    }
    ctx.restore();

    // 湖面扁舟剪影
    const bx = w * 0.36, by = h * 0.65;
    ctx.fillStyle = theme.near;
    ctx.beginPath();
    ctx.moveTo(bx - 42, by); ctx.lineTo(bx + 42, by);
    ctx.quadraticCurveTo(bx + 26, by + 16, bx, by + 16);
    ctx.quadraticCurveTo(bx - 26, by + 16, bx - 42, by);
    ctx.fill();
    // 船头温暖小灯
    ctx.fillStyle = theme.accent;
    ctx.beginPath(); ctx.arc(bx + 30, by - 8, 4.5, 0, Math.PI * 2); ctx.fill();

    // 两侧静谧松林剪影
    ctx.fillStyle = theme.near;
    for (let side of [0, 1]) {
      for (let i = 0; i < 5; i++) {
        const tx = side === 0 ? 30 + i * 42 : w - 30 - i * 42;
        const th = 90 + (i % 3) * 32;
        ctx.beginPath();
        ctx.moveTo(tx, horizon + 20);
        ctx.lineTo(tx - 24, horizon + 20);
        ctx.lineTo(tx, horizon + 20 - th);
        ctx.lineTo(tx + 24, horizon + 20);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // 4. 秋日红枫
  function drawAutumnMaple(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawClouds(ctx, w, h, theme, rng);

    drawMountainLayer(ctx, w, h, h * 0.58, h * 0.1, theme.far, rng, 2.2);
    drawMountainLayer(ctx, w, h, h * 0.68, h * 0.07, theme.mid, rng, 3.6);

    // 溪流与诗意小石桥
    const riverY = h * 0.66;
    ctx.fillStyle = theme.near;
    ctx.fillRect(0, riverY, w, h - riverY);
    ctx.fillStyle = `${theme.glow}33`;
    ctx.beginPath();
    ctx.moveTo(w * 0.25, riverY); ctx.lineTo(w * 0.78, riverY);
    ctx.lineTo(w * 0.92, h); ctx.lineTo(w * 0.12, h); ctx.closePath(); ctx.fill();

    // 石拱桥
    ctx.save();
    ctx.strokeStyle = theme.near;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(w * 0.5, riverY + 42, w * 0.15, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();

    // 左右满树红枫团簇
    const mapleColors = ['#D64545', '#E86F3A', '#F2A33C', theme.accent];
    const clusters = [
      [w * 0.14, h * 0.34, 120], [w * 0.24, h * 0.42, 95],
      [w * 0.86, h * 0.32, 125], [w * 0.76, h * 0.42, 90]
    ];
    clusters.forEach(([cx, cy, r], idx) => {
      ctx.fillStyle = theme.near;
      ctx.fillRect(cx - 8, cy, 16, h * 0.38);
      for (let k = 0; k < 10; k++) {
        ctx.fillStyle = mapleColors[(idx + k) % mapleColors.length];
        ctx.globalAlpha = 0.86;
        ctx.beginPath();
        ctx.arc(cx + (rng() - 0.5) * r, cy + (rng() - 0.5) * r * 0.7, r * (0.28 + rng() * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;

    // 飘落红枫叶
    for (let i = 0; i < 36; i++) {
      const lx = rng() * w, ly = h * 0.15 + rng() * h * 0.65;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rng() * Math.PI);
      ctx.fillStyle = mapleColors[i % mapleColors.length];
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 5. 森林白鹿
  function drawForestDeer(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);

    // 丁达尔斜射晨光柱
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const gx = w * (0.2 + i * 0.18);
      const grad = ctx.createLinearGradient(gx, 0, gx + 140, h * 0.75);
      grad.addColorStop(0, `${theme.glow}45`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(gx, 0); ctx.lineTo(gx + 75, 0);
      ctx.lineTo(gx + 220, h * 0.8); ctx.lineTo(gx + 85, h * 0.8);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // 幽深林木剪影
    for (let i = 0; i < 14; i++) {
      const tx = (i / 13) * w + (rng() - 0.5) * 35;
      const tw = 12 + rng() * 20;
      ctx.fillStyle = i % 2 === 0 ? theme.far : theme.mid;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(tx - tw * 0.5, 0, tw, h * 0.72);
    }
    ctx.globalAlpha = 1;

    // 柔缓林间草地
    drawMountainLayer(ctx, w, h, h * 0.68, h * 0.05, theme.near, rng, 1.4);

    // 发光白鹿剪影（居中偏上）
    const dx = w * 0.5, dy = h * 0.58;
    const dg = ctx.createRadialGradient(dx, dy - 20, 10, dx, dy - 20, 130);
    dg.addColorStop(0, `${theme.glow}66`);
    dg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.arc(dx, dy - 20, 130, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.translate(dx, dy);
    ctx.fillStyle = '#FFFDF8';
    // 躯干与优雅脖颈
    ctx.beginPath(); ctx.ellipse(0, 0, 38, 17, -0.05, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-26, 8, 6, 46); ctx.fillRect(-12, 10, 5.5, 44);
    ctx.fillRect(16, 8, 6, 46); ctx.fillRect(26, 10, 5.5, 44);
    ctx.beginPath();
    ctx.moveTo(22, -6); ctx.lineTo(36, -48); ctx.lineTo(48, -44); ctx.lineTo(34, 4);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(48, -48, 15, 9, -0.1, 0, Math.PI * 2); ctx.fill();
    // 鹿角
    ctx.strokeStyle = '#FFFDF8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(42, -55); ctx.lineTo(30, -88); ctx.moveTo(36, -72); ctx.lineTo(22, -78);
    ctx.moveTo(46, -55); ctx.lineTo(54, -90); ctx.moveTo(50, -74); ctx.lineTo(64, -82);
    ctx.stroke();
    ctx.restore();

    // 萤火微光
    ctx.save();
    for (let i = 0; i < 32; i++) {
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = 0.35 + rng() * 0.6;
      ctx.beginPath();
      ctx.arc(rng() * w, h * 0.2 + rng() * h * 0.55, 1.6 + rng() * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 6. 雨中街道
  function drawRainStreet(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    const horizon = h * 0.56;

    // 远景城市建筑轮廓与暖灯窗格
    ctx.fillStyle = theme.far;
    for (let i = 0; i < 12; i++) {
      const bx = (i / 12) * w;
      const bw = w / 11 + 8;
      const bh = 80 + rng() * 145;
      ctx.fillRect(bx, horizon - bh, bw, bh);
      // 零星暖光窗户
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = 0.55;
      for (let r = 0; r < 4; r++) {
        if (rng() > 0.45) ctx.fillRect(bx + 12 + (r % 2) * 26, horizon - bh + 18 + Math.floor(r / 2) * 26, 12, 14);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = theme.far;
    }

    // 湿润街道与暖灯倒影
    const road = ctx.createLinearGradient(0, horizon, 0, h);
    road.addColorStop(0, theme.mid);
    road.addColorStop(1, theme.near);
    ctx.fillStyle = road;
    ctx.fillRect(0, horizon, w, h - horizon);

    // 路灯与光晕倒影
    [w * 0.24, w * 0.76].forEach((lx) => {
      ctx.strokeStyle = theme.near; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(lx, horizon + 12); ctx.lineTo(lx, horizon - 135); ctx.stroke();
      const lg = ctx.createRadialGradient(lx, horizon - 138, 4, lx, horizon - 138, 68);
      lg.addColorStop(0, theme.glow); lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(lx, horizon - 138, 68, 0, Math.PI * 2); ctx.fill();
      // 路面光影反射条
      ctx.fillStyle = `${theme.accent}44`;
      ctx.fillRect(lx - 14, horizon + 14, 28, h * 0.35);
    });

    // 撑伞漫步剪影
    const px = w * 0.5, py = horizon + 24;
    ctx.fillStyle = theme.near;
    ctx.beginPath(); ctx.arc(px, py - 42, 34, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillRect(px - 8, py - 34, 16, 48);

    // 柔和静态细雨丝
    ctx.save();
    ctx.strokeStyle = `${theme.glow}45`;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 95; i++) {
      const rx = rng() * w, ry = rng() * h * 0.85;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 18 + rng() * 14); ctx.stroke();
    }
    ctx.restore();
  }

  // 7. 樱花列车
  function drawSakuraTrain(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawClouds(ctx, w, h, theme, rng);

    const seaY = h * 0.54;
    drawMountainLayer(ctx, w, h, seaY, h * 0.08, theme.far, rng, 1.9);

    // 沿海浅蓝水面
    ctx.fillStyle = theme.mid;
    ctx.fillRect(0, seaY, w, h - seaY);

    // 铁道高架堤岸
    const trackY = h * 0.62;
    ctx.fillStyle = theme.near;
    ctx.fillRect(0, trackY, w, h - trackY);

    // 复古海边列车车厢剪影与暖光车窗
    const trainY = trackY - 46;
    ctx.fillStyle = '#2B2D42';
    ctx.fillRect(w * 0.14, trainY, w * 0.72, 46);
    ctx.fillStyle = '#F7B2C4';
    ctx.fillRect(w * 0.14, trainY + 26, w * 0.72, 6);
    ctx.fillStyle = theme.glow;
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(w * 0.17 + i * (w * 0.056), trainY + 8, w * 0.038, 15);
    }

    // 两侧繁盛樱花树枝与粉樱团簇
    const sakuraPalette = ['#FFB7C5', '#FFC8DD', '#FF8FAB', '#FFF0F5'];
    [[w * 0.1, h * 0.25, 130], [w * 0.22, h * 0.18, 110], [w * 0.9, h * 0.24, 135], [w * 0.78, h * 0.18, 110]].forEach(([cx, cy, r], idx) => {
      for (let k = 0; k < 12; k++) {
        ctx.fillStyle = sakuraPalette[(idx + k) % sakuraPalette.length];
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.arc(cx + (rng() - 0.5) * r, cy + (rng() - 0.5) * r * 0.75, r * (0.24 + rng() * 0.24), 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;

    // 漫天飘舞樱花瓣
    for (let i = 0; i < 42; i++) {
      const px = rng() * w, py = rng() * h * 0.78;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rng() * Math.PI);
      ctx.fillStyle = sakuraPalette[i % sakuraPalette.length];
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 8. 雪夜木屋
  function drawSnowCabin(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawStars(ctx, w, h, rng, 55);
    drawMountainLayer(ctx, w, h, h * 0.56, h * 0.1, theme.far, rng, 1.5);
    // 柔和雪坡
    ctx.fillStyle = '#E8EEF5';
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.65);
    ctx.quadraticCurveTo(w * 0.45, h * 0.58, w, h * 0.68);
    ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
    // 居中暖灯小木屋
    const cx = w * 0.5, cy = h * 0.61;
    ctx.fillStyle = theme.near;
    ctx.fillRect(cx - 58, cy - 42, 116, 62);
    ctx.beginPath(); ctx.moveTo(cx - 74, cy - 38); ctx.lineTo(cx, cy - 88); ctx.lineTo(cx + 74, cy - 38); ctx.closePath(); ctx.fill();
    // 屋顶积雪与烟囱炊烟
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 72, cy - 39); ctx.lineTo(cx, cy - 88); ctx.lineTo(cx + 72, cy - 39); ctx.stroke();
    ctx.fillStyle = theme.accent;
    ctx.fillRect(cx - 34, cy - 24, 24, 22);
    ctx.fillRect(cx + 10, cy - 24, 24, 22);
    // 漫天飞雪
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    for (let i = 0; i < 75; i++) {
      ctx.beginPath(); ctx.arc(rng() * w, rng() * h * 0.85, 1.2 + rng() * 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 9. 星河沙丘
  function drawDesertDune(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawStars(ctx, w, h, rng, 95);
    // 苍穹斜跨银河微光带
    ctx.save();
    ctx.translate(w * 0.5, h * 0.28); ctx.rotate(-0.35);
    const mw = ctx.createRadialGradient(0, 0, 15, 0, 0, w * 0.45);
    mw.addColorStop(0, `${theme.glow}44`); mw.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = mw; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.45, h * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // 弯月
    const mx = w * 0.72, my = h * 0.22;
    ctx.fillStyle = theme.glow; ctx.beginPath(); ctx.arc(mx, my, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = theme.sky[0]; ctx.beginPath(); ctx.arc(mx - 10, my - 6, 25, 0, Math.PI * 2); ctx.fill();
    // 三层流线沙丘
    drawMountainLayer(ctx, w, h, h * 0.58, h * 0.08, theme.far, rng, 0.5);
    drawMountainLayer(ctx, w, h, h * 0.67, h * 0.07, theme.mid, rng, 2.3);
    drawMountainLayer(ctx, w, h, h * 0.76, h * 0.06, theme.near, rng, 4.4);
  }

  // 10. 云海浮岛
  function drawCloudCastle(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawClouds(ctx, w, h, theme, rng);
    // 居中悬浮倒锥浮岛
    const ix = w * 0.5, iy = h * 0.44;
    ctx.fillStyle = theme.mid;
    ctx.beginPath(); ctx.moveTo(ix - 135, iy); ctx.lineTo(ix + 135, iy);
    ctx.lineTo(ix + 50, iy + 115); ctx.lineTo(ix - 15, iy + 140); ctx.lineTo(ix - 70, iy + 95); ctx.closePath(); ctx.fill();
    // 浮岛古堡尖塔剪影
    ctx.fillStyle = theme.near;
    ctx.fillRect(ix - 45, iy - 55, 90, 56);
    ctx.fillRect(ix - 16, iy - 95, 32, 95);
    ctx.beginPath(); ctx.moveTo(ix - 22, iy - 95); ctx.lineTo(ix, iy - 132); ctx.lineTo(ix + 22, iy - 95); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(ix - 52, iy - 55); ctx.lineTo(ix - 36, iy - 85); ctx.lineTo(ix - 20, iy - 55); ctx.closePath(); ctx.fill();
    // 垂落云瀑
    ctx.fillStyle = `${theme.glow}55`;
    ctx.fillRect(ix + 65, iy, 12, h * 0.42);
    // 底部漫天蓬松云海
    ctx.fillStyle = theme.glow; ctx.globalAlpha = 0.72;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath(); ctx.arc((i / 13) * w, h * 0.76 + Math.sin(i) * 22, 65 + (i % 3) * 22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 11. 烟雨竹林
  function drawBambooMist(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    // 层叠青竹杆与竹节
    for (let i = 0; i < 20; i++) {
      const bx = (i / 19) * w + (rng() - 0.5) * 30;
      const bw = 6 + rng() * 11;
      ctx.fillStyle = i % 3 === 0 ? theme.near : i % 2 === 0 ? theme.mid : theme.far;
      ctx.globalAlpha = 0.55 + (i % 3) * 0.16;
      ctx.fillRect(bx, 0, bw, h);
      // 竹叶剪影
      for (let k = 0; k < 4; k++) {
        const ly = h * (0.1 + rng() * 0.5);
        ctx.save(); ctx.translate(bx, ly); ctx.rotate((rng() - 0.5) * 1.4);
        ctx.beginPath(); ctx.ellipse(18, 0, 22, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    // 林间乳白薄雾层
    const mist = ctx.createLinearGradient(0, h * 0.42, 0, h * 0.85);
    mist.addColorStop(0, 'rgba(255,255,255,0)');
    mist.addColorStop(0.55, `${theme.glow}77`);
    mist.addColorStop(1, theme.near);
    ctx.fillStyle = mist;
    ctx.fillRect(0, h * 0.42, w, h * 0.58);
  }

  // 12. 极光峡湾
  function drawAuroraFjord(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawStars(ctx, w, h, rng, 80);
    // 丝带状舞动极光
    const auroraCols = ['#52F2B8', '#4EA8DE', theme.accent];
    auroraCols.forEach((col, idx) => {
      ctx.save();
      const grad = ctx.createLinearGradient(0, h * 0.08, 0, h * 0.48);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.5, col);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.36;
      ctx.beginPath();
      ctx.moveTo(0, h * (0.28 + idx * 0.04));
      ctx.bezierCurveTo(w * 0.28, h * 0.08, w * 0.62, h * 0.42, w, h * (0.16 + idx * 0.05));
      ctx.lineTo(w, h * (0.34 + idx * 0.05));
      ctx.bezierCurveTo(w * 0.62, h * 0.55, w * 0.28, h * 0.24, 0, h * (0.44 + idx * 0.04));
      ctx.closePath(); ctx.fill(); ctx.restore();
    });
    const horizon = h * 0.58;
    drawMountainLayer(ctx, w, h, horizon, h * 0.16, theme.mid, rng, 2.1);
    drawMountainLayer(ctx, w, h, horizon + 12, h * 0.12, theme.near, rng, 3.8);
    ctx.fillStyle = `${theme.near}EE`;
    ctx.fillRect(0, horizon + 10, w, h - horizon);
    ctx.fillStyle = '#52F2B844';
    ctx.fillRect(w * 0.22, horizon + 26, w * 0.56, 12);
  }

  // 13. 风车花海
  function drawSunflowerField(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawClouds(ctx, w, h, theme, rng);
    drawMountainLayer(ctx, w, h, h * 0.58, h * 0.07, theme.far, rng, 1.1);
    // 远坡复古风车
    const wx = w * 0.66, wy = h * 0.46;
    ctx.fillStyle = theme.near;
    ctx.beginPath(); ctx.moveTo(wx - 22, wy + 78); ctx.lineTo(wx + 22, wy + 78); ctx.lineTo(wx + 12, wy); ctx.lineTo(wx - 12, wy); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(wx, wy + 6); ctx.strokeStyle = theme.glow; ctx.lineWidth = 5;
    for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -56); ctx.stroke(); }
    ctx.restore();
    // 前景金色花田
    ctx.fillStyle = theme.mid; ctx.fillRect(0, h * 0.58, w, h * 0.42);
    for (let i = 0; i < 65; i++) {
      const fx = rng() * w, fy = h * 0.6 + rng() * h * 0.35;
      ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.arc(fx, fy, 4 + rng() * 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5C3A21'; ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 14. 江南水乡
  function drawAncientBridge(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawClouds(ctx, w, h, theme, rng);
    const waterY = h * 0.58;
    // 左右白墙黛瓦马头墙
    ctx.fillStyle = '#EFECE6';
    ctx.fillRect(0, waterY - 110, w * 0.26, 110);
    ctx.fillRect(w * 0.74, waterY - 125, w * 0.26, 125);
    ctx.fillStyle = theme.near;
    ctx.fillRect(0, waterY - 122, w * 0.27, 16);
    ctx.fillRect(w * 0.73, waterY - 137, w * 0.27, 16);
    // 碧波水面
    ctx.fillStyle = theme.mid; ctx.fillRect(0, waterY, w, h - waterY);
    // 居中圆拱石桥与倒影
    ctx.strokeStyle = theme.near; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.arc(w * 0.5, waterY + 12, w * 0.16, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = `${theme.near}44`; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(w * 0.5, waterY + 12, w * 0.16, 0, Math.PI); ctx.stroke();
    // 岸边红灯笼微光
    [w * 0.24, w * 0.76].forEach((lx) => {
      ctx.fillStyle = '#FF6B6B'; ctx.beginPath(); ctx.arc(lx, waterY - 46, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FF6B6B44'; ctx.fillRect(lx - 4, waterY + 6, 8, 46);
    });
  }

  // 15. 云端鲸落
  function drawWhaleSky(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawStars(ctx, w, h, rng, 85);
    // 星云弧光
    const cx = w * 0.5, cy = h * 0.38;
    const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.35);
    g.addColorStop(0, `${theme.accent}55`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, w * 0.35, 0, Math.PI * 2); ctx.fill();
    // 巨鲸剪影
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.14);
    ctx.fillStyle = theme.near;
    ctx.beginPath();
    ctx.moveTo(-165, 10);
    ctx.quadraticCurveTo(-50, -82, 125, -18);
    ctx.quadraticCurveTo(165, -4, 150, 26);
    ctx.quadraticCurveTo(20, 45, -110, 18);
    ctx.lineTo(-175, 42); ctx.lineTo(-155, 8); ctx.lineTo(-185, -24);
    ctx.closePath(); ctx.fill();
    // 发光星尘轨迹
    ctx.fillStyle = theme.glow;
    for (let i = 0; i < 24; i++) {
      ctx.globalAlpha = 0.35 + rng() * 0.6;
      ctx.beginPath(); ctx.arc(-180 - rng() * 140, (rng() - 0.5) * 65, 1.8 + rng() * 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // 底部云海
    drawMountainLayer(ctx, w, h, h * 0.72, h * 0.06, `${theme.glow}44`, rng, 1.8);
  }

  // 16. 薰衣草坡
  function drawLavenderHill(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawClouds(ctx, w, h, theme, rng);
    drawMountainLayer(ctx, w, h, h * 0.54, h * 0.08, theme.far, rng, 0.9);
    // 紫霞起伏花坡
    drawMountainLayer(ctx, w, h, h * 0.64, h * 0.06, '#6B4E8A', rng, 2.2);
    drawMountainLayer(ctx, w, h, h * 0.74, h * 0.05, '#4A3168', rng, 3.7);
    // 坡顶孤树剪影
    const tx = w * 0.35, ty = h * 0.54;
    ctx.fillStyle = theme.near;
    ctx.fillRect(tx - 5, ty - 18, 10, 42);
    ctx.beginPath(); ctx.arc(tx, ty - 34, 34, 0, Math.PI * 2); ctx.fill();
    // 紫色花穗条纹
    ctx.strokeStyle = 'rgba(218, 185, 255, 0.35)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath(); ctx.moveTo(w * 0.52, h * 0.58); ctx.lineTo((i / 11) * w, h); ctx.stroke();
    }
  }

  // 17. 晨曦热气球
  function drawHotAirBalloons(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawClouds(ctx, w, h, theme, rng);
    drawMountainLayer(ctx, w, h, h * 0.62, h * 0.11, theme.far, rng, 2.4);
    drawMountainLayer(ctx, w, h, h * 0.72, h * 0.09, theme.near, rng, 4.1);
    const cols = ['#FF6B6B', '#FFD166', '#4EA8DE', '#52B788', '#F78C6B', '#C77DFF'];
    for (let i = 0; i < 9; i++) {
      const bx = w * (0.14 + (i % 5) * 0.18) + (rng() - 0.5) * 45;
      const by = h * (0.18 + Math.floor(i / 5) * 0.18) + (rng() - 0.5) * 30;
      const br = 18 + (i % 3) * 10;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath(); ctx.ellipse(bx, by, br, br * 1.18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = theme.near;
      ctx.fillRect(bx - br * 0.25, by + br * 1.32, br * 0.5, br * 0.35);
    }
  }

  // 18. 夏夜荷塘
  function drawLotusPond(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawStars(ctx, w, h, rng, 55);
    const pondY = h * 0.48;
    const g = ctx.createLinearGradient(0, pondY, 0, h);
    g.addColorStop(0, theme.mid); g.addColorStop(1, theme.near);
    ctx.fillStyle = g; ctx.fillRect(0, pondY, w, h - pondY);
    // 荷叶与粉白荷花
    for (let i = 0; i < 14; i++) {
      const lx = w * (0.08 + rng() * 0.84), ly = pondY + 30 + rng() * (h - pondY - 50);
      const lr = 24 + rng() * 28;
      ctx.fillStyle = '#2D6A4F';
      ctx.beginPath(); ctx.ellipse(lx, ly, lr, lr * 0.36, 0, 0.2, Math.PI * 1.9); ctx.lineTo(lx, ly); ctx.closePath(); ctx.fill();
      if (i % 3 === 0) {
        ctx.fillStyle = '#FFB5C2';
        ctx.beginPath(); ctx.arc(lx, ly - 10, 11, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#FFF0F5';
        ctx.beginPath(); ctx.arc(lx, ly - 12, 7, Math.PI, 0); ctx.fill();
      }
    }
    // 萤火虫微光
    ctx.fillStyle = '#FFF3B0';
    for (let i = 0; i < 30; i++) {
      ctx.globalAlpha = 0.4 + rng() * 0.6;
      ctx.beginPath(); ctx.arc(rng() * w, h * 0.25 + rng() * h * 0.55, 2 + rng() * 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 19. 海崖孤门
  function drawCliffTorii(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    const horizon = h * 0.56;
    // 大海与晚霞倒影
    ctx.fillStyle = theme.mid; ctx.fillRect(0, horizon, w, h - horizon);
    const sunG = ctx.createRadialGradient(w * 0.5, horizon - 30, 12, w * 0.5, horizon - 30, 180);
    sunG.addColorStop(0, theme.glow); sunG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(w * 0.5, horizon - 30, 180, 0, Math.PI * 2); ctx.fill();
    // 居中海中礁石与朱红孤门
    ctx.fillStyle = theme.near;
    ctx.beginPath(); ctx.moveTo(w * 0.34, h); ctx.quadraticCurveTo(w * 0.5, horizon - 8, w * 0.66, h); ctx.closePath(); ctx.fill();
    const gx = w * 0.5, gy = horizon + 6;
    ctx.fillStyle = '#C93838';
    ctx.fillRect(gx - 52, gy - 112, 12, 118);
    ctx.fillRect(gx + 40, gy - 112, 12, 118);
    ctx.fillRect(gx - 74, gy - 124, 148, 14);
    ctx.fillRect(gx - 62, gy - 94, 124, 10);
  }

  // 20. 暖灯书窗
  function drawBookshopWindow(ctx, w, h, theme, rng) {
    drawSky(ctx, w, h, theme);
    drawStars(ctx, w, h, rng, 65);
    // 室内暗框与大拱形窗洞（保留中间天空与星月）
    ctx.save();
    ctx.fillStyle = theme.near;
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    const wx = w * 0.5, wy = h * 0.42, wr = Math.min(w, h) * 0.28;
    ctx.moveTo(wx - wr, h * 0.72);
    ctx.lineTo(wx - wr, wy);
    ctx.arc(wx, wy, wr, Math.PI, 0, false);
    ctx.lineTo(wx + wr, h * 0.72);
    ctx.closePath();
    ctx.fill('evenodd');
    ctx.restore();
    // 窗棂与暖黄台灯
    ctx.strokeStyle = theme.mid; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.42 - wr); ctx.lineTo(w * 0.5, h * 0.72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.5 - wr, h * 0.48); ctx.lineTo(w * 0.5 + wr, h * 0.48); ctx.stroke();
    // 窗台暖灯与剪影小猫
    const lx = w * 0.5 - wr * 0.65, ly = h * 0.68;
    const lg = ctx.createRadialGradient(lx, ly - 24, 5, lx, ly - 24, 95);
    lg.addColorStop(0, `${theme.glow}CC`); lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly - 24, 95, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFD166';
    ctx.beginPath(); ctx.moveTo(lx - 18, ly - 16); ctx.lineTo(lx + 18, ly - 16); ctx.lineTo(lx + 11, ly - 38); ctx.lineTo(lx - 11, ly - 38); ctx.closePath(); ctx.fill();
    // 窗台眺望小猫剪影
    const kx = w * 0.5 + wr * 0.52, ky = h * 0.7;
    ctx.fillStyle = '#0A0C12';
    ctx.beginPath(); ctx.ellipse(kx, ky - 14, 18, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(kx, ky - 42, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(kx - 11, ky - 48); ctx.lineTo(kx - 13, ky - 62); ctx.lineTo(kx - 2, ky - 52); ctx.fill();
    ctx.beginPath(); ctx.moveTo(kx + 11, ky - 48); ctx.lineTo(kx + 13, ky - 62); ctx.lineTo(kx + 2, ky - 52); ctx.fill();
  }

  function drawScene(ctx, w, h, sceneIndex, emotionKey, rng, overrideTheme = null) {
    const scene = SCENES[((sceneIndex % SCENES.length) + SCENES.length) % SCENES.length];
    const theme = overrideTheme || getTheme(emotionKey);

    switch (scene.id) {
      case 'sunset_valley':    drawSunsetValley(ctx, w, h, theme, rng); break;
      case 'sea_lighthouse':   drawSeaLighthouse(ctx, w, h, theme, rng); break;
      case 'moon_lake':        drawMoonLake(ctx, w, h, theme, rng); break;
      case 'autumn_maple':     drawAutumnMaple(ctx, w, h, theme, rng); break;
      case 'forest_deer':      drawForestDeer(ctx, w, h, theme, rng); break;
      case 'rain_street':      drawRainStreet(ctx, w, h, theme, rng); break;
      case 'sakura_train':     drawSakuraTrain(ctx, w, h, theme, rng); break;
      case 'snow_cabin':       drawSnowCabin(ctx, w, h, theme, rng); break;
      case 'desert_dune':      drawDesertDune(ctx, w, h, theme, rng); break;
      case 'cloud_castle':     drawCloudCastle(ctx, w, h, theme, rng); break;
      case 'bamboo_mist':      drawBambooMist(ctx, w, h, theme, rng); break;
      case 'aurora_fjord':     drawAuroraFjord(ctx, w, h, theme, rng); break;
      case 'sunflower_field':  drawSunflowerField(ctx, w, h, theme, rng); break;
      case 'ancient_bridge':   drawAncientBridge(ctx, w, h, theme, rng); break;
      case 'whale_sky':        drawWhaleSky(ctx, w, h, theme, rng); break;
      case 'lavender_hill':    drawLavenderHill(ctx, w, h, theme, rng); break;
      case 'hot_air_balloons': drawHotAirBalloons(ctx, w, h, theme, rng); break;
      case 'lotus_pond':       drawLotusPond(ctx, w, h, theme, rng); break;
      case 'cliff_torii':      drawCliffTorii(ctx, w, h, theme, rng); break;
      case 'bookshop_window':  drawBookshopWindow(ctx, w, h, theme, rng); break;
      default:                 drawSunsetValley(ctx, w, h, theme, rng); break;
    }
    return scene;
  }

  return {
    SCENES,
    MOOD_THEMES,
    getTheme,
    drawScene
  };
})();
