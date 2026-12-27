/**
 * Cloudflare Pages Function：跨设备共享公开留言墙 API (/api/wall)
 * 在 Cloudflare Pages 项目设置中绑定名为 WALL_KV 的 KV 命名空间即可全网实时互通。
 */

const WALL_KEY = 'public_wall_items_v1';

const DEFAULT_ITEMS = [
  {
    id: 'demo-1',
    author: '林间听雨',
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
    id: 'demo-2',
    author: '星河漫步',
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

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*'
    }
  });
}

export async function onRequestGet({ env }) {
  if (!env || !env.WALL_KV) {
    return jsonResp({ items: DEFAULT_ITEMS, cloud: false });
  }
  const raw = await env.WALL_KV.get(WALL_KEY);
  const items = raw ? JSON.parse(raw) : DEFAULT_ITEMS;
  return jsonResp({ items, cloud: true });
}

export async function onRequestPost({ request, env }) {
  try {
    const item = await request.json();
    if (!env || !env.WALL_KV) {
      return jsonResp({ ok: false, error: 'WALL_KV 未绑定，已回退本地存储' }, 503);
    }
    const raw = await env.WALL_KV.get(WALL_KEY);
    const list = raw ? JSON.parse(raw) : [...DEFAULT_ITEMS];
    list.unshift(item);
    const trimmed = list.slice(0, 80);
    await env.WALL_KV.put(WALL_KEY, JSON.stringify(trimmed));
    return jsonResp({ ok: true, items: trimmed });
  } catch (err) {
    return jsonResp({ ok: false, error: err.message }, 400);
  }
}
