// Shared API helper ensuring all calls go through our backend /api/* routes
async function apiFetch(endpoint, options = {}) {
  const response = await fetch(endpoint, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }
  return data;
}

// Save item to Supabase via POST /api/watchlist
async function addToWatchlist(anime) {
  try {
    await apiFetch('/api/watchlist', {
      method: 'POST',
      body: JSON.stringify({
        anime_id: anime.mal_id,
        title: anime.title,
        studio: anime.studios?.[0] || 'Unknown Studio',
        score: typeof anime.score === 'number' ? anime.score : null,
        image_url: anime.image,
        status: 'Plan to Watch',
        tags: (anime.genres || []).slice(0, 2).join(', ')
      })
    });
    alert(`Saved "${anime.title}" to your Supabase Watchlist!`);
  } catch (err) {
    alert(`Error saving to watchlist: ${err.message}`);
  }
}

// Wire up header global search bar on pages that include it
document.addEventListener('DOMContentLoaded', () => {
  const globalForm = document.getElementById('globalSearchForm');
  if (globalForm) {
    globalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('globalSearchInput').value.trim();
      if (q) {
        window.location.href = `/discover.html?q=${encodeURIComponent(q)}`;
      }
    });
  }
});