/**
 * 情绪疗愈与“如何变得开心”温暖方法库
 * - 为全部 11 种情绪提供专属共情寄语、3 条小行动、以及“回到画布”专属温馨寄语（互不重复）
 * - 内置 5 套治愈卡通自然风景 SVG 背景（草地动物、向日葵热气球、樱花小溪、海湾海豚、童话蘑菇林）
 */

const HappyGuide = (() => {
  const GUIDES = {
    sad: {
      title: '给此刻有些忧伤的你',
      empathy: '难过的时候不需要强迫自己立刻笑出来，允许眼泪和低落存在，本身就是治愈的开始。',
      reminder: '🌧️ 雨总会停，云也会散开。以后感到低落时，记得给自己泡杯热茶、听首轻快的歌，你值得被温柔以待，愿明媚重新回到你身边。',
      tips: [
        { icon: '☕', name: '泡一杯温热的饮品', desc: '双手捧着温热的杯子，感受温度从掌心传到心里，给自己 5 分钟完全不被打扰的安静时光。' },
        { icon: '🌤️', name: '去窗边看看天空或绿植', desc: '把视线从眼前的思绪挪向远处，做 3 次慢吸慢呼，让自然光轻轻拥抱你。' },
        { icon: '🎵', name: '写下 1 件今天微小的好事', desc: '哪怕只是“中午的饭很好吃”或“风很舒服”，把注意力轻轻牵回微小的光亮上。' },
        { icon: '🍫', name: '吃一小块喜欢的甜食或水果', desc: '认真品尝一口甜甜的味道，让味蕾的小确幸温柔安抚此刻低落的心情。' }
      ]
    },
    tense: {
      title: '给正在紧绷与焦虑的你',
      empathy: '你已经很努力了，先松开紧皱的眉头和耸起的肩膀，天不会因为你休息 3 分钟就塌下来。',
      reminder: '🌬️ 慢慢来也没关系！下次神经紧绷时，先深呼吸三次、把大事拆成一小步，轻装上阵才能走得更远。',
      tips: [
        { icon: '🌬️', name: '4-7-8 放松呼吸法', desc: '用鼻子慢慢吸气 4 秒，轻屏呼吸 7 秒，再用嘴缓缓呼气 8 秒，重复 3 轮，心率会明显平复。' },
        { icon: '📝', name: '把焦虑拆成最小的一步', desc: '只写下“接下来 10 分钟我唯一要做的 1 件小事”，把大脑从对全局的担忧中解放出来。' },
        { icon: '🚶', name: '起身伸个大懒腰', desc: '站起来活动一下脖颈和手腕，喝一口温水，身体的舒展会直接向大脑发送“安全”信号。' },
        { icon: '🎧', name: '闭眼听 3 分钟白噪音或轻音乐', desc: '暂时放下待办和消息提醒，让雨声或柔和钢琴声替你按下大脑的“降速键”。' }
      ]
    },
    confused: {
      title: '给站在迷雾中有些迷茫的你',
      empathy: '迷茫说明你正在认真思考未来、不愿随波逐流。雾气总会散开，你不需要今天就把整条路都看清。',
      reminder: '🧭 找不到方向时不必慌张，先去吹吹风、做件喜欢的小事，走着走着，属于你的星光就会亮起来。',
      tips: [
        { icon: '🧭', name: '先走眼前看得见的 100 米', desc: '不必强求完美答案，选一个“哪怕试错了也能学到东西”的小方向，迈出轻盈的第一步。' },
        { icon: '💬', name: '和信任的朋友聊 10 分钟', desc: '把脑袋里打结的想法说出口，往往在讲述的过程中，答案自己就会浮现出来。' },
        { icon: '🌿', name: '换一个环境放空片刻', desc: '去楼下散散步或去喜欢的咖啡馆坐坐，新的空间会带来意想不到的灵感与松弛感。' },
        { icon: '🗂️', name: '整理一下书桌或桌面文件', desc: '花 5 分钟把眼前的小空间收拾整洁，外在秩序感会立刻帮你理清内心的头绪。' }
      ]
    },
    angry: {
      title: '给此刻满腔怒火的你',
      empathy: '生气说明你的边界和原则被触碰了，这份情绪完全合理。但别让别人的过错，持续消耗你宝贵的好心情。',
      reminder: '🍃 别拿别人的错惩罚自己呀！下次气不过的时候，转身去吃顿好吃的、听首喜欢的歌，把好心情牢牢留给自己。',
      tips: [
        { icon: '❄️', name: '物理降温 60 秒', desc: '去用凉水洗把脸或喝一杯冰水，离开让你火大的现场或屏幕 3 分钟，给理智留出回来的空间。' },
        { icon: '✍️', name: '把委屈和愤怒痛快写出来', desc: '在纸上或私密留言里尽情吐槽，把情绪从心里倒出来，写完后撕掉或封存，瞬间轻松一半。' },
        { icon: '🎧', name: '听一首节奏轻快的歌', desc: '用你最喜欢的音乐或运动释放掉多余的肾上腺素，把能量留给值得的人和事。' },
        { icon: '🏃', name: '快走 10 分钟或做 15 次深蹲', desc: '把胸口积攒的怒气通过身体舒展和微微出汗痛快排解出去，整个人会畅快许多。' }
      ]
    },
    fear: {
      title: '给此刻感到不安与害怕的你',
      empathy: '害怕是大脑保护你的本能，此刻的你其实是安全的。把呼吸放慢，你比自己想象得更有力量。',
      reminder: '🏮 别怕，你比想象中更勇敢！以后感到不安时，打开一盏暖灯、联系让你安心的人，黑夜终会迎来温柔的晨光。',
      tips: [
        { icon: '🖐️', name: '5-4-3-2-1 感官着陆法', desc: '环顾四周，说出 5 个看到的东西、4 个摸到的触感、3 种听到的声音，把思绪拉回安稳的当下。' },
        { icon: '💡', name: '打开一盏温暖的灯', desc: '明亮暖黄的光线或熟悉的香气能迅速安抚神经，也可以抱一抱枕头或毛毯获得包裹感。' },
        { icon: '🤝', name: '发一条消息给安心的人', desc: '告诉家人或朋友你现在有点怕，简单的几句闲聊就能驱散大部分孤独与不安。' },
        { icon: '🎬', name: '看一段轻松治愈的搞笑短片', desc: '用温暖熟悉的画面或可爱宠物视频转移注意力，让紧绷的神经彻底放松下来。' }
      ]
    },
    jealous: {
      title: '给心里有点发酸的你',
      empathy: '羡慕与嫉妒其实藏着你内心真正的渴望——它在悄悄告诉你，你也同样值得拥有闪闪发光的生活。',
      reminder: '🌱 每朵花都有自己的花期！下次心里发酸时，把目光拉回自己身上，去享受属于你的小确幸与光芒吧。',
      tips: [
        { icon: '🌱', name: '把“羡慕”翻译成“灵感”', desc: '问问自己：“对方身上让我眼红的那一点，我能不能也抽出 15 分钟去尝试？”把酸涩变成成长动力。' },
        { icon: '🌟', name: '列出 3 件你独有的闪光点', desc: '每个人都有自己的花期，回想你过去克服的困难与收到的夸奖，看见自己本来的光芒。' },
        { icon: '📵', name: '暂时关闭社交媒体 1 小时', desc: '别人展示的只是高光切片，放下手机去做一件让你沉浸其中的小事，快乐马上回来。' },
        { icon: '🎁', name: '给自己安排一件小奖励', desc: '买一杯喜欢的饮品或留半小时做自己的爱好，把注意力稳稳收回滋养自己身上。' }
      ]
    },
    shame: {
      title: '给此刻有些尴尬或自责的你',
      empathy: '每个人都会有出丑、说错话或不够完美的瞬间，其实大家都在忙着关注自己，没有人在意你以为的“大失误”。',
      reminder: '🫂 谁都有小迷糊的时刻，笑一笑就翻篇啦！以后遇到尴尬别再反复苛责自己，温柔接纳不完美的自己最可爱。',
      tips: [
        { icon: '🫂', name: '像安慰最好的朋友那样安慰自己', desc: '如果是好朋友遇到这件事，你会温柔地说“没关系，谁都会这样”，现在把这句话送给自己。' },
        { icon: '😂', name: '用幽默轻轻化解', desc: '试想一年后再回忆今天，这大概率只是一个好笑的小插曲，笑一笑就让它过去吧。' },
        { icon: '🌈', name: '做一件小小的善举或自我奖励', desc: '买一颗喜欢的糖或夸奖自己今天的勇敢，你不需要完美，也依然值得被温柔相待。' },
        { icon: '🚿', name: '洗把热水脸或换身舒服的衣服', desc: '用清爽的身体仪式感给刚才的小尴尬画上句号，告诉自己“这一页已经翻过去啦”。' }
      ]
    },
    disgust: {
      title: '给感到反感与不适的你',
      empathy: '远离让你感到不舒服的人和事，是保护内心清澈的智慧。你完全有权利对消耗你的一切说“不”。',
      reminder: '🫧 远离消耗你的一切，把世界留给清澈与美好！下次遇到糟心事直接转身，去看看可爱的事物洗洗眼睛吧。',
      tips: [
        { icon: '🧹', name: '立刻切换美好画面与气味', desc: '关闭令人倒胃口的内容，洗洗手、闻一闻清爽的柑橘或薄荷香，给感官来一次清新重启。' },
        { icon: '🎨', name: '看一点纯粹美好的事物', desc: '看看可爱的小动物、欣赏一幅明快的画作，把大脑的注意力重新装满清澈与美好。' },
        { icon: '🛡️', name: '在心里划一道清爽的边界', desc: '提醒自己：那是别人的课题，不值得占用我今天的好心情。' },
        { icon: '🍋', name: '喝一杯清爽的柠檬水或淡茶', desc: '用清冽甘甜的口感冲淡烦闷与反感，让身心瞬间恢复轻盈通透。' }
      ]
    },
    surprised: {
      title: '给刚刚受到震撼的你',
      empathy: '突如其来的变化让人心跳加速，无论是惊喜还是意外，先深呼吸一口，稳稳接住这份新鲜的能量！',
      reminder: '✨ 生活的意外插曲也是成长的彩蛋！稳住心跳，带着好奇与好心情去迎接接下来的精彩吧。',
      tips: [
        { icon: '✨', name: '记录下这份难得的瞬间', desc: '生活需要一点打破常规的波澜，把此刻的新奇感受写成一条画作留言珍藏起来。' },
        { icon: '🍵', name: '喝口水让心情慢慢沉淀', desc: '给自己两分钟平复惊喜或惊讶，以好奇和开放的心态迎接接下来的故事。' },
        { icon: '😊', name: '把这份有趣分享给朋友', desc: '快乐和惊奇在分享时会加倍，发个消息让懂你的人一起感叹吧！' },
        { icon: '🚶', name: '起身走动一分钟平复心跳', desc: '轻轻活动肩膀和手腕，把突如其来的兴奋或惊愕转化为平稳舒畅的好状态。' }
      ]
    },
    grateful: {
      title: '温暖与感激是最接近幸福的情绪',
      empathy: '懂得感恩的人，眼里总是带着光。你此刻的温暖，也会顺着善意回流到你身上。',
      reminder: '🌹 感谢生活里的每一束微光，愿你一直怀揣这份温暖与善意，把每一天都过得亮晶晶的！',
      tips: [
        { icon: '💌', name: '把这份感谢说给对方听', desc: '发一句真诚的“谢谢你”，对方收获温暖的同时，你的快乐也会翻倍。' },
        { icon: '📌', name: '把这份温暖贴上留言墙', desc: '把让你感动的小事分享到公开留言墙，也许正好能点亮另一位陌生人的今天。' },
        { icon: '☀️', name: '享受此刻明朗的好心情', desc: '放一段轻快的旋律，让这份温暖陪伴你一整天！' },
        { icon: '📓', name: '在手机备忘录记下这份善意', desc: '把今天被温暖到的细节留存下来，日后翻看依然会嘴角上扬。' }
      ]
    },
    joy: {
      title: '你此刻正闪耀着开心的光芒',
      empathy: '太棒了！愿你把这份明媚和轻盈好好珍藏，也愿它成为你未来能量满满的蓄水池。',
      reminder: '☀️ 保持这份明媚的好心情呀，愿今天的快乐像阳光一样长久陪伴着你！',
      tips: [
        { icon: '📸', name: '保存这幅专属的开心画作', desc: '点击“保存画作”或贴到留言墙，把今天的这份雀跃变成看得见的艺术品。' },
        { icon: '🎶', name: '随着大调旋律哼唱几句', desc: '让欢快的音乐与好心情共振，把快乐延续得更久一点。' },
        { icon: '🌻', name: '把好心情传递出去', desc: '给身边的人一个微笑或一句赞美，快乐是唯一越分享越多的宝藏。' },
        { icon: '🍨', name: '用一个小仪式庆祝今天的快乐', desc: '拍一张天空的照片或买一件小礼物，给今天这份好心情盖个纪念章。' }
      ]
    },
    calm: {
      title: '给此刻从容宁静的你',
      empathy: '平静是一种极其珍贵的力量。在快节奏的世界里，能拥有这样一段清澈、安稳的时光，本身就是一种幸福。',
      reminder: '🌿 愿这份清风般的平静常伴左右，不急不躁，自在地享受生活的每一缕微光。',
      tips: [
        { icon: '🍵', name: '慢慢泡一壶清茶听水声', desc: '感受茶叶舒展与氤氲香气，享受此刻不被打扰的安宁。' },
        { icon: '🌅', name: '去窗边看 5 分钟云朵缓慢移动', desc: '什么都不必急着想，让眼睛和心灵一起自由漂浮。' },
        { icon: '📖', name: '翻开一页纸质书慢慢读 10 分钟', desc: '在纸页摩挲的细微声响里，守住这份难得的静谧。' },
        { icon: '🎧', name: '开启沉浸模式听一首舒缓纯音乐', desc: '闭上眼睛跟着清澈的旋律，给身心做一次温柔充电。' }
      ]
    }
  };

  // 5 套风格各异的治愈卡通自然风景 SVG 背景
  const SCENES = [
    {
      name: '彩虹草地与萌宠',
      svg: `
      <defs>
        <linearGradient id="s1Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFE8B6"/><stop offset="55%" stop-color="#FFF6D8"/><stop offset="100%" stop-color="#DDF7C8"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#s1Sky)"/>
      <path d="M 220 650 A 500 400 0 0 1 1220 650" fill="none" stroke="#FF9AA2" stroke-width="20" opacity="0.45"/>
      <path d="M 240 650 A 480 380 0 0 1 1200 650" fill="none" stroke="#FFDAC1" stroke-width="20" opacity="0.5"/>
      <path d="M 260 650 A 460 360 0 0 1 1180 650" fill="none" stroke="#FFF1A8" stroke-width="20" opacity="0.55"/>
      <path d="M 280 650 A 440 340 0 0 1 1160 650" fill="none" stroke="#B5EAD7" stroke-width="20" opacity="0.48"/>
      <g transform="translate(330, 125)">
        <circle r="72" fill="#FFE07D" opacity="0.45"/><circle r="50" fill="#FFCA4B"/>
        <circle cx="-14" cy="-6" r="4" fill="#7A4419"/><circle cx="14" cy="-6" r="4" fill="#7A4419"/>
        <path d="M -11 8 Q 0 20 11 8" fill="none" stroke="#7A4419" stroke-width="4" stroke-linecap="round"/>
      </g>
      <g fill="#FFFFFF" opacity="0.92">
        <g transform="translate(520, 110)"><circle cx="0" cy="12" r="26"/><circle cx="28" cy="0" r="34"/><circle cx="60" cy="12" r="24"/><rect x="0" y="12" width="60" height="24" rx="12"/></g>
        <g transform="translate(960, 125)"><circle cx="0" cy="14" r="28"/><circle cx="32" cy="0" r="36"/><circle cx="66" cy="14" r="26"/><rect x="0" y="14" width="66" height="26" rx="13"/></g>
      </g>
      <g transform="translate(1080, 210)">
        <ellipse cx="0" cy="0" rx="24" ry="16" fill="#5BC0EB"/><circle cx="-20" cy="-7" r="13" fill="#5BC0EB"/>
        <polygon points="-32,-7 -44,-2 -32,2" fill="#FFAE42"/><circle cx="-23" cy="-10" r="2.5" fill="#1F2937"/>
        <path d="M -4 -7 Q 12 -30 28 -12 Q 12 -5 -4 -7 Z" fill="#3FA7D6"/>
      </g>
      <path d="M 0 655 Q 360 550 760 635 T 1440 605 L 1440 900 L 0 900 Z" fill="#9EE28C"/>
      <path d="M 0 715 Q 420 630 880 710 T 1440 680 L 1440 900 L 0 900 Z" fill="#74CF72"/>
      <g transform="translate(310, 565)">
        <rect x="-16" y="40" width="32" height="160" rx="14" fill="#9C6644"/>
        <circle cx="0" cy="-20" r="72" fill="#52B788"/><circle cx="-52" cy="18" r="52" fill="#40916C"/><circle cx="52" cy="20" r="54" fill="#6BCB77"/>
        <circle cx="-18" cy="-38" r="9" fill="#FF6B6B"/><circle cx="30" cy="-10" r="8" fill="#FFD166"/><circle cx="42" cy="30" r="9" fill="#FF6B6B"/>
      </g>
      <g transform="translate(1140, 550)">
        <rect x="-15" y="44" width="30" height="168" rx="13" fill="#8D5B4C"/>
        <circle cx="0" cy="-16" r="68" fill="#6BCB77"/><circle cx="-48" cy="22" r="48" fill="#52B788"/><circle cx="48" cy="22" r="50" fill="#74C69D"/>
        <circle cx="-20" cy="-24" r="9" fill="#FFD166"/><circle cx="24" cy="-2" r="8" fill="#FF8FA3"/>
      </g>
      <g transform="translate(350, 775)">
        <ellipse cx="-12" cy="-54" rx="10" ry="28" transform="rotate(-10 -12 -54)" fill="#FFF"/>
        <ellipse cx="12" cy="-54" rx="10" ry="28" transform="rotate(10 12 -54)" fill="#FFF"/>
        <ellipse cx="0" cy="16" rx="32" ry="26" fill="#FFF"/><circle cx="0" cy="-16" r="26" fill="#FFF"/>
        <circle cx="-9" cy="-20" r="3.2" fill="#3D2C2E"/><circle cx="9" cy="-20" r="3.2" fill="#3D2C2E"/>
        <path d="M -6 -7 Q 0 -1 6 -7" fill="none" stroke="#3D2C2E" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      <g transform="translate(1090, 780)">
        <path d="M 28 22 Q 62 8 52 -20" fill="none" stroke="#FFA94D" stroke-width="11" stroke-linecap="round"/>
        <ellipse cx="0" cy="16" rx="34" ry="26" fill="#FFA94D"/><circle cx="0" cy="-15" r="27" fill="#FFA94D"/>
        <polygon points="-25,-22 -21,-50 -4,-32" fill="#FFA94D"/><polygon points="25,-22 21,-50 4,-32" fill="#FFA94D"/>
        <path d="M -14 -19 Q -9 -25 -4 -19" fill="none" stroke="#4A2C18" stroke-width="3" stroke-linecap="round"/>
        <path d="M 4 -19 Q 9 -25 14 -19" fill="none" stroke="#4A2C18" stroke-width="3" stroke-linecap="round"/>
      </g>`
    },
    {
      name: '向日葵田园与热气球',
      svg: `
      <defs>
        <linearGradient id="s2Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#BDE7FF"/><stop offset="55%" stop-color="#FFF5D6"/><stop offset="100%" stop-color="#FFE6A7"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#s2Sky)"/>
      <!-- 彩色卡通热气球 -->
      <g transform="translate(335, 220)">
        <ellipse cx="0" cy="0" rx="54" ry="64" fill="#FF758F"/>
        <ellipse cx="0" cy="0" rx="28" ry="64" fill="#FFD166"/>
        <rect x="-14" y="76" width="28" height="22" rx="5" fill="#B07D62"/>
        <line x1="-18" y1="58" x2="-12" y2="76" stroke="#7F5539" stroke-width="2.5"/>
        <line x1="18" y1="58" x2="12" y2="76" stroke="#7F5539" stroke-width="2.5"/>
      </g>
      <g transform="translate(1110, 195) scale(0.82)">
        <ellipse cx="0" cy="0" rx="54" ry="64" fill="#4EA8DE"/>
        <ellipse cx="0" cy="0" rx="28" ry="64" fill="#A0E8AF"/>
        <rect x="-14" y="76" width="28" height="22" rx="5" fill="#B07D62"/>
        <line x1="-18" y1="58" x2="-12" y2="76" stroke="#7F5539" stroke-width="2.5"/>
        <line x1="18" y1="58" x2="12" y2="76" stroke="#7F5539" stroke-width="2.5"/>
      </g>
      <!-- 金色草坡 -->
      <path d="M 0 650 Q 400 570 840 645 T 1440 615 L 1440 900 L 0 900 Z" fill="#B5E48C"/>
      <path d="M 0 720 Q 460 655 960 725 T 1440 695 L 1440 900 L 0 900 Z" fill="#76C893"/>
      <!-- 盛开向日葵群 -->
      ${[280, 385, 1045, 1145].map((x, idx) => `
      <g transform="translate(${x}, ${idx % 2 === 0 ? 730 : 765})">
        <line x1="0" y1="0" x2="0" y2="115" stroke="#2D6A4F" stroke-width="8" stroke-linecap="round"/>
        <ellipse cx="-20" cy="52" rx="20" ry="10" transform="rotate(-25 -20 52)" fill="#40916C"/>
        <ellipse cx="20" cy="68" rx="20" ry="10" transform="rotate(25 20 68)" fill="#40916C"/>
        ${Array.from({ length: 10 }, (_, k) => `<ellipse cx="0" cy="-34" rx="11" ry="20" transform="rotate(${k * 36})" fill="#FFC300"/>`).join('')}
        <circle r="24" fill="#6F4E37"/>
        <circle cx="-7" cy="-4" r="3" fill="#FFF"/><circle cx="7" cy="-4" r="3" fill="#FFF"/>
        <path d="M -7 6 Q 0 13 7 6" fill="none" stroke="#FFF" stroke-width="2.6" stroke-linecap="round"/>
      </g>`).join('')}
      <!-- 蓬松小绵羊 -->
      <g transform="translate(495, 795)">
        <circle cx="-18" cy="0" r="22" fill="#FFF"/><circle cx="14" cy="-4" r="24" fill="#FFF"/>
        <circle cx="0" cy="-16" r="22" fill="#FFF"/><circle cx="28" cy="8" r="18" fill="#FFF"/>
        <circle cx="-36" cy="-4" r="16" fill="#4A3F35"/>
        <circle cx="-41" cy="-6" r="2.6" fill="#FFF"/>
        <rect x="-18" y="18" width="7" height="22" rx="3" fill="#4A3F35"/>
        <rect x="14" y="18" width="7" height="22" rx="3" fill="#4A3F35"/>
      </g>`
    },
    {
      name: '樱花小溪与游鸭',
      svg: `
      <defs>
        <linearGradient id="s3Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFD6E8"/><stop offset="55%" stop-color="#FFF0F5"/><stop offset="100%" stop-color="#E6F8E0"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#s3Sky)"/>
      <path d="M 0 645 Q 380 570 740 640 T 1440 610 L 1440 900 L 0 900 Z" fill="#A9E5A1"/>
      <!-- 碧蓝小溪 -->
      <path d="M 0 760 Q 420 700 840 770 T 1440 735 L 1440 900 L 0 900 Z" fill="#74C0FC"/>
      <path d="M 160 805 Q 320 790 480 808" fill="none" stroke="#E7F5FF" stroke-width="5" stroke-linecap="round" opacity="0.75"/>
      <path d="M 940 815 Q 1080 800 1220 818" fill="none" stroke="#E7F5FF" stroke-width="5" stroke-linecap="round" opacity="0.75"/>
      <!-- 左右粉嫩樱花树 -->
      <g transform="translate(300, 540)">
        <rect x="-16" y="45" width="32" height="175" rx="14" fill="#7F4F24"/>
        <circle cx="0" cy="-22" r="78" fill="#FFAFCC"/><circle cx="-58" cy="18" r="56" fill="#FFC8DD"/><circle cx="58" cy="18" r="58" fill="#FF8FAB"/>
      </g>
      <g transform="translate(1140, 535)">
        <rect x="-15" y="45" width="30" height="175" rx="14" fill="#7F4F24"/>
        <circle cx="0" cy="-20" r="74" fill="#FFC8DD"/><circle cx="-54" cy="20" r="54" fill="#FFAFCC"/><circle cx="54" cy="20" r="56" fill="#FF8FAB"/>
      </g>
      <!-- 飘落樱花花瓣 -->
      ${[[420,220],[480,340],[980,240],[1040,360],[360,410],[1120,420]].map(([x,y]) =>
        `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" transform="rotate(30 ${x} ${y})" fill="#FF8FAB" opacity="0.8"/>`
      ).join('')}
      <!-- 小黄鸭母子 -->
      <g transform="translate(375, 810)">
        <ellipse cx="0" cy="12" rx="34" ry="22" fill="#FFD43B"/>
        <circle cx="-24" cy="-10" r="18" fill="#FFD43B"/>
        <polygon points="-40,-10 -54,-5 -40,0" fill="#FF922B"/>
        <circle cx="-28" cy="-14" r="3" fill="#2B2D42"/>
      </g>
      <g transform="translate(445, 825) scale(0.62)">
        <ellipse cx="0" cy="12" rx="34" ry="22" fill="#FFE066"/>
        <circle cx="-24" cy="-10" r="18" fill="#FFE066"/>
        <polygon points="-40,-10 -54,-5 -40,0" fill="#FF922B"/>
        <circle cx="-28" cy="-14" r="3" fill="#2B2D42"/>
      </g>
      <!-- 荷叶与微笑小青蛙 -->
      <g transform="translate(1065, 815)">
        <ellipse cx="0" cy="18" rx="46" ry="14" fill="#52B788"/>
        <ellipse cx="0" cy="0" rx="24" ry="18" fill="#74C69D"/>
        <circle cx="-12" cy="-16" r="8" fill="#74C69D"/><circle cx="12" cy="-16" r="8" fill="#74C69D"/>
        <circle cx="-12" cy="-17" r="3.5" fill="#1B4332"/><circle cx="12" cy="-17" r="3.5" fill="#1B4332"/>
        <path d="M -9 0 Q 0 8 9 0" fill="none" stroke="#1B4332" stroke-width="2.6" stroke-linecap="round"/>
      </g>`
    },
    {
      name: '暖阳海湾与海豚',
      svg: `
      <defs>
        <linearGradient id="s4Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFE5B4"/><stop offset="52%" stop-color="#FFF2D6"/><stop offset="100%" stop-color="#B8E8FC"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#s4Sky)"/>
      <circle cx="1090" cy="155" r="56" fill="#FFD166"/>
      <!-- 大海与暖色沙滩 -->
      <rect x="0" y="610" width="1440" height="290" fill="#4EA8DE"/>
      <path d="M 0 745 Q 380 690 760 755 T 1440 720 L 1440 900 L 0 900 Z" fill="#FDE4B2"/>
      <!-- 左侧海湾灯塔 -->
      <g transform="translate(310, 560)">
        <polygon points="-24,110 24,110 14,-35 -14,-35" fill="#FFFFFF"/>
        <rect x="-19" y="15" width="38" height="24" fill="#FF6B6B"/>
        <rect x="-22" y="65" width="44" height="24" fill="#FF6B6B"/>
        <rect x="-18" y="-58" width="36" height="24" rx="4" fill="#FFD166"/>
        <polygon points="-24,-58 24,-58 0,-84" fill="#FF6B6B"/>
      </g>
      <!-- 跃出海面的可爱小海豚 -->
      <g transform="translate(1070, 675) rotate(-18)">
        <path d="M -52 15 Q -10 -48 56 -5 Q 25 8 10 24 Q -20 12 -52 15 Z" fill="#72EFDD"/>
        <circle cx="24" cy="-8" r="3.2" fill="#1D3557"/>
        <path d="M -50 14 L -68 2 L -62 24 Z" fill="#56CFE1"/>
      </g>
      <!-- 沙滩海星与小贝壳 -->
      <g transform="translate(385, 815)">
        <polygon points="0,-22 6,-6 22,-6 9,4 14,20 0,10 -14,20 -9,4 -22,-6 -6,-6" fill="#FF8FA3"/>
      </g>
      <g transform="translate(1095, 810)">
        <path d="M -22 10 A 22 22 0 0 1 22 10 Z" fill="#FFD166"/>
      </g>`
    },
    {
      name: '童话蘑菇林与小鹿',
      svg: `
      <defs>
        <linearGradient id="s5Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FCE3B4"/><stop offset="55%" stop-color="#FFF5D6"/><stop offset="100%" stop-color="#D8F3DC"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#s5Sky)"/>
      <path d="M 0 640 Q 380 560 760 640 T 1440 605 L 1440 900 L 0 900 Z" fill="#95D5B2"/>
      <path d="M 0 725 Q 420 660 880 725 T 1440 695 L 1440 900 L 0 900 Z" fill="#74C69D"/>
      <!-- 温暖林间星光点点 -->
      ${[[320,190],[410,270],[1030,210],[1120,290],[350,380],[1090,410]].map(([x,y]) =>
        `<circle cx="${x}" cy="${y}" r="8" fill="#FFE066" opacity="0.72"/>`
      ).join('')}
      <!-- 左侧童话红白蘑菇屋 -->
      <g transform="translate(335, 675)">
        <rect x="-34" y="10" width="68" height="72" rx="16" fill="#FFF8E7"/>
        <path d="M -14 82 L -14 44 A 14 14 0 0 1 14 44 L 14 82 Z" fill="#B07D62"/>
        <path d="M -68 20 A 68 58 0 0 1 68 20 Z" fill="#FF6B6B"/>
        <circle cx="-26" cy="-12" r="11" fill="#FFF"/><circle cx="22" cy="-18" r="13" fill="#FFF"/><circle cx="0" cy="-34" r="9" fill="#FFF"/>
      </g>
      <!-- 右侧温柔小梅花鹿 -->
      <g transform="translate(1110, 735)">
        <ellipse cx="0" cy="18" rx="38" ry="24" fill="#DDA15E"/>
        <circle cx="-8" cy="12" r="4" fill="#FFF8E7"/><circle cx="10" cy="16" r="4" fill="#FFF8E7"/><circle cx="2" cy="24" r="3.5" fill="#FFF8E7"/>
        <rect x="-24" y="34" width="8" height="32" rx="4" fill="#BC6C25"/>
        <rect x="16" y="34" width="8" height="32" rx="4" fill="#BC6C25"/>
        <rect x="-32" y="-22" width="16" height="42" rx="8" fill="#DDA15E"/>
        <circle cx="-26" cy="-32" r="20" fill="#DDA15E"/>
        <path d="M -32 -48 L -42 -68 M -20 -48 L -10 -68" stroke="#8D5B4C" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="-33" cy="-34" r="3" fill="#3D2C2E"/>
        <circle cx="-44" cy="-28" r="3.5" fill="#3D2C2E"/>
      </g>`
    }
  ];

  function getGuide(emotionKey) {
    const base = GUIDES[emotionKey] || GUIDES.sad;
    const allTips = (typeof EmotionTipsPool !== 'undefined' && EmotionTipsPool.getAllTips)
      ? EmotionTipsPool.getAllTips(emotionKey)
      : (base.tips || []);
    return {
      ...base,
      allTips,
      tips: allTips.slice(0, 4)
    };
  }

  function getScene(index) {
    const idx = ((index % SCENES.length) + SCENES.length) % SCENES.length;
    return { index: idx, total: SCENES.length, ...SCENES[idx] };
  }

  return {
    getGuide,
    getScene,
    SCENE_COUNT: SCENES.length
  };
})();
