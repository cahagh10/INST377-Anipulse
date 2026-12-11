# INST377-Anipulse
- A centralized dashboard that ingests raw data from open public media APIs, standardizes it, and presents dynamic visual metrics.

- Fans struggle to find where titles are legally streamable in their region, while content creators and analysts lack a centralized tool to view historical data, user ratings, and trend shifts across animation studios and genres over time. With Anipulse, users can save custom watchlists, bookmark favorite animation studios, and track community reception in real time.


- Who are the stakeholders?

Animation Fans & Community Members: Individuals looking for personalized tracking, regional streaming availability, and a way to discover niche or trending animated content.

Content Creators & Reviewers: Digital creators needing aggregated data, trend metrics, and visual statistics for reviews, video essays, or editorial content.

Media Researchers & Analysts: Individuals studying animation industry shifts, studio outputs, and cross-cultural media consumption.

-- Developer Manual--

Architecture FlowClient (React + Vite): Renders interactive dashboards, Chart.js visualizations, genre/studio filters, and user watchlists.Backend Proxy (Node.js / Vercel Serverless Functions): Acts as an intermediary translation layer under /api/*. It queries third-party APIs, sanitizes JSON payloads to reduce client bundle overhead, enforces rate-limit caching, and hides secret keys.
Database & Persistence (Supabase): Stores user-specific watchlists, bookmarked studios, community reviews/upvotes, and pre-calculated trend metrics (cached_metrics) to prevent redundant external API hits.
External Data Providers:Jikan API (v4): Unauthenticated REST API for MyAnimeList metadata, studio stats, ratings, and streaming links.Mediastack API (v1): Authenticated REST API (access_key) for real-time animation news and entertainment source directories.Kitsu API

Project Directory Structureanipulse/

├── api/                  # Vercel Serverless Functions / Express backend routes
├── docs/
│   └── README.md         # This Developer Manual
├── src/
│   ├── components/       # Reusable UI cards, charts, filter sidebars
│   ├── pages/            # Home, Discover, Studios, Watchlist, About, Help
│   ├── services/         # Internal API fetchers & Supabase client
│   └── App.jsx           # Main SPA router and layout
├── supabase/
│   └── migrations/       # SQL table schemas & RLS policies
├── tests/                # Unit and API integration test suites
├── .env.example          # Environment variable template
├── package.json          # Dependencies and npm scripts
└── vercel.json           # Deployment & serverless routing config
2. Local Installation & SetupPrerequisitesNode.js (v18.x or higher) & npm (v9.x or higher)GitActive Supabase project & Mediastack API key

Installation StepsClone the repository:git clone https://github.com/<your-org-or-username>/anipulse.git
cd anipulse
Install all dependencies:npm install
Configure Environment Variables:
Copy the example template into a local .env file and populate your keys:cp .env.example .env
Required .env variables:# Supabase Credentials
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# External APIs
MEDIASTACK_API_KEY=your-mediastack-access-key
JIKAN_BASE_URL=https://api.jikan.moe/v4
KITSU_BASE_URL=https://kitsu.io/api/edge

# Local Server Config
PORT=3000
NODE_ENV=development
Initialize the Database:
Run the SQL scripts inside /supabase/migrations via the Supabase SQL Editor to create the watchlists, community_reviews, and cached_metrics tables.3. Running the Application on a ServerLocal Development ModeRuns both the Vite frontend dev server and the local Node/Vercel serverless backend concurrently:npm run dev
Frontend Client: http://localhost:5173Backend API Proxy: http://localhost:3000/apiProduction Build & Server ExecutionTo compile the React application and start the production Node server:# 1. Build optimized static assets into /dist
npm run build

# 2. Start the production server
npm start
(Note: In production on Vercel, pushing to main automatically runs npm run build and deploys /api/* as serverless functions).4. Running Automated TestsTests are organized into frontend component unit tests (Vitest / React Testing Library) and backend API integration tests (Supertest).# Run the full test suite
npm test

# Run tests in watch mode during active development
npm run test:watch

# Run backend API route & payload sanitization tests only
npm run test:api

# Generate a code coverage report
npm run test:coverage
5. Server API ReferenceAll internal endpoints are prefixed with /api and return standardized JSON responses ({ status, data, cached }).Media & Analytics Endpoints (Public)MethodEndpointQuery ParamsDescriptionGET/api/anime/trendingseason, limit

Fetches top seasonal/trending anime from Jikan v4, sanitizes payloads, and caches results in Supabase.GET/api/anime/searchq, genre, studio, pageSearches anime metadata and filters by studio or genre ID.GET/api/analytics/genrestimeframe

Returns aggregated genre distribution metrics used by Chart.js dashboard graphs.GET/api/newskeywords, language, countryProxies Mediastack /v1/news using access_key to fetch filtered animation/streaming press articles.GET/api/news/sourcescategory

Proxies Mediastack /v1/sources to populate the verified entertainment publisher directory.User Watchlist & Community Endpoints (Auth Required)MethodEndpointBody / ParamsDescriptionGET/api/watchlistHeader: AuthorizationRetrieves the authenticated user's saved anime titles, favorited studios, and custom tags from Supabase.POST/api/watchlist{ anime_id, title, studio, tags }

Adds a new anime title or studio bookmark to the user's watchlist.PATCH/api/watchlist/:id{ status, tags, notes }Updates watch status (e.g., Watching, Completed), custom tags, or notes for a saved item.DELETE/api/watchlist/:id

Path param: idRemoves a bookmarked item from the user's watchlist.POST/api/reviews{ anime_id, rating, comment }Submits a community user review/note to Supabase.PATCH/api/reviews/:id/vote{ direction: "up" | "down" }

Increments or decrements community upvotes/downvotes on a review or trend list.6. Known Bugs & Future Development RoadmapKnown Bugs & LimitationsJikan API Rate Limiting (429 Too Many Requests): Jikan v4 enforces a strict limit of 3 requests/second and 60 requests/minute. Rapidly toggling genre checkboxes can trigger temporary 429 errors if cache entries have expired.

Mediastack HTTP Protocol Constraint: Mediastack's free tier serves endpoints over http:// rather than https://. All requests must be routed through our backend /api/news proxy to prevent browser Mixed-Content blocking in production.

Regional Streaming Gaps: Jikan's streaming links occasionally omit regional availability outside North America (US/CA).Legacy LocalStorage Migration: Early prototype views stored watchlists in browser localStorage; users migrating from the prototype will not have their local items automatically synced to Supabase until they log in and re-bookmark.

Future Roadmap Kitsu API Fallback Integration: Wire up KITSU_BASE_URL in /api/anime/search to automatically fill in missing regional streaming platform metadata when Jikan returns null values.

Request Queue & Redis/Supabase TTL Caching: Implement a server-side request queue with exponential backoff for Jikan API calls to eliminate 429 errors during traffic spikes.

Automated Watchlist News Alerts: Build a scheduled cron job (Vercel Cron) that cross-references user watchlists in Supabase with daily Mediastack headlines to trigger email/in-app simulcast alerts.
 
  Historical Studio Comparison View: Expand the Chart.js analytics suite to compare multi-year rating averages across major studios (e.g., MAPPA, Ufotable, Studio Ghibli).