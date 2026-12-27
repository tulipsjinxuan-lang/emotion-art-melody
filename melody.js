/**
 * 真实情绪音乐库播放引擎（高稳定性直出修复版）
 * - 原生 HTML5 Audio 直接输出音频，不经过 MediaElementAudioSourceNode 劫持，彻底杜绝 AudioContext 挂起或 CORS 导致的静音问题
 * - 在用户点击/回车同步调用栈直接触发 audio.play()，避免浏览器自动播放拦截
 * - 支持 12 种情绪 × 4 首曲目 = 48 首真实音乐，支持换一首、选曲、自动连播与柔和动态声波动画
 */

const MelodyEngine = (() => {
  const TRACK_LIBRARY = {
    joy: [
      { title: '开心 · 第 1 首', src: 'audio/joy/01.mp3' },
      { title: '开心 · 第 2 首', src: 'audio/joy/02.mp3' },
      { title: '开心 · 第 3 首', src: 'audio/joy/03.mp3' },
      { title: '开心 · 第 4 首', src: 'audio/joy/04.mp3' }
    ],
    calm: [
      { title: '平静 · 第 1 首', src: 'audio/calm/01.mp3' },
      { title: '平静 · 第 2 首', src: 'audio/calm/02.mp3' },
      { title: '平静 · 第 3 首', src: 'audio/calm/03.wav' },
      { title: '平静 · 第 4 首', src: 'audio/calm/04.mp3' }
    ],
    sad: [
      { title: '忧伤 · 第 1 首', src: 'audio/sad/01.wav' },
      { title: '忧伤 · 第 2 首', src: 'audio/sad/02.m4a' },
      { title: '忧伤 · 第 3 首', src: 'audio/sad/03.mp3' },
      { title: '忧伤 · 第 4 首', src: 'audio/sad/04.mp3' }
    ],
    tense: [
      { title: '紧张 · 第 1 首', src: 'audio/tense/01.mp3' },
      { title: '紧张 · 第 2 首', src: 'audio/tense/02.mp3' },
      { title: '紧张 · 第 3 首', src: 'audio/tense/03.m4a' },
      { title: '紧张 · 第 4 首', src: 'audio/tense/04.mp3' }
    ],
    confused: [
      { title: '迷茫 · 第 1 首', src: 'audio/confused/01.mp3' },
      { title: '迷茫 · 第 2 首', src: 'audio/confused/02.mp3' },
      { title: '迷茫 · 第 3 首', src: 'audio/confused/03.m4a' },
      { title: '迷茫 · 第 4 首', src: 'audio/confused/04.mp3' }
    ],
    angry: [
      { title: '愤怒 · 第 1 首', src: 'audio/angry/01.mp3' },
      { title: '愤怒 · 第 2 首', src: 'audio/angry/02.mp3' },
      { title: '愤怒 · 第 3 首', src: 'audio/angry/03.mp3' },
      { title: '愤怒 · 第 4 首', src: 'audio/angry/04.mp3' }
    ],
    fear: [
      { title: '害怕 · 第 1 首', src: 'audio/fear/01.m4a' },
      { title: '害怕 · 第 2 首', src: 'audio/fear/02.mp3' },
      { title: '害怕 · 第 3 首', src: 'audio/fear/03.wav' },
      { title: '害怕 · 第 4 首', src: 'audio/fear/04.mp3' }
    ],
    surprised: [
      { title: '惊讶 · 第 1 首', src: 'audio/surprised/01.m4a' },
      { title: '惊讶 · 第 2 首', src: 'audio/surprised/02.wav' },
      { title: '惊讶 · 第 3 首', src: 'audio/surprised/03.wav' },
      { title: '惊讶 · 第 4 首', src: 'audio/surprised/04.mp3' }
    ],
    grateful: [
      { title: '感激 · 第 1 首', src: 'audio/grateful/01.wav' },
      { title: '感激 · 第 2 首', src: 'audio/grateful/02.mp3' },
      { title: '感激 · 第 3 首', src: 'audio/grateful/03.mp3' },
      { title: '感激 · 第 4 首', src: 'audio/grateful/04.mp3' }
    ],
    jealous: [
      { title: '嫉妒 · 第 1 首', src: 'audio/jealous/01.wav' },
      { title: '嫉妒 · 第 2 首', src: 'audio/jealous/02.wav' },
      { title: '嫉妒 · 第 3 首', src: 'audio/jealous/03.mp3' },
      { title: '嫉妒 · 第 4 首', src: 'audio/jealous/04.mp3' }
    ],
    shame: [
      { title: '羞耻 · 第 1 首', src: 'audio/shame/01.m4a' },
      { title: '羞耻 · 第 2 首', src: 'audio/shame/02.mp3' },
      { title: '羞耻 · 第 3 首', src: 'audio/shame/03.m4a' },
      { title: '羞耻 · 第 4 首', src: 'audio/shame/04.wav' }
    ],
    disgust: [
      { title: '厌恶 · 第 1 首', src: 'audio/disgust/01.m4a' },
      { title: '厌恶 · 第 2 首', src: 'audio/disgust/02.mp3' },
      { title: '厌恶 · 第 3 首', src: 'audio/disgust/03.mp3' },
      { title: '厌恶 · 第 4 首', src: 'audio/disgust/04.mp3' }
    ]
  };

  let audioEl = null;
  let isPlaying = false;
  let volume = 0.85;
  let currentEmotionKey = 'calm';
  let currentTrackIndex = 0;
  let currentSrc = '';
  let wavePhase = 0;
  let onStateChange = () => {};

  function getTracks(emotionKey) {
    return TRACK_LIBRARY[emotionKey] || TRACK_LIBRARY.calm;
  }

  function getCurrentTrack() {
    const list = getTracks(currentEmotionKey);
    const idx = ((currentTrackIndex % list.length) + list.length) % list.length;
    return { ...list[idx], index: idx, total: list.length };
  }

  function ensureAudio() {
    if (!audioEl) {
      audioEl = new Audio();
      audioEl.preload = 'auto';
      audioEl.volume = volume;

      audioEl.addEventListener('playing', () => {
        isPlaying = true;
        const tr = getCurrentTrack();
        onStateChange(true, tr.title, tr.index);
      });

      audioEl.addEventListener('pause', () => {
        isPlaying = false;
        const tr = getCurrentTrack();
        onStateChange(false, tr.title, tr.index);
      });

      audioEl.addEventListener('ended', () => {
        nextTrack();
      });

      audioEl.addEventListener('error', () => {
        console.warn('音频文件加载失败:', currentSrc);
        isPlaying = false;
        const tr = getCurrentTrack();
        onStateChange(false, `${tr.title}（音频文件缺失或未上传）`, tr.index);
      });
    }
    return audioEl;
  }

  function unlock() {
    ensureAudio();
  }

  function setVolume(val) {
    volume = Math.max(0, Math.min(1, Number(val)));
    if (audioEl) {
      audioEl.volume = volume;
      audioEl.muted = volume === 0;
    }
  }

  function setEmotion(emotion) {
    const dom = emotion?.dominant || 'calm';
    if (dom !== currentEmotionKey) {
      currentEmotionKey = TRACK_LIBRARY[dom] ? dom : 'calm';
      currentTrackIndex = 0;
    }
    return getCurrentTrack().title;
  }

  function playTrack(emotionKey, trackIdx) {
    const el = ensureAudio();
    if (emotionKey) currentEmotionKey = TRACK_LIBRARY[emotionKey] ? emotionKey : 'calm';
    const list = getTracks(currentEmotionKey);
    if (typeof trackIdx === 'number') {
      currentTrackIndex = ((trackIdx % list.length) + list.length) % list.length;
    }

    const tr = getCurrentTrack();
    if (currentSrc !== tr.src) {
      currentSrc = tr.src;
      el.src = tr.src;
    }
    el.muted = volume === 0;
    el.volume = volume;

    // 在用户点击/按键同步栈中直接发起 play()，避免被浏览器拦截
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(() => {
        isPlaying = true;
        onStateChange(true, tr.title, tr.index);
      }).catch((err) => {
        // 切歌导致的 AbortError 不报错
        if (err && err.name === 'AbortError') return;
        console.warn('音频播放未启动:', err);
        isPlaying = false;
        onStateChange(false, tr.title, tr.index);
      });
    }
  }

  function start(emotion) {
    const dom = emotion?.dominant || currentEmotionKey || 'calm';
    const changed = dom !== currentEmotionKey;
    currentEmotionKey = TRACK_LIBRARY[dom] ? dom : 'calm';
    if (changed) currentTrackIndex = 0;
    playTrack(currentEmotionKey, currentTrackIndex);
  }

  function stop() {
    if (audioEl && !audioEl.paused) {
      audioEl.pause();
    }
    isPlaying = false;
    const tr = getCurrentTrack();
    onStateChange(false, tr.title, tr.index);
  }

  function toggle(emotion) {
    if (isPlaying) stop();
    else start(emotion);
  }

  function selectTrack(index) {
    playTrack(currentEmotionKey, Number(index) || 0);
  }

  function nextTrack() {
    const list = getTracks(currentEmotionKey);
    const nextIdx = (currentTrackIndex + 1) % list.length;
    playTrack(currentEmotionKey, nextIdx);
    return getCurrentTrack();
  }

  function drawSpectrum(canvasEl, strokeColor = null) {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    const w = canvasEl.width;
    const h = canvasEl.height;
    ctx.clearRect(0, 0, w, h);

    const midY = h * 0.5;
    ctx.save();
    ctx.lineWidth = h > 36 ? 2.4 : 1.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (isPlaying) {
      wavePhase += 0.14;
      ctx.strokeStyle = strokeColor || 'rgba(255, 224, 150, 0.94)';
      ctx.beginPath();
      const amp = h * 0.34 * Math.max(0.25, volume);
      for (let x = 0; x <= w; x += 3) {
        const env = Math.sin((x / w) * Math.PI);
        const y = midY + (
          Math.sin(x * 0.09 + wavePhase) * 0.6 +
          Math.sin(x * 0.17 - wavePhase * 1.4) * 0.4
        ) * amp * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      ctx.strokeStyle = strokeColor || 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y = midY + Math.sin(x * 0.14) * 2.0;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function subscribe(cb) {
    onStateChange = cb;
  }

  return {
    unlock,
    start,
    stop,
    toggle,
    selectTrack,
    nextTrack,
    setVolume,
    setEmotion,
    getCurrentTrack,
    drawSpectrum,
    subscribe,
    isPlaying: () => isPlaying
  };
})();
