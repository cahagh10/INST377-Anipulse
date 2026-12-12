const URL = `${process.env.SUPABASE_URL}/rest/v1/watchlists`;
const HEADERS = {
  apikey: process.env.SUPABASE_ANON_KEY,
  Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation'
};

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const r = await fetch(`${URL}?select=*&order=created_at.desc`, { headers: HEADERS });
      return res.status(200).json({ status: 'success', data: await r.json() });
    }

    if (req.method === 'POST') {
      const { anime_id, title, studio = 'Unknown', score = null, image_url = '', status = 'Plan to Watch', tags = '' } = req.body;
      const r = await fetch(URL, {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({ anime_id, title, studio, score, image_url, status, tags })
      });
      const data = await r.json();
      return res.status(201).json({ status: 'success', data: data[0] });
    }

    if (req.method === 'DELETE') {
      await fetch(`${URL}?id=eq.${encodeURIComponent(req.query.id)}`, { method: 'DELETE', headers: HEADERS });
      return res.status(200).json({ status: 'success' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}