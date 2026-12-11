async function runDiscoverySearch(query = '', genre = '', region = 'us') {
  const resultsGrid = document.getElementById('discoverResultsGrid');
  const newsList = document.getElementById('discoverNewsList');
  resultsGrid.innerHTML = '<p class="media-card-meta">Loading catalog...</p>';

  try {
    // 1. Fetch filtered anime metadata via backend
    const params = new URLSearchParams({ type: 'search', limit: '9' });
    if (query) params.append('q', query);
    if (genre) params.append('genre', genre);

    const animeRes = await apiFetch(`/api/anime?${params.toString()}`);
    const shows = animeRes.data || [];

    resultsGrid.innerHTML = shows
      .map(
        (show) => `
        <article class="media-card">
          <img src="${show.image}" alt="${show.title}" loading="lazy" />
          <div class="media-card-body">
            <div>
              <span class="badge">★ ${show.score}</span>
              <span class="badge">${show.episodes} eps</span>
            </div>
            <h3 class="media-card-title">${show.title}</h3>
            <p class="media-card-meta">${show.studios.join(', ')}</p>
            <div class="media-card-actions">
              <button class="btn btn-primary" style="width:100%;" onclick='saveWithToast(${JSON.stringify(show).replace(/'/g, "&#39;")})'>+ Save to DB</button>
            </div>
          </div>
        </article>
      `
      )
      .join('');

    // 2. Fetch regional press updates via backend
    const lang = region === 'jp' ? 'ja' : 'en';
    const newsRes = await apiFetch(
      `/api/news?keywords=${encodeURIComponent(query || 'anime')}&country=${region}&language=${lang}`
    );

    newsList.innerHTML = (newsRes.data || [])
      .map(
        (item) => `
        <article class="news-item">
          <span class="badge">${region.toUpperCase()}</span>
          <h4><a href="${item.url}" target="_blank" rel="noopener">${item.title}</a></h4>
          <p class="media-card-meta">${item.source || 'News'}</p>
        </article>
      `
      )
      .join('');
  } catch (error) {
    resultsGrid.innerHTML = `<p style="color: var(--accent-danger);">${error.message}</p>`;
  }
}

async function saveWithToast(show) {
  await addToWatchlist(show);
  const banner = document.getElementById('toastBanner');
  banner.textContent = `✓ "${show.title}" stored in Supabase Watchlist.`;
  banner.style.display = 'block';
  setTimeout(() => (banner.style.display = 'none'), 3500);
}

document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const initialQ = urlParams.get('q') || '';
  document.getElementById('discoverQuery').value = initialQ;

  runDiscoverySearch(initialQ);

  document.getElementById('discoverForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('discoverQuery').value.trim();
    const genre = document.getElementById('discoverGenre').value;
    const region = document.getElementById('discoverRegion').value;
    runDiscoverySearch(q, genre, region);
  });
});