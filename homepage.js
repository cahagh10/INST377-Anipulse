let genreChartInstance = null;

async function loadHomeDashboard(genreIds = '') {
  try {
    // 1. Fetch Trending Anime from Backend (/api/anime)
    const animeEndpoint = genreIds
      ? `/api/anime?type=search&genre=${genreIds}&limit=8`
      : `/api/anime?type=top&limit=8`;
    const animeRes = await apiFetch(animeEndpoint);
    const shows = animeRes.data || [];

    renderHeroCarousel(shows.slice(0, 4));
    renderHomeCards(shows);
    renderTrendingGenresChart(shows);

    // 2. Fetch Live Animation News from Backend (/api/news)
    const newsRes = await apiFetch('/api/news?keywords=anime');
    renderHomeNews(newsRes.data || []);
  } catch (error) {
    console.error('Home dashboard error:', error);
  }
}

function renderHeroCarousel(featured) {
  const wrapper = document.getElementById('heroCarouselWrapper');
  if (!wrapper || !featured.length) return;

  wrapper.innerHTML = featured
    .map(
      (show) => `
      <div class="swiper-slide hero-slide">
        <img src="${show.image}" alt="${show.title}" />
        <div>
          <span class="badge">Score: ★ ${show.score}</span>
          <span class="badge">${show.season}</span>
          <h1 style="margin: 0.6rem 0;">${show.title}</h1>
          <p style="color: var(--text-secondary); margin-bottom: 1rem;">${show.synopsis}</p>
          <div style="display: flex; gap: 0.75rem;">
            <a href="${show.url}" target="_blank" rel="noopener" class="btn btn-primary">Watch Info</a>
            <button class="btn btn-secondary" onclick='addToWatchlist(${JSON.stringify(show).replace(/'/g, "&#39;")})'>+ Add to Watchlist</button>
          </div>
        </div>
      </div>
    `
    )
    .join('');

  // Initialize Swiper.js Carousel (Library #1)
  new Swiper('.heroSwiper', {
    loop: true,
    autoplay: { delay: 4500 },
    pagination: { el: '.swiper-pagination', clickable: true }
  });
}

function renderHomeCards(shows) {
  const grid = document.getElementById('homeAnimeGrid');
  grid.innerHTML = shows
    .map(
      (show) => `
      <article class="media-card">
        <img src="${show.image}" alt="${show.title}" loading="lazy" />
        <div class="media-card-body">
          <div>
            <span class="badge">★ ${show.score}</span>
            <span class="badge">${show.studios[0] || 'Studio'}</span>
          </div>
          <h3 class="media-card-title">${show.title}</h3>
          <p class="media-card-meta">${show.genres.slice(0, 3).join(' • ')}</p>
          <div class="media-card-actions">
            <button class="btn btn-primary" style="width:100%;" onclick='addToWatchlist(${JSON.stringify(show).replace(/'/g, "&#39;")})'>+ Watchlist</button>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

function renderTrendingGenresChart(shows) {
  const counts = {};
  shows.forEach((s) => {
    (s.genres || []).forEach((g) => {
      counts[g] = (counts[g] || 0) + 1;
    });
  });

  const sorted = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const ctx = document.getElementById('trendingGenresChart');
  if (!ctx) return;

  if (genreChartInstance) genreChartInstance.destroy();

  // Initialize Chart.js Doughnut Chart (Library #2)
  genreChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: sorted.map((item) => item[0]),
      datasets: [
        {
          data: sorted.map((item) => item[1]),
          backgroundColor: ['#38bdf8', '#818cf8', '#10b981', '#f59e0b', '#f43f5e'],
          borderWidth: 0
        }
      ]
    },
    options: {
      plugins: {
        legend: { position: 'bottom', labels: { color: '#f1f5f9' } }
      }
    }
  });
}

function renderHomeNews(articles) {
  const feed = document.getElementById('homeNewsFeed');
  feed.innerHTML = articles
    .map(
      (art) => `
      <article class="news-item">
        <span class="badge">${art.source || 'Industry Press'}</span>
        <h4><a href="${art.url}" target="_blank" rel="noopener">${art.title}</a></h4>
        <p class="media-card-meta">${art.description || ''}</p>
      </article>
    `
    )
    .join('');
}

document.addEventListener('DOMContentLoaded', () => {
  loadHomeDashboard();

  document.getElementById('applyHomeFiltersBtn').addEventListener('click', () => {
    const selected = Array.from(document.querySelectorAll('.home-genre-cb:checked'))
      .map((cb) => cb.value)
      .join(',');
    loadHomeDashboard(selected);
  });
});