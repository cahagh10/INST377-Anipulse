async function loadWatchlist() {
  const grid = document.getElementById('watchlistGrid');
  grid.innerHTML = '<p class="media-card-meta">Syncing with Supabase...</p>';

  try {
    // 1. GET saved rows from Supabase via /api/watchlist
    const res = await apiFetch('/api/watchlist');
    const items = res.data || [];

    if (!items.length) {
      grid.innerHTML = '<p class="media-card-meta">Your Supabase watchlist is empty. Add titles from Home, Discover, or the form above!</p>';
      return;
    }

    grid.innerHTML = items
      .map(
        (item) => `
        <article class="media-card">
          <img src="${item.image_url || 'https://placehold.co/400x550/1e293b/38bdf8?text=AniPulse'}" alt="${item.title}" />
          <div class="media-card-body">
            <div>
              <span class="badge">${item.status}</span>
              ${item.score ? `<span class="badge">★ ${item.score}</span>` : ''}
            </div>
            <h3 class="media-card-title">${item.title}</h3>
            <p class="media-card-meta">Studio: ${item.studio}</p>
            ${item.tags ? `<p class="media-card-meta">Tags: ${item.tags}</p>` : ''}
            <div class="media-card-actions">
              <button class="btn btn-danger" style="width:100%;" onclick="removeWatchlistItem('${item.id}')">Remove</button>
            </div>
          </div>
        </article>
      `
      )
      .join('');

    // 2. Fetch news matching the first bookmarked title
    const keyword = items[0].title.split(' ')[0] || 'anime';
    const newsRes = await apiFetch(`/api/news?keywords=${encodeURIComponent(keyword)}`);
    document.getElementById('watchlistNewsAlerts').innerHTML = (newsRes.data || [])
      .slice(0, 4)
      .map(
        (n) => `
        <article class="news-item">
          <span class="badge">Alert: ${keyword}</span>
          <h4><a href="${n.url}" target="_blank" rel="noopener">${n.title}</a></h4>
        </article>
      `
      )
      .join('');
  } catch (err) {
    grid.innerHTML = `<p style="color: var(--accent-danger);">Database Error: ${err.message}</p>`;
  }
}

async function removeWatchlistItem(id) {
  try {
    await apiFetch(`/api/watchlist?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    loadWatchlist();
  } catch (err) {
    alert(`Failed to delete item: ${err.message}`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadWatchlist();

  // Handle manual POST to Supabase
  document.getElementById('manualWatchlistForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('customTitle').value.trim();
    const studio = document.getElementById('customStudio').value.trim();
    const status = document.getElementById('customStatus').value;
    const tags = document.getElementById('customTags').value.trim();

    await apiFetch('/api/watchlist', {
      method: 'POST',
      body: JSON.stringify({
        anime_id: Math.floor(Math.random() * 90000) + 10000,
        title,
        studio: studio || 'Independent',
        status,
        tags
      })
    });

    e.target.reset();
    loadWatchlist();
  });
});