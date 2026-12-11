# INST377-Anipulse
- A centralized dashboard that ingests raw data from open public media APIs, standardizes it, and presents dynamic visual metrics. Fans struggle to find where titles are legally streamable in their region, while content creators and analysts lack a centralized tool to view historical data, user ratings, and trend shifts across animation studios and genres over time. With Anipulse, users can save custom watchlists, bookmark favorite animation studios, and track community reception in real time.

# Key Features & Pages

- Home & Live Pulse: Features an interactive Swiper.js hero carousel of top airing titles, quick genre filters, a Chart.js "Top 5 Trending Genres This Month" doughnut visualization, and a live animation press feed.

- Discover: Enables franchise keyword searches, genre filtering, regional news toggles (US, JP, GB), and one-click saving to the Supabase database.

- Sources Tracker: Compares average community ratings across major animation studios (MAPPA, Ufotable, Madhouse, Studio Ghibli, Kyoto Animation) alongside a verified entertainment press directory.

- Watchlist Alerts: Provides full cloud-synced watchlist CRUD operations (GET, POST, DELETE) backed by Supabase and cross-references saved series with live industry news alerts.

About & Help Guide: Outlines the information problem, system architecture, getting-started steps, and an interactive FAQ accordion.

# Supporting Browsers
- Google Chrome - Windows, macOS, Linux
- Firefox - Windows, macOS, Linux
- Apple - macOS
- Microsoft Edge - Windows, macOS
  
-- Developer Manual--

AniPulse follows a decoupled Jamstack / Serverless architecture deployed on Vercel:

- Client Front-End (/public): Static semantic HTML5 pages styled with /public/css/styles.css and powered by modular vanilla ES6 scripts (/public/js/*.js). All external data requests are strictly routed through internal /api/* endpoints—never directly from the browser to third-party APIs.

- Serverless API Proxy (/api): Node.js serverless functions hosted on Vercel (api/anime.js, api/news.js, api/watchlist.js). This layer hides secret environment keys, prevents HTTP/HTTPS mixed-content errors, sanitizes large third-party JSON responses, and communicates with Supabase.

- Cloud Persistence (Supabase): A managed PostgreSQL database storing the watchlists table, accessed via @supabase/supabase-js.
  
anipulse/
├── api/
│   ├── anime.js         
│   ├── news.js          
│   └── watchlist.js  
├── public/
│   ├── css/
│   │   └── anipulse.css   
│   ├── js/
│   │   ├── app.js       
│   │   ├── home.js       
│   │   ├── discover.js   
│   │   ├── studios.js    
│   │   └── watchlist.js  
│   ├── index.html   
│   ├── discover.html     
│   ├── studios.html      
│   ├── watchlist.html    
│   ├── about.html       
│   └── help.html        
├── supabase_schema.sql   
├── package.json
├── vercel.json
└── .env                 

AniPulse follows a decoupled Jamstack / Serverless architecture deployed on Vercel:

Client Front-End (/public): Static semantic HTML5 pages styled with /public/css/styles.css and powered by modular vanilla ES6 scripts (/public/js/*.js). All external data requests are strictly routed through internal /api/* endpoints—never directly from the browser to third-party APIs.

Serverless API Proxy (/api): Node.js serverless functions hosted on Vercel (api/anime.js, api/news.js, api/watchlist.js). This layer hides secret environment keys, prevents HTTP/HTTPS mixed-content errors, sanitizes large third-party JSON responses, and communicates with Supabase.

Cloud Persistence (Supabase): A managed PostgreSQL database storing the watchlists table, accessed via @supabase/supabase-js.

Directory Structure

anipulse/
├── api/
│   ├── anime.js              # GET proxy for Jikan API v4 (metadata & search)
│   ├── news.js               # GET proxy for Mediastack API v1 (with Jikan fallback)
│   └── watchlist.js          # GET, POST, DELETE endpoints for Supabase watchlists
├── docs/
│   └── DEVELOPER_MANUAL.md   # Technical Developer Manual (this document)
├── public/
│   ├── css/
│   │   └── styles.css        # Cross-browser responsive stylesheet
│   ├── js/
│   │   ├── app.js            # Shared apiFetch() helper, addToWatchlist(), global search
│   │   ├── home.js           # Swiper carousel, Chart.js genre doughnut, home feed
│   │   ├── discover.js       # Catalog search, regional press filter, DB save toast
│   │   ├── studios.js        # Studio bar chart, studio press filter, publisher list
│   │   └── watchlist.js      # Supabase watchlist rendering, manual POST, DELETE
│   ├── index.html            # Home & Live Animation Pulse
│   ├── discover.html         # Discover & Regional Explorer
│   ├── studios.html          # Studios & Media Sources Tracker
│   ├── watchlist.html        # Saved Watchlist & Custom Alerts
│   ├── about.html            # Project Mission & Architecture Overview
│   └── help.html             # User Guide & FAQ Accordion
├── tests/
│   └── api.test.js           # Automated endpoint & payload verification tests
├── supabase_schema.sql       # SQL DDL & RLS policies for Supabase setup
├── package.json              # Node dependencies and scripts
├── vercel.json               # URL rewrites and serverless routing config
├── .env.example              # Template for required environment variables
└── README.md                 # Project README & Developer Manual


2. Local Installation & Dependency Setup

Prerequisites
- Node.js: v18.x or higher (includes npm v9+)
- Git: For version control
- Vercel CLI: Required to run /api/* serverless functions locally (npm install -g vercel)
- Supabase Account: Active project with URL and anon public key
- Mediastack Account (Optional): Free API access key (system automatically falls back to Jikan news if omitted)

# Installation
- Clone the repository: git clone https://github.com/<your-username>/anipulse.git
cd anipulse
- Install Node.js dependencies: npm install
- Initalize Supabase Data
- Configure Environment Variables (.env):
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
MEDIASTACK_API_KEY=your-mediastack-access-key
MEDIASTACK_API_KEY=your-mediastack-access-key
JIKAN_BASE_URL=https://api.jikan.moe/v4
KITSU_BASE_URL=https://kitsu.io/api/edge

# Local Server Config

run: npm run dev
# Or directly via Vercel CLI:
vercel dev

Front-End URL: http://localhost:3000
Back-End API Base URL: http://localhost:3000/api
Production Deployment (Vercel)
Push your repository to GitHub.
Import the repository into Vercel.
In Vercel Project Settings → Environment Variables, add SUPABASE_URL, SUPABASE_ANON_KEY, and MEDIASTACK_API_KEY.
Trigger a deployment (or run vercel --prod from the CLI). vercel.json automatically maps /api/* to serverless functions and serves /public/* as static web pages with clean URLs.

# Running Tests
Running the Test Suite

With your local server running (vercel dev on port 3000), open a second terminal and run:

- Run Node's built-in test runner against live local endpoints
npm test
- Run tests in watch mode during active development
npm run test:watch
- Run backend API route & payload sanitization tests only
npm run test:api

Manual API Verification Commands (curl)

You can also verify each endpoint individually from the terminal:

- 1. Test External Jikan Proxy (GET)
curl "http://localhost:3000/api/anime?type=top&limit=3"
- 2. Test External News Proxy (GET)
curl "http://localhost:3000/api/news?keywords=anime"
- 3. Test Supabase Write (POST)
curl -X POST "http://localhost:3000/api/watchlist" \
  -H "Content-Type: application/json" \
  -d '{"anime_id": 52991, "title": "Frieren: Beyond Journeys End", "studio": "Madhouse", "score": 9.3, "status": "Watching", "tags": "Fantasy"}'

# 4. Test Supabase Read (GET)
curl "http://localhost:3000/api/watchlist"

# Server API Reference
All internal endpoints reside under /api and return JSON responses formatted with { "status": "success" | "error", ... }.

5.1 # Fetches seasonal or searched anime metadata from the external Jikan REST API (v4) and sanitizes payloads into lightweight objects for the front-end.

Query Parameters:
type (string, optional): "top" (default, fetches currently airing top anime) or "search".
q (string, optional): Search keyword (e.g., Frieren).
genre (string, optional): Comma-separated MyAnimeList genre IDs (e.g., 1 for Action, 10 for Fantasy).
limit (number, optional): Number of items to return (default: 12).
Success Response (200 OK):
{
  "status": "success",
  "data": [
    {
      "mal_id": 52991,
      "title": "Frieren: Beyond Journey's End",
      "japanese_title": "葬送のフリーレン",
      "synopsis": "During their decade-long quest to defeat the Demon King...",
      "image": "https://cdn.myanimelist.net/images/anime/1015/138006l.webp",
      "score": 9.31,
      "episodes": 28,
      "status": "Finished Airing",
      "season": "FALL 2023",
      "studios": ["Madhouse"],
      "genres": ["Adventure", "Drama", "Fantasy"],
      "url": "https://myanimelist.net/anime/52991"
    }
  ]
}

{
  "status": "success",
  "data": [
    {
      "mal_id": 52991,
      "title": "Frieren: Beyond Journey's End",
      "japanese_title": "葬送のフリーレン",
      "synopsis": "During their decade-long quest to defeat the Demon King...",
      "image": "https://cdn.myanimelist.net/images/anime/1015/138006l.webp",
      "score": 9.31,
      "episodes": 28,
      "status": "Finished Airing",
      "season": "FALL 2023",
      "studios": ["Madhouse"],
      "genres": ["Adventure", "Drama", "Fantasy"],
      "url": "https://myanimelist.net/anime/52991"
    }
  ]
}


# GET /api/news

Proxies Mediastack API v1 (/v1/news) using the server-side MEDIASTACK_API_KEY to fetch entertainment/animation press articles. Automatically falls back to Jikan anime news if the Mediastack key is missing or quota-limited.

Query Parameters:
- keywords (string, optional): Search term (default: "anime").
- language (string, optional): ISO 2-letter language code ("en", "ja"). Default: "en".
- country (string, optional): ISO 2-letter country code ("us", "jp", "gb"). Default: "us".
- Success Response (200 OK):

 {
  "status": "success",
  "source": "mediastack",
  "data": [
    {
      "title": "New Simulcast Lineup Announced for Upcoming Season",
      "description": "Streaming platforms reveal regional availability...",
      "source": "Anime News Network",
      "published_at": "2026-12-10T14:30:00+00:00",
      "url": "https://example.com/article",
      "image": "https://example.com/thumb.jpg"
    }
  ]
}

{
  "status": "success",
  "source": "mediastack",
  "data": [
    {
      "title": "New Simulcast Lineup Announced for Upcoming Season",
      "description": "Streaming platforms reveal regional availability...",
      "source": "Anime News Network",
      "published_at": "2026-12-10T14:30:00+00:00",
      "url": "https://example.com/article",
      "image": "https://example.com/thumb.jpg"
    }
  ]
}


# 5.3 GET /api/watchlist
Retrieves all saved watchlist entries from the Supabase watchlists table, ordered by newest first (created_at DESC).
Query Parameters: None.
Success Response (200 OK):

{
  "status": "success",
  "data": [
    {
      "id": "b3b1c2d4-5678-4abc-9def-1234567890ab",
      "anime_id": 52991,
      "title": "Frieren: Beyond Journey's End",
      "studio": "Madhouse",
      "score": 9.31,
      "image_url": "https://cdn.myanimelist.net/images/anime/1015/138006l.webp",
      "status": "Plan to Watch",
      "tags": "Adventure, Drama",
      "created_at": "2026-12-11T18:00:00.000Z"
    }
  ]
}

{
  "status": "success",
  "source": "mediastack",
  "data": [
    {
      "title": "New Simulcast Lineup Announced for Upcoming Season",
      "description": "Streaming platforms reveal regional availability...",
      "source": "Anime News Network",
      "published_at": "2026-12-10T14:30:00+00:00",
      "url": "https://example.com/article",
      "image": "https://example.com/thumb.jpg"
    }
  ]
}


5.3 GET /api/watchlist

Retrieves all saved watchlist entries from the Supabase watchlists table, ordered by newest first (created_at DESC).

Query Parameters: None.

Success Response (200 OK):

{
  "status": "success",
  "data": [
    {
      "id": "b3b1c2d4-5678-4abc-9def-1234567890ab",
      "anime_id": 52991,
      "title": "Frieren: Beyond Journey's End",
      "studio": "Madhouse",
      "score": 9.31,
      "image_url": "https://cdn.myanimelist.net/images/anime/1015/138006l.webp",
      "status": "Plan to Watch",
      "tags": "Adventure, Drama",
      "created_at": "2026-12-11T18:00:00.000Z"
    }
  ]
}


# POST /api/watchlist

Inserts a new anime bookmark or custom entry into the Supabase watchlists table.
Request Body (application/json):
anime_id (number, required): MyAnimeList ID (or generated integer for manual entries).
title (string, required): Title of the animated series/film.
studio (string, optional): Primary animation studio.
score (number | null, optional): Rating score.
image_url (string, optional): Poster image URL.
status (string, optional): Watch status ("Watching", "Plan to Watch", "Completed").
tags (string, optional): Comma-separated custom tags.
Success Response (201 Created):
{
  "status": "success",
  "source": "mediastack",
  "data": [
    {
      "title": "New Simulcast Lineup Announced for Upcoming Season",
      "description": "Streaming platforms reveal regional availability...",
      "source": "Anime News Network",
      "published_at": "2026-12-10T14:30:00+00:00",
      "url": "https://example.com/article",
      "image": "https://example.com/thumb.jpg"
    }
  ]
}


5.3 GET /api/watchlist

Retrieves all saved watchlist entries from the Supabase watchlists table, ordered by newest first (created_at DESC).

Query Parameters: None.

Success Response (200 OK):

{
  "status": "success",
  "data": [
    {
      "id": "b3b1c2d4-5678-4abc-9def-1234567890ab",
      "anime_id": 52991,
      "title": "Frieren: Beyond Journey's End",
      "studio": "Madhouse",
      "score": 9.31,
      "image_url": "https://cdn.myanimelist.net/images/anime/1015/138006l.webp",
      "status": "Plan to Watch",
      "tags": "Adventure, Drama",
      "created_at": "2026-12-11T18:00:00.000Z"
    }
  ]
}


5.4 POST /api/watchlist

Inserts a new anime bookmark or custom entry into the Supabase watchlists table.

Request Body (application/json):

anime_id (number, required): MyAnimeList ID (or generated integer for manual entries).

title (string, required): Title of the animated series/film.

studio (string, optional): Primary animation studio.

score (number | null, optional): Rating score.

image_url (string, optional): Poster image URL.

status (string, optional): Watch status ("Watching", "Plan to Watch", "Completed").

tags (string, optional): Comma-separated custom tags.

Success Response (201 Created):
{
  "status": "success",
  "data": {
    "id": "b3b1c2d4-5678-4abc-9def-1234567890ab",
    "anime_id": 52991,
    "title": "Frieren: Beyond Journey's End",
    "status": "Plan to Watch"
  }
}
{
  "status": "success",
  "source": "mediastack",
  "data": [
    {
      "title": "New Simulcast Lineup Announced for Upcoming Season",
      "description": "Streaming platforms reveal regional availability...",
      "source": "Anime News Network",
      "published_at": "2026-12-10T14:30:00+00:00",
      "url": "https://example.com/article",
      "image": "https://example.com/thumb.jpg"
    }
  ]
}


5.3 GET /api/watchlist

Retrieves all saved watchlist entries from the Supabase watchlists table, ordered by newest first (created_at DESC).

Query Parameters: None.

Success Response (200 OK):
{
  "status": "success",
  "data": [
    {
      "id": "b3b1c2d4-5678-4abc-9def-1234567890ab",
      "anime_id": 52991,
      "title": "Frieren: Beyond Journey's End",
      "studio": "Madhouse",
      "score": 9.31,
      "image_url": "https://cdn.myanimelist.net/images/anime/1015/138006l.webp",
      "status": "Plan to Watch",
      "tags": "Adventure, Drama",
      "created_at": "2026-12-11T18:00:00.000Z"
    }
  ]
}


# POST /api/watchlist

Inserts a new anime bookmark or custom entry into the Supabase watchlists table.
Request Body (application/json):
anime_id (number, required): MyAnimeList ID (or generated integer for manual entries).
title (string, required): Title of the animated series/film.
studio (string, optional): Primary animation studio.
score (number | null, optional): Rating score.
image_url (string, optional): Poster image URL. 
status (string, optional): Watch status ("Watching", "Plan to Watch", "Completed").
tags (string, optional): Comma-separated custom tags.

Success Response (201 Created):
{
  "status": "success",
  "data": {
    "id": "b3b1c2d4-5678-4abc-9def-1234567890ab",
    "anime_id": 52991,
    "title": "Frieren: Beyond Journey's End",
    "status": "Plan to Watch"
  }
}

- Error Response (400 Bad Request): Returned if anime_id or title is missing.

# DELETE /api/watchlist
- Deletes a specific bookmarked entry from the Supabase watchlists table.
Query Parameters:
- id (UUID string, required): The primary key id of the row in public.watchlists.
Success Response (200 OK):
{  "status": "success",
  "deletedId": "b3b1c2d4-5678-4abc-9def-1234567890ab"
}

# Known Bugs & Limitations

- Jikan API Rate Limiting (HTTP 429 Too Many Requests): Jikan v4 enforces a strict rate limit of 3 requests/second and 60 requests/minute. Rapidly clicking filter checkboxes on index.html or submitting consecutive queries on discover.html may temporarily trigger a 429 error if Vercel's edge cache (s-maxage=300) has not warmed up.
- Mediastack Free-Tier HTTP Protocol & Quota: Mediastack's free tier serves endpoints over unencrypted http:// and caps monthly requests. AniPulse routes all news calls through /api/news to avoid browser Mixed-Content blocking and falls back to Jikan news when quota is exhausted.
- Single Shared Watchlist Scope: Currently, the watchlists table uses an open Row-Level Security (RLS) policy without user authentication, meaning all visitors share a global demo watchlist.
- Regional Streaming Metadata Gaps: Jikan v4 occasionally omits legal streaming platform links for regions outside North America (US/CA).

# Future Development Roadmap

- Phase 1 — User Authentication (Supabase Auth): Integrate email/OAuth login via Supabase Auth and update RLS policies (auth.uid() = user_id) so each user maintains a private, personal watchlist.
-Phase 2 — PATCH /api/watchlist Inline Status Editing: Add a PATCH handler to api/watchlist.js and dropdown controls on watchlist.html so users can update a title's status (Plan to Watch → Watching → Completed) and edit personal notes without deleting and re-adding the entry.
- Phase 3 — Kitsu API Fallback Integration: Wire up the Kitsu REST API (https://kitsu.io/api/edge) inside api/anime.js to supplement missing regional streaming availability links when Jikan returns empty streaming arrays.
- Phase 4 — Server-Side Request Queue & Redis Caching: Implement a rate-limited request queue with exponential backoff for Jikan API calls to eliminate 429 errors during high-traffic bursts.
