async function loadStudioNews(studioName = 'MAPPA') {
  const feed = document.getElementById('studioNewsFeed');
  feed.innerHTML = `<p class="media-card-meta">Fetching coverage for ${studioName}...</p>`;

  try {
    const res = await apiFetch(`/api/news?keywords=${encodeURIComponent(studioName)}`);
    feed.innerHTML = (res.data || [])
      .slice(0, 4)
      .map(
        (art) => `
        <article class="news-item">
          <span class="badge">${studioName}</span>
          <h4><a href="${art.url}" target="_blank" rel="noopener">${art.title}</a></h4>
          <p class="media-card-meta">${art.source || 'Press Outlet'}</p>
        </article>
      `
      )
      .join('');
  } catch (err) {
    feed.innerHTML = `<p class="media-card-meta">Unable to load studio press.</p>`;
  }
}

function renderStudioComparisonChart() {
  const ctx = document.getElementById('studioChart');
  if (!ctx) return;

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Ufotable', 'Kyoto Animation', 'Madhouse', 'MAPPA', 'Studio Ghibli'],
      datasets: [
        {
          label: 'Avg Community Rating (MAL Scale)',
          data: [8.65, 8.52, 8.48, 8.41, 8.59],
          backgroundColor: '#38bdf8',
          borderRadius: 6
        }
      ]
    },
    options: {
      scales: {
        y: { min: 7.5, max: 9.2, ticks: { color: '#94a3b8' } },
        x: { ticks: { color: '#f1f5f9' } }
      },
      plugins: { legend: { labels: { color: '#f1f5f9' } } }
    }
  });
}

function renderPublisherDirectory() {
  const outlets = [
    { name: 'Anime News Network', country: 'US / Global', focus: 'Industry Licensing & Simulcasts', url: 'https://www.animenewsnetwork.com' },
    { name: 'Crunchyroll News', country: 'US / JP', focus: 'Streaming Releases & Trailers', url: 'https://www.crunchyroll.com/news' },
    { name: 'MyAnimeList News', country: 'Global', focus: 'Seasonal Charts & Studio Staff', url: 'https://myanimelist.net/news' },
    { name: 'Natalie.mu (Comic Natalie)', country: 'Japan', focus: 'Primary Japanese Production Press', url: 'https://natalie.mu/comic' }
  ];

  document.getElementById('publisherDirectory').innerHTML = outlets
    .map(
      (o) => `
      <div class="media-card" style="padding: 1rem;">
        <span class="badge">${o.country}</span>
        <h3 class="media-card-title" style="margin-top: 0.5rem;">${o.name}</h3>
        <p class="media-card-meta" style="margin: 0.4rem 0 1rem;">${o.focus}</p>
        <a href="${o.url}" target="_blank" rel="noopener" class="btn btn-secondary">Visit Outlet</a>
      </div>
    `
    )
    .join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderStudioComparisonChart();
  renderPublisherDirectory();
  loadStudioNews('MAPPA');

  document.querySelectorAll('.studio-btn').forEach((btn) => {
    btn.addEventListener('click', () => loadStudioNews(btn.dataset.studio));
  });
});