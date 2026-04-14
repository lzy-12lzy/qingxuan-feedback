import { Redis } from '@upstash/redis/edge';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export default async function handler(request) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { headers });
  }

  if (request.method === 'GET') {
    try {
      const list = await redis.lrange('feedbacks', 0, -1);
      const parsedList = list.map(item => JSON.parse(item));
      return new Response(JSON.stringify(parsedList), { headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: 'Failed to fetch feedbacks' }), { status: 500, headers });
    }
  }

  if (request.method === 'POST') {
    try {
      const data = await request.json();
      await redis.lpush('feedbacks', JSON.stringify(data));
      return new Response(JSON.stringify({ success: true }), { headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: 'Failed to save feedback' }), { status: 500, headers });
    }
  }

  return new Response('Not Found', { status: 404, headers });
}
