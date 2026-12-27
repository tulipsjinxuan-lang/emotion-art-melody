/**
 * Cloudflare Worker：全网跨设备共享公开留言墙云端 API
 * 绑定 KV Namespace: WALL_KV
 * 支持接口：
 * - GET  /api/wall       获取全网公开留言列表（按时间倒序）
 * - POST /api/wall       新增一条公开留言（自动支持开心墙与其它情绪墙分类）
 * - POST /api/wall/like  为指定留言点赞 +1
 */

const WALL_KEY = 'public_wall_items_v2';

const DEFAULT_ITEMS = [
  {
    id: 'demo-joy-1',
    author: '晨曦微风',
    wallGroup: 'joy',
    emotion: 'joy',
    emotionLabel: '开心',
    accent: '#ffbe55',
    tplName: '桌畔花瓶静物',
    sentence: '清晨的阳光洒在窗台上，微风轻拂，今天一切都太美好了，忍不住想笑！',
    reason: '完成了期待已久的小项目，窗外正好出了大太阳，奖励自己一杯冰拿铁！',
    likes: 5,
    time: '精选示范',
    thumb: ''
  },
  {
    id: 'demo-sad-1',
    author: '林间听雨',
    wallGroup: 'other',
    emotion: 'sad',
    emotionLabel: '忧伤',
    accent: '#6ca0ff',
    tplName: '立体吉他静物',
    sentence: '窗外下着细雨，空荡荡的房间里只剩下回忆，心里说不出的失落与孤单……',
    reason: '刚搬到新城市，雨天一个人待在房间里，突然很想念家里的热汤和老朋友。',
    likes: 3,
    time: '精选示范',
    thumb: ''
  },
  {
    id: 'demo-confused-1',
    author: '星河漫步',
    wallGroup: 'other',
    emotion: 'confused',
    emotionLabel: '迷茫',
    accent: '#a799ff',
    tplName: '飞鸟与日月',
    sentence: '站在人生的十字路口，四周满是迷雾，心里很迷茫，不知道该何去何从……',
    reason: '临近毕业，在考研和直接工作之间犹豫不决，希望这幅画能帮我理清思绪。',
    likes: 2,
    time: '精选示范',
    thumb: ''
  }
];

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
}

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders()
    }
  });
}

async function readWall(env) {
  if (!env || !env.WALL_KV) return [...DEFAULT_ITEMS];
  const raw = await env.WALL_KV.get(WALL_KEY);
  if (!raw) {
    await env.WALL_KV.put(WALL_KEY, JSON.stringify(DEFAULT_ITEMS));
    return [...DEFAULT_ITEMS];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_ITEMS];
  } catch {
    return [...DEFAULT_ITEMS];
  }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/' || path === '/health') {
      return jsonResp({ ok: true, service: 'emotion-wall-api', kvBound: Boolean(env && env.WALL_KV) });
    }

    if (path === '/api/wall' && request.method === 'GET') {
      const items = await readWall(env);
      return jsonResp({ ok: true, cloud: Boolean(env && env.WALL_KV), items });
    }

    if (path === '/api/wall' && request.method === 'POST') {
      try {
        const item = await request.json();
        const list = await readWall(env);
        list.unshift(item);
        const trimmed = list.slice(0, 100);
        if (env && env.WALL_KV) {
          await env.WALL_KV.put(WALL_KEY, JSON.stringify(trimmed));
        }
        return jsonResp({ ok: true, cloud: Boolean(env && env.WALL_KV), items: trimmed });
      } catch (err) {
        return jsonResp({ ok: false, error: err.message }, 400);
      }
    }

    if (path === '/api/wall/like' && request.method === 'POST') {
      try {
        const { id } = await request.json();
        const list = await readWall(env);
        for (const it of list) {
          if (it.id === id) {
            it.likes = (Number(it.likes) || 0) + 1;
          }
        }
        if (env && env.WALL_KV) {
          await env.WALL_KV.put(WALL_KEY, JSON.stringify(list));
        }
        return jsonResp({ ok: true, cloud: Boolean(env && env.WALL_KV), items: list });
      } catch (err) {
        return jsonResp({ ok: false, error: err.message }, 400);
      }
    }

    return jsonResp({ ok: false, error: 'Not Found' }, 404);
  }
};
