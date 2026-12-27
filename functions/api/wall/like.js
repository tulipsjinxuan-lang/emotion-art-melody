/**
 * Cloudflare Pages Function：公开留言墙点赞 API (/api/wall/like)
 */

const WALL_KEY = 'public_wall_items_v1';

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*'
    }
  });
}

export async function onRequestPost({ request, env }) {
  try {
    const { id } = await request.json();
    if (!env || !env.WALL_KV) {
      return jsonResp({ ok: false, error: 'WALL_KV 未绑定' }, 503);
    }
    const raw = await env.WALL_KV.get(WALL_KEY);
    const list = raw ? JSON.parse(raw) : [];
    for (const item of list) {
      if (item.id === id) {
        item.likes = (Number(item.likes) || 0) + 1;
      }
    }
    await env.WALL_KV.put(WALL_KEY, JSON.stringify(list));
    return jsonResp({ ok: true, items: list });
  } catch (err) {
    return jsonResp({ ok: false, error: err.message }, 400);
  }
}
