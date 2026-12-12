export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { q, genre, type = 'top', limit = 8 } = req.query;
    const url = (type === 'search' || q || genre)
      ? `https://api.jikan.moe/v4/anime?limit=${limit}&sfw=true${q ? `&q=${encodeURIComponent(q)}` : ''}${genre ? `&genres=${genre}` : ''}`
      : `https://api.jikan.moe/v4/top/anime?limit=${limit}&filter=airing`;

    const response = await fetch(url);
    const raw = await response.json();

    const data = (raw.data || []).map((a) => ({
      mal_id: a.mal_id,
      title: a.title_english || a.title,
      synopsis: a.synopsis ? a.synopsis.slice(0, 140) + '...' : 'No synopsis available.',
      image: a.images?.jpg?.large_image_url || '',
      score: a.score || 'N/A',
      season: a.season ? `${a.season.toUpperCase()} ${a.year || ''}` : 'Catalog',
      studios: a.studios?.map((s) => s.name) || ['Independent'],
      genres: a.genres?.map((g) => g.name) || [],
      url: a.url
    }));

    return res.status(200).json({ status: 'success', data });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}