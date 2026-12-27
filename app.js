/**
 * 应用主控制器（全景创意升级版）
 * - 4 大主界面：🎨 情绪创作 / 🖼️ 灵感画廊 (16件可试听) / 🧱 留言墙 (全网云端共享) / 👤 我的 (4大个人空间)
 * - 3 大绘画风格：梦境插画 (7大原创风景) / 立体主义 (20模板) / 银盐黑白
 * - 12 种情绪（新增平静）+ 自主情绪校正 + 游客直接创作（不强弹登录框）
 * - 原画下载 / 文字心情明信片导出 / 作品收藏 / 沉浸模式动态波形 / 浅色与深色双主题
 */

document.addEventListener('DOMContentLoaded', () => {
  const artCanvas = document.getElementById('artCanvas');
  const spectrumCanvas = document.getElementById('spectrumCanvas');
  const immersiveWaveCanvas = document.getElementById('immersiveWaveCanvas');
  const topBar = document.getElementById('topBar');
  const textInput = document.getElementById('textInput');
  const playMelodyBtn = document.getElementById('playMelodyBtn');
  const immersiveBtn = document.getElementById('immersiveBtn');
  const regenerateArtBtn = document.getElementById('regenerateArtBtn');
  const downloadArtBtn = document.getElementById('downloadArtBtn');
  const postcardBtn = document.getElementById('postcardBtn');
  const favoriteBtn = document.getElementById('favoriteBtn');
  const toggleUiBtn = document.getElementById('toggleUiBtn');
  const toggleUiText = document.getElementById('toggleUiText');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const studioPanel = document.getElementById('studioPanel');
  const heroQuote = document.getElementById('heroQuote');
  const heroEmotion = document.getElementById('heroEmotion');
  const heroScene = document.getElementById('heroScene');
  const studioMoreBtn = document.getElementById('studioMoreBtn');
  const studioMoreText = document.getElementById('studioMoreText');

  // 4 大主界面容器与导航
  const viewJudge = document.getElementById('viewJudge');
  const viewGallery = document.getElementById('viewGallery');
  const viewWall = document.getElementById('viewWall');
  const viewMine = document.getElementById('viewMine');
  const navTabs = document.querySelectorAll('.nav-tab');
  const stylePills = document.querySelectorAll('.style-pill');
  const manualEmotionSelect = document.getElementById('manualEmotionSelect');

  // 情绪创作区
  const brandDot = document.getElementById('brandDot');
  const engineBadge = document.getElementById('engineBadge');
  const sharedBanner = document.getElementById('sharedBanner');
  const dominantEmotion = document.getElementById('dominantEmotion');
  const dominantDesc = document.getElementById('dominantDesc');
  const topBarsBox = document.getElementById('topBarsBox');
  const keywordsWrap = document.getElementById('keywordsWrap');
  const musicInfo = document.getElementById('musicInfo');
  const trackSelect = document.getElementById('trackSelect');
  const nextTrackBtn = document.getElementById('nextTrackBtn');
  const volumeSlider = document.getElementById('volumeSlider');
  const toastEl = document.getElementById('toast');
  const warmReminderToast = document.getElementById('warmReminderToast');
  const warmReminderText = document.getElementById('warmReminderText');
  const closeReminderBtn = document.getElementById('closeReminderBtn');

  // 沉浸模式覆盖层
  const immersiveOverlay = document.getElementById('immersiveOverlay');
  const immersiveQuote = document.getElementById('immersiveQuote');
  const immersiveMeta = document.getElementById('immersiveMeta');
  const immersivePlayBtn = document.getElementById('immersivePlayBtn');
  const immersiveNextTrackBtn = document.getElementById('immersiveNextTrackBtn');
  const immersiveNextArtBtn = document.getElementById('immersiveNextArtBtn');
  const immersivePostcardBtn = document.getElementById('immersivePostcardBtn');
  const exitImmersiveBtn = document.getElementById('exitImmersiveBtn');

  // 灵感画廊
  const galleryGrid = document.getElementById('galleryGrid');

  // 顶部快捷与账号
  const shareBtn = document.getElementById('shareBtn');
  const userAuthBtn = document.getElementById('userAuthBtn');
  const userAvatar = document.getElementById('userAvatar');
  const userNameDisplay = document.getElementById('userNameDisplay');

  // 提示条 & 弹窗
  const happyPromptBanner = document.getElementById('happyPromptBanner');
  const joyShareBanner = document.getElementById('joyShareBanner');
  const joyShareModal = document.getElementById('joyShareModal');
  const closeJoyShareBtn = document.getElementById('closeJoyShareBtn');
  const joyThumbPreview = document.getElementById('joyThumbPreview');
  const joyShareBadge = document.getElementById('joyShareBadge');
  const joyOriginSentence = document.getElementById('joyOriginSentence');
  const joyReasonInput = document.getElementById('joyReasonInput');
  const joySavePrivateBtn = document.getElementById('joySavePrivateBtn');
  const joyPostPublicBtn = document.getElementById('joyPostPublicBtn');

  const happyModal = document.getElementById('happyModal');
  const happySceneSvg = document.getElementById('happySceneSvg');
  const switchHappySceneBtn = document.getElementById('switchHappySceneBtn');
  const happyEmotionTag = document.getElementById('happyEmotionTag');
  const happyTitle = document.getElementById('happyTitle');
  const happyEmpathy = document.getElementById('happyEmpathy');
  const happyTipsList = document.getElementById('happyTipsList');
  const refreshTipsBtn = document.getElementById('refreshTipsBtn');
  const happyLimitNotice = document.getElementById('happyLimitNotice');
  const addSelectedTodosBtn = document.getElementById('addSelectedTodosBtn');
  const closeHappyBtn = document.getElementById('closeHappyBtn');
  const happyAckBtn = document.getElementById('happyAckBtn');
  const switchToJoyBtn = document.getElementById('switchToJoyBtn');

  const leaveNoteBtn = document.getElementById('leaveNoteBtn');
  const quickShareWallBtn = document.getElementById('quickShareWallBtn');
  const featureGuideBtn = document.getElementById('featureGuideBtn');
  const guideModal = document.getElementById('guideModal');
  const closeGuideBtn = document.getElementById('closeGuideBtn');
  const guideGotItBtn = document.getElementById('guideGotItBtn');
  const wallWriteBtn = document.getElementById('wallWriteBtn');
  const noteModal = document.getElementById('noteModal');
  const closeNoteBtn = document.getElementById('closeNoteBtn');
  const noteThumbPreview = document.getElementById('noteThumbPreview');
  const noteEmotionBadge = document.getElementById('noteEmotionBadge');
  const noteOriginSentence = document.getElementById('noteOriginSentence');
  const noteReasonInput = document.getElementById('noteReasonInput');
  const noteError = document.getElementById('noteError');
  const savePrivateNoteBtn = document.getElementById('savePrivateNoteBtn');
  const postPublicWallBtn = document.getElementById('postPublicWallBtn');

  // 留言墙
  const tabPublicWall = document.getElementById('tabPublicWall');
  const tabPrivateWall = document.getElementById('tabPrivateWall');
  const majorJoyBtn = document.getElementById('majorJoyBtn');
  const majorOtherBtn = document.getElementById('majorOtherBtn');
  const majorJoyCount = document.getElementById('majorJoyCount');
  const majorOtherCount = document.getElementById('majorOtherCount');
  const wallSubtitle = document.getElementById('wallSubtitle');
  const wallCategoryBar = document.getElementById('wallCategoryBar');
  const wallGrid = document.getElementById('wallGrid');

  // 「我的」个人空间 4 大板块
  const mineAvatar = document.getElementById('mineAvatar');
  const mineUsername = document.getElementById('mineUsername');
  const mineAccountSub = document.getElementById('mineAccountSub');
  const mineSwitchAuthBtn = document.getElementById('mineSwitchAuthBtn');
  const mineApiConfigBtn = document.getElementById('mineApiConfigBtn');
  const statJudgeCount = document.getElementById('statJudgeCount');
  const statTodoCount = document.getElementById('statTodoCount');
  const statFavCount = document.getElementById('statFavCount');
  const statTopEmotion = document.getElementById('statTopEmotion');

  const mineTabTodo = document.getElementById('mineTabTodo');
  const mineTabRecords = document.getElementById('mineTabRecords');
  const mineTabFavs = document.getElementById('mineTabFavs');
  const mineTabNotes = document.getElementById('mineTabNotes');
  const mineTabTodoCount = document.getElementById('mineTabTodoCount');
  const mineTabRecordsCount = document.getElementById('mineTabRecordsCount');
  const mineTabFavsCount = document.getElementById('mineTabFavsCount');
  const mineTabNotesCount = document.getElementById('mineTabNotesCount');

  const mineTodoPanel = document.getElementById('mineTodoPanel');
  const mineRecordsPanel = document.getElementById('mineRecordsPanel');
  const mineFavsPanel = document.getElementById('mineFavsPanel');
  const mineNotesPanel = document.getElementById('mineNotesPanel');
  const clearDoneTodosBtn = document.getElementById('clearDoneTodosBtn');
  const mineTodoPendingList = document.getElementById('mineTodoPendingList');
  const mineTodoDoneList = document.getElementById('mineTodoDoneList');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');
  const mineHistoryGrid = document.getElementById('mineHistoryGrid');
  const mineFavsGrid = document.getElementById('mineFavsGrid');
  const mineNotesGrid = document.getElementById('mineNotesGrid');

  // 登录与 API 弹窗
  const authModal = document.getElementById('authModal');
  const authModalTitle = document.getElementById('authModalTitle');
  const authTip = document.getElementById('authTip');
  const closeAuthBtn = document.getElementById('closeAuthBtn');
  const authUsername = document.getElementById('authUsername');
  const authPassword = document.getElementById('authPassword');
  const authError = document.getElementById('authError');
  const guestLoginBtn = document.getElementById('guestLoginBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const submitAuthBtn = document.getElementById('submitAuthBtn');

  const apiModal = document.getElementById('apiModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const apiMode = document.getElementById('apiMode');
  const llmFields = document.getElementById('llmFields');
  const apiEndpoint = document.getElementById('apiEndpoint');
  const apiModel = document.getElementById('apiModel');
  const apiKey = document.getElementById('apiKey');
  const saveApiBtn = document.getElementById('saveApiBtn');

  // 存储键
  const THEME_KEY = 'emotion_art_theme_v1';
  const USERS_KEY = 'emotion_art_users_v1';
  const SESSION_KEY = 'emotion_art_current_user_v1';
  const HISTORY_PREFIX = 'emotion_art_history_v1_';
  const TODO_PREFIX = 'emotion_art_todos_v1_';
  const FAV_PREFIX = 'emotion_art_favs_v1_';
  const PRIVATE_JOY_PREFIX = 'emotion_art_private_joy_v1_';
  const PRIVATE_OTHER_PREFIX = 'emotion_art_private_other_v1_';
  const PUBLIC_JOY_FALLBACK_KEY = 'emotion_art_public_wall_joy_v1';
  const PUBLIC_OTHER_FALLBACK_KEY = 'emotion_art_public_wall_other_v1';

  const WALL_API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? ''
    : 'https://emotion-wall-api.tulipsjinxuan.workers.dev';

  const DEFAULT_DEMO_WALL = [
    { id: 'demo-joy-1', author: '晨曦微风', wallGroup: 'joy', emotion: 'joy', emotionLabel: '开心', accent: '#ffbe55', tplName: '落日山谷', sentence: '清晨的阳光洒在窗台上，微风轻拂，今天一切都太美好了，忍不住想笑！', reason: '完成了期待已久的小项目，窗外正好出了大太阳，奖励自己一杯冰拿铁！', likes: 5, time: '精选示范', thumb: '' },
    { id: 'demo-sad-1', author: '林间听雨', wallGroup: 'other', emotion: 'sad', emotionLabel: '忧伤', accent: '#6ca0ff', tplName: '雨中街道', sentence: '窗外下着细雨，空荡荡的房间里只剩下回忆，心里说不出的失落与孤单……', reason: '刚搬到新城市，雨天一个人待在房间里，突然很想念家里的热汤和老朋友。', likes: 3, time: '精选示范', thumb: '' },
    { id: 'demo-confused-1', author: '星河漫步', wallGroup: 'other', emotion: 'confused', emotionLabel: '迷茫', accent: '#a799ff', tplName: '月夜湖泊', sentence: '站在人生的十字路口，四周满是迷雾，心里很迷茫，不知道该何去何从……', reason: '临近毕业，在考研和直接工作之间犹豫不决，希望这幅画能帮我理清思绪。', likes: 2, time: '精选示范', thumb: '' }
  ];

  // 运行时状态
  let activeView = 'judge';
  let currentUser = null;
  let latestEmotion = EmotionEngine.analyzeLocal('晚风轻拂湖面，此刻心如止水，只觉得岁月静好。');
  let sourceEmotionForReminder = 'sad';
  let happySceneIdx = 0;
  let toastTimer = null;
  let reminderTimer = null;
  let currentWallTab = 'public';
  let currentWallMajor = 'joy';
  let currentWallCategory = 'all';
  let cachedJoyItems = [];
  let cachedOtherItems = [];
  let currentNoteThumb = '';
  let currentMineTab = 'todo';
  let galleryRendered = false;
  let isImmersive = false;

  const QUIET_MOODS = new Set(['calm', 'grateful', 'surprised']);
  function syncMoodBanner(dominant) {
    if (isImmersive) return;
    if (dominant === 'joy') {
      happyPromptBanner.classList.add('hidden');
      joyShareBanner.classList.remove('hidden');
    } else {
      joyShareBanner.classList.add('hidden');
      happyPromptBanner.classList.toggle('hidden', QUIET_MOODS.has(dominant));
    }
  }

  const MAX_SELECT_TIPS = 2;
  let selectedTipIndices = new Set();
  let currentEmotionAllTips = [];
  let currentHappyTips = [];
  let currentTipPage = 0;

  // ===================== 工具 & 双主题 =====================
  function showToast(msg, duration = 2600) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), duration);
  }

  function showWarmReminder(emotionKey, duration = 9000) {
    const guide = HappyGuide.getGuide(emotionKey);
    warmReminderText.textContent = guide.reminder;
    warmReminderToast.classList.remove('hidden');
    clearTimeout(reminderTimer);
    reminderTimer = setTimeout(() => warmReminderToast.classList.add('hidden'), duration);
  }

  function simpleHash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h) ^ str.charCodeAt(i);
    return (h >>> 0).toString(16);
  }

  function captureCanvasThumb(w = 300, h = 178) {
    try {
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      octx.drawImage(artCanvas, 0, 0, w, h);
      return off.toDataURL('image/jpeg', 0.52);
    } catch { return ''; }
  }

  function applyTheme(mode) {
    const isLight = mode === 'light';
    document.body.classList.toggle('theme-light', isLight);
    themeToggleBtn.textContent = isLight ? '深色' : '浅色';
    localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark');
  }

  themeToggleBtn.addEventListener('click', () => {
    const next = document.body.classList.contains('theme-light') ? 'dark' : 'light';
    applyTheme(next);
    showToast(next === 'light' ? '已切换为浅色主题' : '已切换为深色主题', 1500);
  });
  applyTheme(localStorage.getItem(THEME_KEY) || 'light');

  // 画布中央只呈现已生成的那句话，让画面与文字保持同一呼吸。
  function syncHeroReflection() {
    if (!heroQuote) return;
    heroQuote.textContent = textInput.value.trim() || '静静感受这一刻的风景与旋律。';
    if (heroEmotion) heroEmotion.textContent = dominantEmotion.textContent.trim();
    if (heroScene) heroScene.textContent = dominantDesc.textContent.trim();
  }
  if (heroQuote) {
    const heroObserver = new MutationObserver(syncHeroReflection);
    heroObserver.observe(dominantEmotion, { childList: true, characterData: true, subtree: true });
    heroObserver.observe(dominantDesc, { childList: true, characterData: true, subtree: true });
  }

  // ===================== 4 大主界面切换 =====================
  function switchMainView(viewName) {
    activeView = viewName;
    viewJudge.classList.toggle('hidden', viewName !== 'judge');
    viewGallery.classList.toggle('hidden', viewName !== 'gallery');
    viewWall.classList.toggle('hidden', viewName !== 'wall');
    viewMine.classList.toggle('hidden', viewName !== 'mine');

    navTabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.view === viewName));
    toggleUiBtn.style.display = viewName === 'judge' ? '' : 'none';

    if (viewName === 'gallery') renderGalleryView();
    else if (viewName === 'wall') renderWallView();
    else if (viewName === 'mine') renderMineView();
  }
  navTabs.forEach((btn) => btn.addEventListener('click', () => switchMainView(btn.dataset.view)));

  // ===================== 绘画风格切换 (梦境插画 / 立体主义 / 银盐黑白) =====================
  function syncStylePills(styleId) {
    stylePills.forEach((p) => p.classList.toggle('active', p.dataset.style === styleId));
  }
  stylePills.forEach((btn) => {
    btn.addEventListener('click', () => {
      const st = ArtCanvasEngine.setArtStyle(btn.dataset.style);
      syncStylePills(st.id);
      const tpl = ArtCanvasEngine.getCurrentTemplate();
      dominantDesc.textContent = `${st.cn} · ${tpl.cn}`;
      showToast(`已切换画风：${st.cn}`, 1500);
    });
  });

  // ===================== 沉浸模式 =====================
  function syncImmersiveContent() {
    const st = ArtCanvasEngine.getArtStyle();
    const tpl = ArtCanvasEngine.getCurrentTemplate();
    immersiveQuote.textContent = `“${textInput.value.trim() || '静静欣赏这一刻的风景与旋律。'}”`;
    immersiveMeta.textContent = `${latestEmotion.label} · ${st.cn} · ${tpl.cn} · ${musicInfo.textContent.replace('调式：', '')}`;
    immersivePlayBtn.textContent = MelodyEngine.isPlaying() ? '■ 停止旋律' : '▶ 播放旋律';
  }

  function enterImmersive() {
    isImmersive = true;
    document.body.classList.add('is-immersive');
    topBar.style.display = 'none';
    studioPanel.classList.add('ui-hidden');
    happyPromptBanner.classList.add('hidden');
    joyShareBanner.classList.add('hidden');
    syncImmersiveContent();
    immersiveOverlay.classList.remove('hidden');
    if (!MelodyEngine.isPlaying()) {
      MelodyEngine.unlock();
      MelodyEngine.start(latestEmotion);
    }
  }

  function exitImmersive() {
    isImmersive = false;
    document.body.classList.remove('is-immersive');
    immersiveOverlay.classList.add('hidden');
    topBar.style.display = '';
    studioPanel.classList.remove('ui-hidden');
    syncMoodBanner(latestEmotion.dominant);
  }

  immersiveBtn.addEventListener('click', enterImmersive);
  exitImmersiveBtn.addEventListener('click', exitImmersive);
  immersivePlayBtn.addEventListener('click', () => MelodyEngine.toggle(latestEmotion));
  if (immersiveNextTrackBtn) {
    immersiveNextTrackBtn.addEventListener('click', () => {
      const tr = MelodyEngine.nextTrack();
      syncImmersiveContent();
      showToast(`已切换曲目：${tr.title} 🎵`, 1600);
    });
  }
  immersiveNextArtBtn.addEventListener('click', () => {
    const tpl = ArtCanvasEngine.regenerate();
    const st = ArtCanvasEngine.getArtStyle();
    dominantDesc.textContent = `${st.cn} · ${tpl.cn}`;
    syncImmersiveContent();
  });
  immersivePostcardBtn.addEventListener('click', () => {
    ArtCanvasEngine.exportPostcard({
      text: textInput.value.trim(),
      emotionLabel: latestEmotion.label,
      author: currentUser ? currentUser.name : ''
    });
    showToast('已生成并下载文字心情明信片 📮');
  });

  // ===================== 灵感画廊 (16 件可试听作品) =====================
  function renderGalleryView() {
    if (galleryRendered) return;
    galleryRendered = true;
    galleryGrid.innerHTML = '';

    InspirationGallery.WORKS.forEach((work) => {
      const meta = EmotionEngine.EMOTION_META[work.emotion] || EmotionEngine.EMOTION_META.calm;
      const stName = work.artStyle === 'dream' ? '梦境插画' : work.artStyle === 'silver' ? '银盐黑白' : '立体主义';
      const thumb = InspirationGallery.renderWorkPreview(work);

      const card = document.createElement('div');
      card.className = 'gallery-card';
      card.innerHTML = `
        <img class="gallery-thumb" src="${thumb}" alt="${work.title}" />
        <div class="gallery-body">
          <div class="gallery-top">
            <span style="color: ${meta.accent}; font-weight: 700;">● ${meta.name}</span>
            <span class="meta-tag">${stName}</span>
          </div>
          <div class="gallery-title"></div>
          <div class="gallery-quote"></div>
          <div class="gallery-actions">
            <button class="secondary-btn gal-play" type="button">试听</button>
            <button class="primary-btn gal-load" type="button">载入画布</button>
            <button class="icon-btn gal-fav" type="button" title="收藏此作品">收藏</button>
          </div>
        </div>
      `;
      card.querySelector('.gallery-title').textContent = work.title;
      card.querySelector('.gallery-quote').textContent = `“${work.text}”`;

      card.querySelector('.gal-play').addEventListener('click', () => {
        MelodyEngine.unlock();
        const res = EmotionEngine.buildManualResult(work.emotion, work.text);
        MelodyEngine.start(res);
        showToast(`正在试听《${work.title}》的 ${meta.name} 旋律 🎵`, 2200);
      });

      card.querySelector('.gal-load').addEventListener('click', () => {
        textInput.value = work.text;
        const res = EmotionEngine.buildManualResult(work.emotion, work.text);
        ArtCanvasEngine.setState({
          artStyle: work.artStyle,
          dreamIndex: work.dreamIndex,
          templateIndex: work.templateIndex,
          seed: work.seed
        });
        syncStylePills(work.artStyle);
        applyEmotionResult(res, { recordHistory: true, keepState: true });
        switchMainView('judge');
        showToast(`已载入《${work.title}》到创作画布 ✨`);
      });

      card.querySelector('.gal-fav').addEventListener('click', () => {
        addFavorite({
          id: `fav-${work.id}-${Date.now()}`,
          title: work.title,
          text: work.text,
          dominant: work.emotion,
          label: meta.name,
          accent: meta.accent,
          artStyle: work.artStyle,
          dreamIndex: work.dreamIndex,
          templateIndex: work.templateIndex,
          seed: work.seed,
          tplName: stName,
          thumb,
          time: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
        });
        showToast(`已收藏《${work.title}》到「我的 → 我的收藏」⭐`);
      });

      galleryGrid.appendChild(card);
    });
  }

  // ===================== 账号管理（游客可直接创作） =====================
  function loadUsers() { try { return JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); } catch { return {}; } }
  function saveUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)); }
  function loadSession() { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; } }

  function setSession(userObj) {
    currentUser = userObj;
    if (userObj) localStorage.setItem(SESSION_KEY, JSON.stringify(userObj));
    else localStorage.removeItem(SESSION_KEY);
    updateUserUI();
    if (activeView === 'mine') renderMineView();
    if (activeView === 'wall') renderWallView();
  }

  function updateUserUI() {
    if (currentUser && !currentUser.isGuest) {
      const name = currentUser.name;
      const initial = name.slice(0, 1).toUpperCase();
      userAvatar.textContent = initial;
      userNameDisplay.textContent = name;
      mineAvatar.textContent = initial;
      mineUsername.textContent = name;
      mineAccountSub.textContent = '已登录专属账号 · 创作历史、收藏、心情小事与私密留言独立保存';
      logoutBtn.classList.remove('hidden');
    } else {
      userAvatar.textContent = '游';
      userNameDisplay.textContent = '游客创作中';
      mineAvatar.textContent = '游';
      mineUsername.textContent = '游客创作中';
      mineAccountSub.textContent = '默认本机分析文字并保存记录，保护隐私；随时可点击右侧登录专属账号';
      logoutBtn.classList.add('hidden');
    }
  }

  function openAuthModal(sharedBy) {
    authError.classList.add('hidden');
    authPassword.value = '';
    if (sharedBy) {
      authModalTitle.textContent = `来自「${sharedBy}」分享的画作`;
    } else if (currentUser && !currentUser.isGuest) {
      authModalTitle.textContent = `当前已登录：${currentUser.name}`;
      authUsername.value = currentUser.name;
    } else {
      authModalTitle.textContent = '登录 / 注册专属账号';
      authUsername.value = '';
    }
    authModal.classList.remove('hidden');
    setTimeout(() => authUsername.focus(), 40);
  }

  function handleLoginSubmit() {
    const name = authUsername.value.trim();
    const pwd = authPassword.value;
    if (!name) { authError.textContent = '请输入用户名或昵称'; authError.classList.remove('hidden'); return; }
    if (!pwd || pwd.length < 4) { authError.textContent = '密码长度至少需要 4 位字符'; authError.classList.remove('hidden'); return; }
    const users = loadUsers();
    const pwdHash = simpleHash(pwd);
    if (users[name]) {
      if (users[name].pwdHash !== pwdHash) { authError.textContent = '该用户名已存在但密码不正确'; authError.classList.remove('hidden'); return; }
      setSession({ name, isGuest: false });
      authModal.classList.add('hidden');
      showToast(`欢迎回来，${name}！`);
    } else {
      users[name] = { pwdHash, createdAt: Date.now() };
      saveUsers(users);
      setSession({ name, isGuest: false });
      authModal.classList.add('hidden');
      showToast(`注册并登录成功，欢迎 ${name}！`);
    }
  }

  // ===================== 个人空间数据：历史 / 待办 / 收藏 / 留言 =====================
  function getUserKeyId() { return currentUser && !currentUser.isGuest ? currentUser.name : 'guest'; }
  function loadHistory() { try { return JSON.parse(localStorage.getItem(HISTORY_PREFIX + getUserKeyId()) || '[]'); } catch { return []; } }
  function saveHistoryList(list) {
    try { localStorage.setItem(HISTORY_PREFIX + getUserKeyId(), JSON.stringify(list)); }
    catch { localStorage.setItem(HISTORY_PREFIX + getUserKeyId(), JSON.stringify(list.map((it, i) => (i > 6 ? { ...it, thumb: '' } : it)))); }
  }
  function loadTodos() { try { return JSON.parse(localStorage.getItem(TODO_PREFIX + getUserKeyId()) || '[]'); } catch { return []; } }
  function saveTodos(list) { localStorage.setItem(TODO_PREFIX + getUserKeyId(), JSON.stringify(list.slice(0, 60))); }
  function loadFavs() { try { return JSON.parse(localStorage.getItem(FAV_PREFIX + getUserKeyId()) || '[]'); } catch { return []; } }
  function saveFavs(list) {
    try { localStorage.setItem(FAV_PREFIX + getUserKeyId(), JSON.stringify(list.slice(0, 40))); }
    catch { localStorage.setItem(FAV_PREFIX + getUserKeyId(), JSON.stringify(list.slice(0, 15))); }
  }
  function addFavorite(item) {
    const list = loadFavs();
    list.unshift(item);
    saveFavs(list);
    if (activeView === 'mine') renderMineView();
  }

  function pushHistory(text, result) {
    if (!text) return;
    const list = loadHistory();
    const state = ArtCanvasEngine.getState();
    const tpl = ArtCanvasEngine.getCurrentTemplate();
    const st = ArtCanvasEngine.getArtStyle();
    if (list[0] && list[0].text === text && list[0].seed === state.seed && list[0].artStyle === state.artStyle) return;

    const top3 = (result.ranked || []).slice(0, 3).map((x) => ({ name: x.name, pct: Math.max(1, Math.round(x.score * 100)), accent: x.accent }));
    list.unshift({
      id: `his-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      text,
      dominant: result.dominant,
      label: result.label,
      accent: result.accent,
      artStyle: state.artStyle,
      styleName: st.cn,
      tplName: tpl.cn,
      dreamIndex: state.dreamIndex,
      templateIndex: state.templateIndex,
      seed: state.seed,
      top3,
      thumb: captureCanvasThumb(260, 150),
      time: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    });
    saveHistoryList(list.slice(0, 30));
  }

  function switchMineTab(tabName) {
    currentMineTab = tabName;
    mineTabTodo.classList.toggle('active', tabName === 'todo');
    mineTabRecords.classList.toggle('active', tabName === 'records');
    mineTabFavs.classList.toggle('active', tabName === 'favs');
    mineTabNotes.classList.toggle('active', tabName === 'notes');
    mineTodoPanel.classList.toggle('hidden', tabName !== 'todo');
    mineRecordsPanel.classList.toggle('hidden', tabName !== 'records');
    mineFavsPanel.classList.toggle('hidden', tabName !== 'favs');
    mineNotesPanel.classList.toggle('hidden', tabName !== 'notes');
  }

  function createTodoCard(todo) {
    const card = document.createElement('div');
    card.className = `todo-card ${todo.done ? 'done' : ''}`;
    card.innerHTML = `
      <div class="todo-card-top">
        <span style="color: ${todo.accent || '#ffbe55'}; font-weight: 600;">● 来自「${todo.emotionLabel || '情绪'}」建议</span>
        <span style="color: var(--text-muted);">${todo.done && todo.doneAt ? `完成于 ${todo.doneAt}` : (todo.time || '')}</span>
      </div>
      <div class="todo-card-title"><span>${todo.icon || '☀️'}</span><span class="t-name"></span></div>
      <div class="todo-card-desc"></div>
      <div class="todo-card-footer">
        ${todo.done ? '<span class="todo-done-badge">🎉 已完成</span>' : '<button class="todo-complete-btn" type="button">✅ 完成这件事</button>'}
        <button class="del-record-btn" type="button">删除</button>
      </div>
    `;
    card.querySelector('.t-name').textContent = todo.name;
    card.querySelector('.todo-card-desc').textContent = todo.desc;

    const completeBtn = card.querySelector('.todo-complete-btn');
    if (completeBtn) {
      completeBtn.addEventListener('click', () => {
        const all = loadTodos();
        const doneAt = new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
        all.forEach((it) => { if (it.id === todo.id) { it.done = true; it.doneAt = doneAt; } });
        saveTodos(all);
        renderMineTodos();
        showToast('☀️ 这是变得开心的好方法哦，现在有变的开心吗？', 5500);
      });
    }
    card.querySelector('.del-record-btn').addEventListener('click', () => {
      saveTodos(loadTodos().filter((it) => it.id !== todo.id));
      renderMineTodos();
      showToast('已删除该条待办', 1500);
    });
    return card;
  }

  function renderMineTodos() {
    const todos = loadTodos();
    const pending = todos.filter((t) => !t.done);
    const done = todos.filter((t) => t.done);
    statTodoCount.textContent = `${pending.length} / ${todos.length}`;
    mineTabTodoCount.textContent = `${pending.length}/${todos.length}`;

    mineTodoPendingList.innerHTML = '';
    if (pending.length === 0) mineTodoPendingList.innerHTML = '<div class="history-empty">暂无进行中的心情小事，打开「如何变得开心」最多可勾选 2 件加入这里。</div>';
    else pending.forEach((t) => mineTodoPendingList.appendChild(createTodoCard(t)));

    mineTodoDoneList.innerHTML = '';
    if (done.length === 0) mineTodoDoneList.innerHTML = '<div class="history-empty">还没有已完成的治愈事件，完成上方任意待办后都会珍藏在这里。</div>';
    else done.forEach((t) => mineTodoDoneList.appendChild(createTodoCard(t)));
  }

  async function renderMineView() {
    updateUserUI();
    renderMineTodos();
    switchMineTab(currentMineTab);

    const history = loadHistory();
    const favs = loadFavs();
    const privNotes = loadPrivateNotes();
    const pubWall = await loadPublicWall();
    const myName = currentUser && !currentUser.isGuest ? currentUser.name : '匿名旅人';
    const myPubNotes = pubWall.filter((x) => x.author === myName);
    const allMyNotes = [...privNotes.map((n) => ({ ...n, isPrivate: true })), ...myPubNotes.map((n) => ({ ...n, isPrivate: false }))];

    statJudgeCount.textContent = String(history.length);
    statFavCount.textContent = String(favs.length);
    mineTabRecordsCount.textContent = String(history.length);
    mineTabFavsCount.textContent = String(favs.length);
    mineTabNotesCount.textContent = String(allMyNotes.length);

    if (history.length === 0) {
      statTopEmotion.textContent = '暂无';
    } else {
      const freq = {};
      history.forEach((it) => { freq[it.dominant] = (freq[it.dominant] || 0) + 1; });
      const topKey = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
      const meta = EmotionEngine.EMOTION_META[topKey];
      statTopEmotion.textContent = meta ? `${meta.name} (${freq[topKey]}次)` : topKey;
    }

    // 渲染创作历史
    mineHistoryGrid.innerHTML = '';
    if (history.length === 0) {
      mineHistoryGrid.innerHTML = '<div class="history-empty">还没有创作历史，去「情绪创作」写下此刻的心情，按回车生成第一幅画吧。</div>';
    } else {
      history.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'mine-record-card';
        const media = item.thumb
          ? `<img class="wall-card-img" src="${item.thumb}" alt="画作缩略图" />`
          : `<div class="wall-card-placeholder" style="background: linear-gradient(135deg, ${item.accent || '#ffbe55'}55, #181c2b);">${item.label} · ${item.tplName}</div>`;
        const scoresHtml = (item.top3 || []).map((s) => `<span class="meta-tag">${s.name} ${s.pct}%</span>`).join('');
        card.innerHTML = `
          ${media}
          <div class="mine-record-body">
            <div class="mine-record-top">
              <span style="color: ${item.accent}; font-weight: 700;">● ${item.label} · ${item.styleName || ''} ${item.tplName}</span>
              <span style="color: var(--text-muted);">${item.time}</span>
            </div>
            <div class="mine-record-sentence"></div>
            <div class="mine-record-scores">${scoresHtml}</div>
            <div class="mine-record-footer">
              <span>点击还原该画作 →</span>
              <button class="del-record-btn" type="button">删除</button>
            </div>
          </div>
        `;
        card.querySelector('.mine-record-sentence').textContent = item.text;
        card.querySelector('.del-record-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          saveHistoryList(loadHistory().filter((x) => x.id !== item.id));
          renderMineView();
        });
        card.addEventListener('click', () => {
          textInput.value = item.text;
          const res = EmotionEngine.buildManualResult(item.dominant, item.text);
          ArtCanvasEngine.setState({ artStyle: item.artStyle || 'dream', dreamIndex: item.dreamIndex || 0, templateIndex: item.templateIndex || 0, seed: item.seed });
          syncStylePills(ArtCanvasEngine.getArtStyle().id);
          applyEmotionResult(res, { recordHistory: false, keepState: true });
          switchMainView('judge');
          showToast('已还原该创作画作 🎨');
        });
        mineHistoryGrid.appendChild(card);
      });
    }

    // 渲染我的收藏
    mineFavsGrid.innerHTML = '';
    if (favs.length === 0) {
      mineFavsGrid.innerHTML = '<div class="history-empty">还没有收藏作品，在创作页或「灵感画廊」点一下收藏，就会留在这里。</div>';
    } else {
      favs.forEach((fav) => {
        const card = document.createElement('div');
        card.className = 'mine-record-card';
        const media = fav.thumb
          ? `<img class="wall-card-img" src="${fav.thumb}" alt="收藏画作" />`
          : `<div class="wall-card-placeholder" style="background: linear-gradient(135deg, ${fav.accent || '#ffbe55'}55, #181c2b);">${fav.label}</div>`;
        card.innerHTML = `
          ${media}
          <div class="mine-record-body">
            <div class="mine-record-top">
              <span style="color: ${fav.accent}; font-weight: 700;">⭐ ${fav.title || fav.label}</span>
              <span style="color: var(--text-muted);">${fav.time || ''}</span>
            </div>
            <div class="mine-record-sentence"></div>
            <div class="mine-record-footer">
              <span>点击载入画布 →</span>
              <button class="del-record-btn" type="button">取消收藏</button>
            </div>
          </div>
        `;
        card.querySelector('.mine-record-sentence').textContent = fav.text || '';
        card.querySelector('.del-record-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          saveFavs(loadFavs().filter((x) => x.id !== fav.id));
          renderMineView();
          showToast('已取消收藏', 1500);
        });
        card.addEventListener('click', () => {
          textInput.value = fav.text || '';
          const res = EmotionEngine.buildManualResult(fav.dominant || 'calm', fav.text || '');
          ArtCanvasEngine.setState({ artStyle: fav.artStyle || 'dream', dreamIndex: fav.dreamIndex || 0, templateIndex: fav.templateIndex || 0, seed: fav.seed });
          syncStylePills(ArtCanvasEngine.getArtStyle().id);
          applyEmotionResult(res, { recordHistory: false, keepState: true });
          switchMainView('judge');
          showToast('已载入收藏作品 ⭐');
        });
        mineFavsGrid.appendChild(card);
      });
    }

    // 渲染我的留言汇总
    mineNotesGrid.innerHTML = '';
    if (allMyNotes.length === 0) {
      mineNotesGrid.innerHTML = '<div class="history-empty">还没有发表或保存过画作留言，去创作页写下第一条心情留言吧。</div>';
    } else {
      allMyNotes.forEach((item) => {
        const card = document.createElement('div');
        card.className = `wall-card ${isJoyItem(item) ? 'joy-wall-card' : ''}`;
        const mediaHtml = item.thumb
          ? `<img class="wall-card-img" src="${item.thumb}" alt="画作缩略图" />`
          : `<div class="wall-card-placeholder" style="background: linear-gradient(135deg, ${item.accent || '#6ca0ff'}55, #181c2b);">${item.emotionLabel}</div>`;
        card.innerHTML = `
          ${mediaHtml}
          <div class="wall-card-body">
            <div class="wall-card-meta">
              <span class="wall-card-author">${item.isPrivate ? '🔒 私密留言' : '🌍 公开留言墙'}</span>
              <span style="color: ${item.accent || '#ffbe55'}; font-weight: 600;">● ${item.emotionLabel || ''}</span>
            </div>
            <div class="wall-card-sentence"></div>
            <div class="wall-card-reason"></div>
            <div class="wall-card-footer"><span>${item.time || ''}</span><span>${item.tplName || ''}</span></div>
          </div>
        `;
        card.querySelector('.wall-card-sentence').textContent = `“${item.sentence || ''}”`;
        card.querySelector('.wall-card-reason').textContent = item.reason || '仅分享画作与原句';
        mineNotesGrid.appendChild(card);
      });
    }
  }

  // ===================== 云端共享留言墙（开心分享墙 vs 其他情绪墙） =====================
  function isJoyItem(item) { return item && (item.wallGroup === 'joy' || item.emotion === 'joy'); }
  function getPrivateJoyKey() { return PRIVATE_JOY_PREFIX + getUserKeyId(); }
  function getPrivateOtherKey() { return PRIVATE_OTHER_PREFIX + getUserKeyId(); }
  function loadPrivateBuckets() {
    let joy = [], other = [];
    try { joy = JSON.parse(localStorage.getItem(getPrivateJoyKey()) || '[]'); } catch {}
    try { other = JSON.parse(localStorage.getItem(getPrivateOtherKey()) || '[]'); } catch {}
    return { joy, other };
  }
  function loadPrivateNotes() { const b = loadPrivateBuckets(); return [...b.joy, ...b.other]; }
  function savePrivateNote(item) {
    const key = isJoyItem(item) ? getPrivateJoyKey() : getPrivateOtherKey();
    let list = [];
    try { list = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
    list.unshift(item);
    localStorage.setItem(key, JSON.stringify(list.slice(0, 40)));
  }
  function splitIntoBuckets(items) {
    const joy = [], other = [];
    (items || []).forEach((it) => (isJoyItem(it) ? joy.push(it) : other.push(it)));
    return { joy, other };
  }

  async function loadPublicBuckets() {
    try {
      const res = await fetch(`${WALL_API_BASE}/api/wall`);
      if (res.ok) {
        const data = await res.json();
        const items = Array.isArray(data.items) ? data.items : [];
        if (items.length > 0) {
          const buckets = splitIntoBuckets(items);
          if (buckets.joy.length === 0) buckets.joy.push(DEFAULT_DEMO_WALL[0]);
          localStorage.setItem(PUBLIC_JOY_FALLBACK_KEY, JSON.stringify(buckets.joy));
          localStorage.setItem(PUBLIC_OTHER_FALLBACK_KEY, JSON.stringify(buckets.other));
          return buckets;
        }
      }
    } catch {}
    let joy = [], other = [];
    try { joy = JSON.parse(localStorage.getItem(PUBLIC_JOY_FALLBACK_KEY) || 'null') || []; } catch {}
    try { other = JSON.parse(localStorage.getItem(PUBLIC_OTHER_FALLBACK_KEY) || 'null') || []; } catch {}
    if (joy.length === 0 && other.length === 0) {
      const def = splitIntoBuckets(DEFAULT_DEMO_WALL);
      joy = def.joy; other = def.other;
    }
    return { joy, other };
  }
  async function loadPublicWall() { const b = await loadPublicBuckets(); return [...b.joy, ...b.other]; }

  async function postToPublicWall(item) {
    const key = isJoyItem(item) ? PUBLIC_JOY_FALLBACK_KEY : PUBLIC_OTHER_FALLBACK_KEY;
    try {
      const res = await fetch(`${WALL_API_BASE}/api/wall`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item)
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) {
          const b = splitIntoBuckets(data.items);
          localStorage.setItem(PUBLIC_JOY_FALLBACK_KEY, JSON.stringify(b.joy));
          localStorage.setItem(PUBLIC_OTHER_FALLBACK_KEY, JSON.stringify(b.other));
          return;
        }
      }
    } catch {}
    let list = [];
    try { list = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
    list.unshift(item);
    localStorage.setItem(key, JSON.stringify(list.slice(0, 60)));
  }

  async function likePublicWallItem(id) {
    try {
      const res = await fetch(`${WALL_API_BASE}/api/wall/like`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) {
          const b = splitIntoBuckets(data.items);
          localStorage.setItem(PUBLIC_JOY_FALLBACK_KEY, JSON.stringify(b.joy));
          localStorage.setItem(PUBLIC_OTHER_FALLBACK_KEY, JSON.stringify(b.other));
          return data.items;
        }
      }
    } catch {}
    const all = await loadPublicWall();
    all.forEach((it) => { if (it.id === id) it.likes = (Number(it.likes) || 0) + 1; });
    return all;
  }

  function renderOtherCategoryBar(otherItems) {
    const otherKeys = EmotionEngine.ALL_KEYS.filter((k) => k !== 'joy');
    const counts = { all: otherItems.length };
    otherKeys.forEach((k) => { counts[k] = 0; });
    otherItems.forEach((it) => { if (it.emotion && counts[it.emotion] !== undefined) counts[it.emotion]++; });

    wallCategoryBar.innerHTML = '';
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = `cat-chip ${currentWallCategory === 'all' ? 'active' : ''}`;
    allBtn.innerHTML = `<span>全部其他情绪</span><span class="cat-count">${counts.all}</span>`;
    allBtn.addEventListener('click', () => { currentWallCategory = 'all'; renderWallCards(otherItems, false); renderOtherCategoryBar(otherItems); });
    wallCategoryBar.appendChild(allBtn);

    otherKeys.forEach((key) => {
      const meta = EmotionEngine.EMOTION_META[key];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cat-chip ${currentWallCategory === key ? 'active' : ''}`;
      btn.innerHTML = `<span class="cat-dot" style="background:${meta.accent};"></span><span>${meta.name}</span><span class="cat-count">${counts[key]}</span>`;
      btn.addEventListener('click', () => { currentWallCategory = key; renderWallCards(otherItems, false); renderOtherCategoryBar(otherItems); });
      wallCategoryBar.appendChild(btn);
    });
  }

  function renderWallCards(items, isJoySection) {
    const filtered = (!isJoySection && currentWallCategory !== 'all') ? items.filter((it) => it.emotion === currentWallCategory) : items;
    wallGrid.innerHTML = '';
    if (!filtered || filtered.length === 0) {
      wallGrid.innerHTML = `<div class="history-empty">${isJoySection ? '开心分享墙还没有内容，快分享今日份的快乐吧。' : '该情绪分类下还没有画作留言，去写下第一条吧。'}</div>`;
      return;
    }
    filtered.forEach((item) => {
      const card = document.createElement('div');
      card.className = `wall-card ${isJoySection ? 'joy-wall-card' : ''}`;
      const mediaHtml = item.thumb
        ? `<img class="wall-card-img" src="${item.thumb}" alt="画作缩略图" />`
        : `<div class="wall-card-placeholder" style="background: linear-gradient(135deg, ${item.accent || '#6ca0ff'}55, #181c2b);">${item.emotionLabel || '情绪'} · ${item.tplName || ''}</div>`;
      const hasReason = Boolean(item.reason && item.reason.trim());
      card.innerHTML = `
        ${mediaHtml}
        <div class="wall-card-body">
          <div class="wall-card-meta">
            <span class="wall-card-author"></span>
            <span style="color: ${item.accent || '#ffbe55'}; font-weight: 600;">● ${item.emotionLabel || ''}</span>
          </div>
          <div class="wall-card-sentence"></div>
          ${hasReason ? '<div class="wall-card-reason"></div>' : '<div class="wall-card-noreason">仅分享情绪画作与原句，未附额外留言</div>'}
          <div class="wall-card-footer">
            <span>${item.time || ''}</span>
            ${currentWallTab === 'public' ? `<button class="like-btn" type="button" title="送出一份温暖鼓励">♡ <span>${item.likes || 0}</span></button>` : '<span>仅自己可见</span>'}
          </div>
        </div>
      `;
      card.querySelector('.wall-card-author').textContent = item.author || '匿名旅人';
      card.querySelector('.wall-card-sentence').textContent = `“${item.sentence || ''}”`;
      if (hasReason) card.querySelector('.wall-card-reason').textContent = item.reason;
      const likeBtn = card.querySelector('.like-btn');
      if (likeBtn) {
        likeBtn.addEventListener('click', async () => {
          const updated = await likePublicWallItem(item.id);
          const found = updated.find((x) => x.id === item.id);
          if (found) likeBtn.querySelector('span').textContent = found.likes;
          showToast('已送出一份温暖鼓励 ❤️', 1600);
        });
      }
      wallGrid.appendChild(card);
    });
  }

  async function renderWallView(tab = currentWallTab, major = currentWallMajor) {
    currentWallTab = tab;
    currentWallMajor = major;
    tabPublicWall.classList.toggle('active', tab === 'public');
    tabPrivateWall.classList.toggle('active', tab === 'private');
    majorJoyBtn.classList.toggle('active', major === 'joy');
    majorOtherBtn.classList.toggle('active', major === 'other');

    wallGrid.innerHTML = '<div class="history-empty">加载中...</div>';
    if (tab === 'public') {
      const b = await loadPublicBuckets();
      cachedJoyItems = b.joy; cachedOtherItems = b.other;
      wallSubtitle.textContent = major === 'joy'
        ? '开心分享墙 · 全网共享大家的好心情，愿这份快乐点亮你。'
        : '其他情绪墙 · 按 11 种细腻情绪分类存放，点一下爱心，送出一份暖意。';
    } else {
      const b = loadPrivateBuckets();
      cachedJoyItems = b.joy; cachedOtherItems = b.other;
      wallSubtitle.textContent = '我的私密留言同样按“开心”与“其他情绪”分开存放，仅自己可见。';
    }

    majorJoyCount.textContent = String(cachedJoyItems.length);
    majorOtherCount.textContent = String(cachedOtherItems.length);

    if (major === 'joy') {
      wallCategoryBar.classList.add('hidden');
      renderWallCards(cachedJoyItems, true);
    } else {
      wallCategoryBar.classList.remove('hidden');
      renderOtherCategoryBar(cachedOtherItems);
      renderWallCards(cachedOtherItems, false);
    }
  }

  // ===================== 写留言 / 开心分享 / 无留言直接分享 =====================
  function buildWallItem(reasonText, forceJoy = false) {
    const tpl = ArtCanvasEngine.getCurrentTemplate();
    const isJoy = forceJoy || latestEmotion.dominant === 'joy';
    return {
      id: `note-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      author: currentUser && !currentUser.isGuest ? currentUser.name : '匿名旅人',
      wallGroup: isJoy ? 'joy' : 'other',
      emotion: isJoy ? 'joy' : latestEmotion.dominant,
      emotionLabel: isJoy ? '开心' : latestEmotion.label,
      accent: isJoy ? EmotionEngine.EMOTION_META.joy.accent : latestEmotion.accent,
      tplName: tpl.cn,
      sentence: textInput.value.trim() || '一幅静谧的情绪画作',
      reason: (reasonText || '').trim(),
      likes: 0,
      time: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
      thumb: currentNoteThumb || captureCanvasThumb(320, 190)
    };
  }

  function openJoyShareModal() {
    joyReasonInput.value = '';
    currentNoteThumb = captureCanvasThumb(320, 190);
    joyThumbPreview.src = currentNoteThumb;
    const tpl = ArtCanvasEngine.getCurrentTemplate();
    joyShareBadge.textContent = `☀️ 开心 · ${tpl.cn}`;
    joyOriginSentence.textContent = textInput.value.trim() || '今天心情明朗又开心！';
    joyShareModal.classList.remove('hidden');
  }

  function openNoteModal() {
    if (latestEmotion.dominant === 'joy') { openJoyShareModal(); return; }
    noteError.classList.add('hidden');
    noteReasonInput.value = '';
    currentNoteThumb = captureCanvasThumb(320, 190);
    noteThumbPreview.src = currentNoteThumb;
    const tpl = ArtCanvasEngine.getCurrentTemplate();
    noteEmotionBadge.textContent = `${latestEmotion.label} · ${tpl.cn}`;
    noteEmotionBadge.style.color = latestEmotion.accent;
    noteOriginSentence.textContent = textInput.value.trim() || '当前情绪画作';
    noteModal.classList.remove('hidden');
  }

  async function quickShareCurrentRecordToWall() {
    currentNoteThumb = captureCanvasThumb(320, 190);
    const item = buildWallItem('', latestEmotion.dominant === 'joy');
    quickShareWallBtn.disabled = true;
    try {
      await postToPublicWall(item);
      const targetMajor = item.wallGroup === 'joy' ? 'joy' : 'other';
      showToast(`已将本次情绪记录与画作分享至「${targetMajor === 'joy' ? '☀️ 开心分享墙' : '🎭 其他情绪墙'}」📌`);
      currentWallTab = 'public';
      currentWallMajor = targetMajor;
      currentWallCategory = targetMajor === 'joy' ? 'all' : item.emotion;
      switchMainView('wall');
    } finally { quickShareWallBtn.disabled = false; }
  }

  // ===================== 温暖“变开心”指南（5 套背景 + 40 条建议 + 限选 2 件） =====================
  function applyHappyScene(idx) {
    const scene = HappyGuide.getScene(idx);
    happySceneIdx = scene.index;
    happySceneSvg.innerHTML = scene.svg;
    switchHappySceneBtn.textContent = `🎨 ${scene.name} (${scene.index + 1}/${scene.total})`;
  }

  function updateAddTodosBtnText() {
    addSelectedTodosBtn.textContent = `📌 加入心情小事 (${selectedTipIndices.size}/${MAX_SELECT_TIPS})`;
  }

  function renderHappyTipsBatch(pageIdx) {
    const pageSize = 4;
    const totalPages = Math.max(1, Math.ceil(currentEmotionAllTips.length / pageSize));
    currentTipPage = ((pageIdx % totalPages) + totalPages) % totalPages;
    currentHappyTips = currentEmotionAllTips.slice(currentTipPage * pageSize, currentTipPage * pageSize + pageSize);
    selectedTipIndices = new Set();
    happyLimitNotice.classList.add('hidden');
    refreshTipsBtn.textContent = `🔄 换一批建议 (${currentTipPage + 1}/${totalPages})`;
    updateAddTodosBtnText();

    happyTipsList.innerHTML = '';
    currentHappyTips.forEach((tip, idx) => {
      const card = document.createElement('div');
      card.className = 'happy-tip-item selectable';
      card.innerHTML = `<span class="happy-tip-check"></span><div class="happy-tip-icon">${tip.icon}</div><div class="happy-tip-content"><h3></h3><p></p></div>`;
      card.querySelector('h3').textContent = tip.name;
      card.querySelector('p').textContent = tip.desc;
      card.addEventListener('click', () => {
        if (selectedTipIndices.has(idx)) {
          selectedTipIndices.delete(idx);
          card.classList.remove('selected');
          card.querySelector('.happy-tip-check').textContent = '';
          happyLimitNotice.classList.add('hidden');
        } else {
          if (selectedTipIndices.size >= MAX_SELECT_TIPS) {
            const msg = `💡 一次最多只能选择 ${MAX_SELECT_TIPS} 件待办小事哦，先完成这两件再慢慢来吧！`;
            happyLimitNotice.textContent = msg;
            happyLimitNotice.classList.remove('hidden');
            showToast(msg, 3200);
            return;
          }
          selectedTipIndices.add(idx);
          card.classList.add('selected');
          card.querySelector('.happy-tip-check').textContent = '✓';
          happyLimitNotice.classList.add('hidden');
        }
        updateAddTodosBtnText();
      });
      happyTipsList.appendChild(card);
    });
  }

  function openHappyModal() {
    const dom = latestEmotion?.dominant || 'sad';
    sourceEmotionForReminder = dom;
    const guide = HappyGuide.getGuide(dom);
    applyHappyScene(happySceneIdx);
    happySceneIdx = (happySceneIdx + 1) % HappyGuide.SCENE_COUNT;
    happyEmotionTag.textContent = `☀️ 针对「${latestEmotion?.label || '此刻情绪'}」的暖心指南`;
    happyTitle.textContent = guide.title;
    happyEmpathy.textContent = guide.empathy;
    currentEmotionAllTips = guide.allTips || guide.tips || [];
    renderHappyTipsBatch(0);
    happyModal.classList.remove('hidden');
  }

  function returnToCanvasWithJoyTransition({ playJoyMusic = false } = {}) {
    happyModal.classList.add('hidden');
    happyPromptBanner.classList.add('hidden');
    showWarmReminder(sourceEmotionForReminder, 9500);
    const joyMeta = EmotionEngine.EMOTION_META.joy;
    const joyResult = { ...latestEmotion, dominant: 'joy', label: joyMeta.name, en: joyMeta.en, desc: joyMeta.desc, accent: joyMeta.accent };
    if (playJoyMusic) { MelodyEngine.unlock(); MelodyEngine.start(joyResult); }
    ArtCanvasEngine.transitionToJoy(2800, () => {
      latestEmotion = joyResult;
      manualEmotionSelect.value = 'joy';
      dominantEmotion.textContent = joyResult.label;
      dominantEmotion.style.color = joyResult.accent;
      const st = ArtCanvasEngine.getArtStyle();
      const tpl = ArtCanvasEngine.getCurrentTemplate();
      dominantDesc.textContent = `${st.cn} · ${tpl.cn}`;
      brandDot.style.background = joyResult.accent;
      brandDot.style.boxShadow = `0 0 14px ${joyResult.accent}`;
      musicInfo.textContent = `调式：${MelodyEngine.setEmotion(joyResult)}`;
    });
  }

  // ===================== 分享链接 =====================
  function copyShareLink() {
    const text = textInput.value.trim();
    const state = ArtCanvasEngine.getState();
    const url = new URL(window.location.href);
    url.search = '';
    if (text) url.searchParams.set('text', text);
    url.searchParams.set('style', state.artStyle);
    url.searchParams.set('dream', String(state.dreamIndex));
    url.searchParams.set('tpl', String(state.templateIndex));
    url.searchParams.set('seed', String(state.seed));
    if (currentUser && !currentUser.isGuest) url.searchParams.set('by', currentUser.name);

    const shareUrl = url.toString();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(() => showToast('已复制分享链接！好友打开即可欣赏并直接创作'))
        .catch(() => window.prompt('请复制下方分享链接：', shareUrl));
    } else window.prompt('请复制下方分享链接：', shareUrl);
  }

  // ===================== 画布、波形与情绪判断核心 =====================
  ArtCanvasEngine.init(artCanvas);

  function animateWave() {
    const isLightTheme = document.body.classList.contains('theme-light');
    MelodyEngine.drawSpectrum(spectrumCanvas, isLightTheme ? 'rgba(63, 103, 90, 0.72)' : 'rgba(226, 208, 176, 0.86)');
    if (isImmersive && immersiveWaveCanvas) {
      MelodyEngine.drawSpectrum(immersiveWaveCanvas, 'rgba(255, 232, 172, 0.95)');
    }
    requestAnimationFrame(animateWave);
  }
  animateWave();

  function renderTopBars(ranked) {
    topBarsBox.innerHTML = '';
    ranked.slice(0, 4).forEach((item) => {
      const pct = Math.max(1, Math.round(item.score * 100));
      const row = document.createElement('div');
      row.className = 'emotion-bar-item';
      row.innerHTML = `
        <div class="bar-label"><span>${item.name} · ${item.en}</span><span>${pct}%</span></div>
        <div class="bar-track"><div class="bar-fill" style="width: ${pct}%; background: ${item.accent};"></div></div>
      `;
      topBarsBox.appendChild(row);
    });
  }

  function applyEmotionResult(result, { recordHistory = true, keepState = false } = {}) {
    latestEmotion = result;
    ArtCanvasEngine.setEmotion(result, { keepComposition: keepState });

    const mInfo = MelodyEngine.setEmotion(result);
    musicInfo.textContent = `曲目：${mInfo}`;
    if (trackSelect) trackSelect.value = String(MelodyEngine.getCurrentTrack().index);
    manualEmotionSelect.value = result.dominant;

    renderTopBars(result.ranked);
    dominantEmotion.textContent = result.label;
    dominantEmotion.style.color = result.accent;
    const st = ArtCanvasEngine.getArtStyle();
    const tpl = ArtCanvasEngine.getCurrentTemplate();
    dominantDesc.textContent = `${st.cn} · ${tpl.cn}`;
    syncHeroReflection();
    brandDot.style.background = result.accent;
    brandDot.style.boxShadow = `0 0 14px ${result.accent}`;

    keywordsWrap.innerHTML = '';
    if (result.keywords && result.keywords.length > 0) {
      result.keywords.forEach((kw) => {
        const span = document.createElement('span');
        span.className = 'meta-tag';
        span.textContent = `# ${kw}`;
        keywordsWrap.appendChild(span);
      });
    } else {
      const span = document.createElement('span');
      span.className = 'meta-tag';
      span.textContent = '本机语义特征映射';
      keywordsWrap.appendChild(span);
    }

    engineBadge.textContent = result.source === 'llm' ? '外部大模型 API' : result.source === 'manual' ? '情绪自主校正' : '本机隐私分析';
    if (recordHistory && textInput.value.trim()) pushHistory(textInput.value.trim(), result);

    syncMoodBanner(result.dominant);
    if (isImmersive) syncImmersiveContent();
  }

  MelodyEngine.subscribe((playing, infoText, trackIdx) => {
    musicInfo.textContent = `曲目：${infoText}`;
    if (trackSelect && typeof trackIdx === 'number') trackSelect.value = String(trackIdx);
    playMelodyBtn.textContent = playing ? '■ 停止音乐' : '▶ 播放音乐';
    playMelodyBtn.classList.toggle('playing', playing);
    if (immersivePlayBtn) immersivePlayBtn.textContent = playing ? '■ 停止音乐' : '▶ 播放音乐';
    if (isImmersive) syncImmersiveContent();
  });

  async function runAnalysis({ autoPlay = false } = {}) {
    const text = textInput.value.trim();
    if (!text) { showToast('请先输入一整句话，再按回车键生成'); return; }
    const cfg = EmotionEngine.getSavedConfig();
    if (cfg.mode !== 'llm' || !cfg.endpoint || !cfg.apiKey) {
      // 本地模式完全同步执行，确保 audio.play() 在同一用户点击/按键调用栈中触发，绝不被浏览器拦截
      const result = EmotionEngine.analyzeLocal(text);
      applyEmotionResult(result, { recordHistory: true });
      if (autoPlay) MelodyEngine.start(result);
      return;
    }
    const result = await EmotionEngine.analyze(text);
    applyEmotionResult(result, { recordHistory: true });
    if (autoPlay) MelodyEngine.start(result);
  }

  // ===================== 事件绑定 =====================
  textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      MelodyEngine.unlock();
      runAnalysis({ autoPlay: true });
    }
  });

  // 情绪自主选择校正（保留文字，只改情绪、画作与旋律）
  manualEmotionSelect.addEventListener('change', (e) => {
    const chosenKey = e.target.value;
    const res = EmotionEngine.buildManualResult(chosenKey, textInput.value.trim());
    applyEmotionResult(res, { recordHistory: true });
    MelodyEngine.unlock();
    MelodyEngine.start(res);
    showToast(`已自主调整心情为「${res.label}」🎯`);
  });

  playMelodyBtn.addEventListener('click', () => MelodyEngine.toggle(latestEmotion));
  if (trackSelect) {
    trackSelect.addEventListener('change', (e) => {
      MelodyEngine.selectTrack(Number(e.target.value));
      showToast(`正在播放：${MelodyEngine.getCurrentTrack().title} 🎵`, 1600);
    });
  }
  if (nextTrackBtn) {
    nextTrackBtn.addEventListener('click', () => {
      const tr = MelodyEngine.nextTrack();
      showToast(`已切换曲目：${tr.title} 🎵`, 1600);
    });
  }
  volumeSlider.addEventListener('input', (e) => MelodyEngine.setVolume(Number(e.target.value) / 100));

  regenerateArtBtn.addEventListener('click', () => {
    const tpl = ArtCanvasEngine.regenerate();
    const st = ArtCanvasEngine.getArtStyle();
    dominantDesc.textContent = `${st.cn} · ${tpl.cn}`;
  });
  downloadArtBtn.addEventListener('click', () => { ArtCanvasEngine.exportPNG(); showToast('已下载高清原画 PNG ⬇'); });
  postcardBtn.addEventListener('click', () => {
    ArtCanvasEngine.exportPostcard({
      text: textInput.value.trim(),
      emotionLabel: latestEmotion.label,
      author: currentUser && !currentUser.isGuest ? currentUser.name : ''
    });
    showToast('已生成并下载「文字心情明信片」📮');
  });
  favoriteBtn.addEventListener('click', () => {
    const state = ArtCanvasEngine.getState();
    const tpl = ArtCanvasEngine.getCurrentTemplate();
    const st = ArtCanvasEngine.getArtStyle();
    addFavorite({
      id: `fav-${Date.now()}`,
      title: `${st.cn} · ${tpl.cn}`,
      text: textInput.value.trim() || '静谧的心情画作',
      dominant: latestEmotion.dominant,
      label: latestEmotion.label,
      accent: latestEmotion.accent,
      artStyle: state.artStyle,
      dreamIndex: state.dreamIndex,
      templateIndex: state.templateIndex,
      seed: state.seed,
      tplName: tpl.cn,
      thumb: captureCanvasThumb(260, 150),
      time: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    });
    showToast('已收藏到「我的 → ⭐ 我的收藏」');
  });

  document.querySelectorAll('.preset-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      MelodyEngine.unlock();
      textInput.value = btn.dataset.text || '';
      runAnalysis({ autoPlay: true });
    });
  });

  let uiHidden = false;
  toggleUiBtn.addEventListener('click', () => {
    uiHidden = !uiHidden;
    studioPanel.classList.toggle('ui-hidden', uiHidden);
    document.body.classList.toggle('studio-expanded', studioExpanded && !uiHidden);
    toggleUiText.textContent = uiHidden ? '显示控制栏' : '纯净观赏';
  });

  // 默认只留一条可书写的浮层，心绪光谱与分享操作按需展开。
  let studioExpanded = false;
  if (studioMoreBtn) {
    studioMoreBtn.addEventListener('click', () => {
      studioExpanded = !studioExpanded;
      studioPanel.classList.toggle('is-expanded', studioExpanded);
      document.body.classList.toggle('studio-expanded', studioExpanded && !uiHidden);
      studioMoreBtn.setAttribute('aria-expanded', String(studioExpanded));
      if (studioMoreText) studioMoreText.textContent = studioExpanded ? '收起 · 心绪与分享' : '展开 · 心绪与分享';
    });
  }

  // 留言墙 & 写留言事件
  tabPublicWall.addEventListener('click', () => { currentWallCategory = 'all'; renderWallView('public', currentWallMajor); });
  tabPrivateWall.addEventListener('click', () => { currentWallCategory = 'all'; renderWallView('private', currentWallMajor); });
  majorJoyBtn.addEventListener('click', () => { currentWallCategory = 'all'; renderWallView(currentWallTab, 'joy'); });
  majorOtherBtn.addEventListener('click', () => { currentWallCategory = 'all'; renderWallView(currentWallTab, 'other'); });

  leaveNoteBtn.addEventListener('click', openNoteModal);
  quickShareWallBtn.addEventListener('click', quickShareCurrentRecordToWall);
  featureGuideBtn.addEventListener('click', () => guideModal.classList.remove('hidden'));
  closeGuideBtn.addEventListener('click', () => guideModal.classList.add('hidden'));
  guideGotItBtn.addEventListener('click', () => guideModal.classList.add('hidden'));
  guideModal.addEventListener('click', (e) => { if (e.target === guideModal) guideModal.classList.add('hidden'); });
  wallWriteBtn.addEventListener('click', openNoteModal);
  closeNoteBtn.addEventListener('click', () => noteModal.classList.add('hidden'));
  noteModal.addEventListener('click', (e) => { if (e.target === noteModal) noteModal.classList.add('hidden'); });

  savePrivateNoteBtn.addEventListener('click', () => {
    const item = buildWallItem(noteReasonInput.value, false);
    savePrivateNote(item);
    noteModal.classList.add('hidden');
    showToast('已私密保存 🔒');
  });
  postPublicWallBtn.addEventListener('click', async () => {
    const item = buildWallItem(noteReasonInput.value, false);
    postPublicWallBtn.disabled = true;
    try {
      await postToPublicWall(item);
      noteModal.classList.add('hidden');
      showToast('已粘贴至「🎭 其他情绪墙」📌');
      currentWallTab = 'public'; currentWallMajor = 'other'; currentWallCategory = item.emotion;
      switchMainView('wall');
    } finally { postPublicWallBtn.disabled = false; }
  });

  joyShareBanner.addEventListener('click', openJoyShareModal);
  closeJoyShareBtn.addEventListener('click', () => joyShareModal.classList.add('hidden'));
  joyShareModal.addEventListener('click', (e) => { if (e.target === joyShareModal) joyShareModal.classList.add('hidden'); });
  joySavePrivateBtn.addEventListener('click', () => {
    savePrivateNote(buildWallItem(joyReasonInput.value, true));
    joyShareModal.classList.add('hidden');
    showToast('已私密珍藏这份快乐 🔒');
  });
  joyPostPublicBtn.addEventListener('click', async () => {
    const item = buildWallItem(joyReasonInput.value, true);
    joyPostPublicBtn.disabled = true;
    try {
      await postToPublicWall(item);
      joyShareModal.classList.add('hidden');
      showToast('已分享至「☀️ 开心分享墙」✨');
      currentWallTab = 'public'; currentWallMajor = 'joy'; currentWallCategory = 'all';
      switchMainView('wall');
    } finally { joyPostPublicBtn.disabled = false; }
  });

  // 变开心指南与待办
  happyPromptBanner.addEventListener('click', openHappyModal);
  refreshTipsBtn.addEventListener('click', () => renderHappyTipsBatch(currentTipPage + 1));
  addSelectedTodosBtn.addEventListener('click', () => {
    if (selectedTipIndices.size === 0) { showToast('请先勾选至少 1 条建议哦', 2000); return; }
    const existing = loadTodos();
    const meta = EmotionEngine.EMOTION_META[sourceEmotionForReminder] || EmotionEngine.EMOTION_META.sad;
    const nowStr = new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    const cnt = selectedTipIndices.size;
    Array.from(selectedTipIndices).forEach((idx) => {
      const tip = currentHappyTips[idx];
      if (!tip) return;
      existing.unshift({ id: `todo-${Date.now()}-${idx}`, icon: tip.icon, name: tip.name, desc: tip.desc, emotion: sourceEmotionForReminder, emotionLabel: meta.name, accent: meta.accent, done: false, time: nowStr });
    });
    saveTodos(existing);
    selectedTipIndices.clear();
    happyTipsList.querySelectorAll('.happy-tip-item.selected').forEach((el) => { el.classList.remove('selected'); el.querySelector('.happy-tip-check').textContent = ''; });
    updateAddTodosBtnText();
    showToast(`已将 ${cnt} 件心情小事加入「我的 → 心情小事」✅`);
  });
  switchHappySceneBtn.addEventListener('click', () => { applyHappyScene(happySceneIdx); happySceneIdx = (happySceneIdx + 1) % HappyGuide.SCENE_COUNT; });
  closeHappyBtn.addEventListener('click', () => returnToCanvasWithJoyTransition({ playJoyMusic: false }));
  happyAckBtn.addEventListener('click', () => returnToCanvasWithJoyTransition({ playJoyMusic: false }));
  happyModal.addEventListener('click', (e) => { if (e.target === happyModal) returnToCanvasWithJoyTransition({ playJoyMusic: false }); });
  switchToJoyBtn.addEventListener('click', () => returnToCanvasWithJoyTransition({ playJoyMusic: true }));
  closeReminderBtn.addEventListener('click', () => warmReminderToast.classList.add('hidden'));

  // 「我的」4 大板块切换与操作
  mineTabTodo.addEventListener('click', () => switchMineTab('todo'));
  mineTabRecords.addEventListener('click', () => switchMineTab('records'));
  mineTabFavs.addEventListener('click', () => switchMineTab('favs'));
  mineTabNotes.addEventListener('click', () => switchMineTab('notes'));
  clearDoneTodosBtn.addEventListener('click', () => { saveTodos(loadTodos().filter((t) => !t.done)); renderMineTodos(); showToast('已清空已完成事件', 1500); });
  clearHistoryBtn.addEventListener('click', () => { saveHistoryList([]); renderMineView(); showToast('已清空创作历史'); });

  // 分享、登录与 API 设置
  shareBtn.addEventListener('click', copyShareLink);
  userAuthBtn.addEventListener('click', () => openAuthModal(null));
  mineSwitchAuthBtn.addEventListener('click', () => openAuthModal(null));
  closeAuthBtn.addEventListener('click', () => authModal.classList.add('hidden'));
  authModal.addEventListener('click', (e) => { if (e.target === authModal) authModal.classList.add('hidden'); });
  submitAuthBtn.addEventListener('click', handleLoginSubmit);
  authPassword.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) handleLoginSubmit(); });
  guestLoginBtn.addEventListener('click', () => { setSession(null); authModal.classList.add('hidden'); showToast('已进入游客自由创作模式'); });
  logoutBtn.addEventListener('click', () => { setSession(null); authModal.classList.add('hidden'); showToast('已退出登录'); });

  function syncModalFields() {
    const cfg = EmotionEngine.getSavedConfig();
    apiMode.value = cfg.mode || 'local';
    apiEndpoint.value = cfg.endpoint || '';
    apiModel.value = cfg.model || '';
    apiKey.value = cfg.apiKey || '';
    llmFields.classList.toggle('hidden', apiMode.value !== 'llm');
  }
  apiMode.addEventListener('change', () => llmFields.classList.toggle('hidden', apiMode.value !== 'llm'));
  mineApiConfigBtn.addEventListener('click', () => { syncModalFields(); apiModal.classList.remove('hidden'); });
  closeModalBtn.addEventListener('click', () => apiModal.classList.add('hidden'));
  apiModal.addEventListener('click', (e) => { if (e.target === apiModal) apiModal.classList.add('hidden'); });
  saveApiBtn.addEventListener('click', () => {
    EmotionEngine.saveConfig({ mode: apiMode.value, endpoint: apiEndpoint.value.trim(), model: apiModel.value.trim(), apiKey: apiKey.value.trim() });
    syncModalFields(); apiModal.classList.add('hidden'); showToast('AI 引擎设置已保存');
  });
  syncModalFields();

  // ===================== 初始化（不再强制弹出登录框，游客打开即可直接创作！） =====================
  setSession(loadSession());

  const params = new URLSearchParams(window.location.search);
  const sharedText = params.get('text');
  const sharedStyle = params.get('style');
  const sharedDream = params.get('dream');
  const sharedTpl = params.get('tpl');
  const sharedSeed = params.get('seed');
  const sharedBy = params.get('by');

  const initText = sharedText || '晚风轻拂湖面，此刻心如止水，只觉得岁月静好、内心安宁。';
  textInput.value = initText;
  applyEmotionResult(EmotionEngine.analyzeLocal(initText), { recordHistory: false });

  if (sharedStyle || sharedDream !== null || sharedTpl !== null || sharedSeed !== null) {
    ArtCanvasEngine.setState({
      artStyle: sharedStyle || undefined,
      dreamIndex: sharedDream !== null ? Number(sharedDream) : undefined,
      templateIndex: sharedTpl !== null ? Number(sharedTpl) : undefined,
      seed: sharedSeed !== null ? Number(sharedSeed) : undefined
    });
    syncStylePills(ArtCanvasEngine.getArtStyle().id);
    const st = ArtCanvasEngine.getArtStyle();
    const tpl = ArtCanvasEngine.getCurrentTemplate();
    dominantDesc.textContent = `${st.cn} · ${tpl.cn}`;
  }
  if (sharedBy) sharedBanner.textContent = `✨ 正在欣赏「${sharedBy}」分享的情绪画作`;
});
