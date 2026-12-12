let genreChart = null;

async function apiFetch(url, options = {}) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function addToWatchlist(show) {
  await apiFetch('/api/watchlist', {
    method: 'POST',
    body: JSON.stringify({
      anime_id: show.mal_id,
      title: show.title,
      studio: show.studios?.[0] || 'Unknown',
      score: typeof show.score === 'number' ? show.score : null,
      image_url: show.image,
      tags: (show.genres || []).slice(0, 2).join(', ')
    })
  });
  alert(`Saved "${show.title}" to Watchlist!`);
}

function animeCardHTML(show) {
  const payload = JSON.stringify(show).replace(/'/g, '&#39;');
  return `
    <article class="media-card">
      <img src="${show.image}" alt="${show.title}" loading="lazy" />
      <div class="media-card-body">
        <div><span class="badge">★ ${show.score}</span><span class="badge">${show.studios[0]}</span></div>
        <h3 class="media-card-title">${show.title}</h3>
        <p class="media-card-meta">${show.genres.slice(0, 3).join(' • ')}</p>
        <div class="media-card-actions">
          <button class="btn btn-primary" style="width:100%;" onclick='addToWatchlist(${payload})'>+ Watchlist</button>
        </div>
      </div>
    </article>`;
}

function newsListHTML(articles, tag = '') {
  return articles.map((n) => `
    <article class="news-item">
      <span class="badge">${tag || n.source || 'News'}</span>
      <h4><a href="${n.url}" target="_blank" rel="noopener">${n.title}</a></h4>
      <p class="media-card-meta">${n.description || n.source || ''}</p>
    </article>`).join('');
}

async function initHome(genres = '') {
  const endpoint = genres ? `/api/anime?type=search&genre=${genres}` : '/api/anime?type=top';
  const [animeRes, newsRes] = await Promise.all([apiFetch(endpoint), apiFetch('/api/news?keywords=anime')]);
  const shows = animeRes.data || [];

  document.getElementById('heroCarouselWrapper').innerHTML = shows.slice(0, 4).map((s) => `
    <div class="swiper-slide hero-slide">
      <img src="${s.image}" alt="${s.title}" />
      <div>
        <span class="badge">★ ${s.score}</span><span class="badge">${s.season}</span>
        <h2>${s.title}</h2>
        <p class="media-card-meta" style="margin-bottom:1rem;">${s.synopsis}</p>
        <a href="${s.url}" target="_blank" rel="noopener" class="btn btn-primary">Details</a>
      </div>
    </div>`).join('');

  new Swiper('.heroSwiper', { loop: true, autoplay: { delay: 4000 }, pagination: { el: '.swiper-pagination', clickable: true } });

  document.getElementById('homeAnimeGrid').innerHTML = shows.map(animeCardHTML).join('');
  document.getElementById('homeNewsFeed').innerHTML = newsListHTML(newsRes.data || []);

  const counts = {};
  shows.forEach((s) => s.genres.forEach((g) => (counts[g] = (counts[g] || 0) + 1)));
  const top5 = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  if (genreChart) genreChart.destroy();
  genreChart = new Chart(document.getElementById('trendingGenresChart'), {
    type: 'doughnut',
    data: {
      labels: top5.map((x) => x[0]),
      datasets: [{ data: top5.map((x) => x[1]), backgroundColor: ['#ff6b00', '#facc15', '#00d2ff', '#10b981', '#f43f5e'], borderWidth: 0 }]
    },
    options: { plugins: { legend: { position: 'bottom', labels: { color: '#f8fafc' } } } }
  });
}

async function initDiscover(q = '', genre = '', region = 'us') {
  const lang = region === 'jp' ? 'ja' : 'en';
  const [animeRes, newsRes] = await Promise.all([
    apiFetch(`/api/anime?type=search&q=${encodeURIComponent(q)}&genre=${genre}`),
    apiFetch(`/api/news?keywords=${encodeURIComponent(q || 'anime')}&country=${region}&language=${lang}`)
  ]);
  document.getElementById('discoverResultsGrid').innerHTML = (animeRes.data || []).map(animeCardHTML).join('');
  document.getElementById('discoverNewsList').innerHTML = newsListHTML(newsRes.data || [], region.toUpperCase());
}

async function initStudios(studio = 'Toei Animation') {
  const res = await apiFetch(`/api/news?keywords=${encodeURIComponent(studio)}`);
  document.getElementById('studioNewsFeed').innerHTML = newsListHTML((res.data || []).slice(0, 4), studio);
}

async function initWatchlist() {
  const res = await apiFetch('/api/watchlist');
  const items = res.data || [];
  document.getElementById('watchlistGrid').innerHTML = items.length
    ? items.map((i) => `
      <article class="media-card">
        <img src="${i.image_url || 'https://placehold.co/400x550/162038/ff6b00?text=AniPulse'}" alt="${i.title}" />
        <div class="media-card-body">
          <div><span class="badge">${i.status}</span>${i.score ? `<span class="badge">★ ${i.score}</span>` : ''}</div>
          <h3 class="media-card-title">${i.title}</h3>
          <p class="media-card-meta">${i.studio} ${i.tags ? `• ${i.tags}` : ''}</p>
          <div class="media-card-actions">
            <button class="btn btn-danger" style="width:100%;" onclick="deleteWatchlist('${i.id}')">Remove</button>
          </div>
        </div>
      </article>`).join('')
    : '<p class="media-card-meta">No saved titles yet.</p>';

  const kw = items[0]?.title.split(' ')[0] || 'anime';
  const news = await apiFetch(`/api/news?keywords=${encodeURIComponent(kw)}`);
  document.getElementById('watchlistNewsAlerts').innerHTML = newsListHTML((news.data || []).slice(0, 4), `Alert: ${kw}`);
}

async function deleteWatchlist(id) {
  await apiFetch(`/api/watchlist?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  initWatchlist();
}

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;

  document.getElementById('globalSearchForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('globalSearchInput').value.trim();
    if (q) window.location.href = `/discover.html?q=${encodeURIComponent(q)}`;
  });

  if (page === 'home') {
    initHome();
    document.getElementById('applyHomeFiltersBtn').addEventListener('click', () => {
      const ids = Array.from(document.querySelectorAll('.home-genre-cb:checked')).map((c) => c.value).join(',');
      initHome(ids);
    });
  }

  if (page === 'discover') {
    const q = new URLSearchParams(window.location.search).get('q') || '';
    document.getElementById('discoverQuery').value = q;
    initDiscover(q);
    document.getElementById('discoverForm').addEventListener('submit', (e) => {
      e.preventDefault();
      initDiscover(
        document.getElementById('discoverQuery').value.trim(),
        document.getElementById('discoverGenre').value,
        document.getElementById('discoverRegion').value
      );
    });
  }

  if (page === 'studios') {
    initStudios();
    document.querySelectorAll('.studio-btn').forEach((b) => b.addEventListener('click', () => initStudios(b.dataset.studio)));
    new Chart(document.getElementById('studioChart'), {
      type: 'bar',
      data: {
        labels: ['Toei Animation', 'Ufotable', 'Kyoto Animation', 'Madhouse', 'MAPPA'],
        datasets: [{ label: 'Avg Rating', data: [8.45, 8.65, 8.52, 8.48, 8.41], backgroundColor: '#ff6b00', borderRadius: 6 }]
      },
      options: { scales: { y: { min: 7.5, max: 9, ticks: { color: '#94a3b8' } }, x: { ticks: { color: '#f8fafc' } } } }
    });
    document.getElementById('publisherDirectory').innerHTML = [
      { name: 'Anime News Network', country: 'US', url: 'https://www.animenewsnetwork.com' },
      { name: 'Crunchyroll News', country: 'US/JP', url: 'https://www.crunchyroll.com/news' },
      { name: 'MyAnimeList News', country: 'Global', url: 'https://myanimelist.net/news' },
      { name: 'Comic Natalie', country: 'JP', url: 'https://natalie.mu/comic' }
    ].map((o) => `<div class="media-card" style="padding:1rem;"><span class="badge">${o.country}</span><h3 class="media-card-title" style="margin:0.5rem 0;">${o.name}</h3><a href="${o.url}" target="_blank" rel="noopener" class="btn btn-secondary">Visit</a></div>`).join('');
  }

  if (page === 'watchlist') {
    initWatchlist();
    document.getElementById('manualWatchlistForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      await apiFetch('/api/watchlist', {
        method: 'POST',
        body: JSON.stringify({
          anime_id: Math.floor(Math.random() * 90000) + 10000,
          title: document.getElementById('customTitle').value.trim(),
          studio: document.getElementById('customStudio').value.trim() || 'Independent',
          status: document.getElementById('customStatus').value,
          tags: document.getElementById('customTags').value.trim()
        })
      });
      e.target.reset();
      initWatchlist();
    });
  }
});