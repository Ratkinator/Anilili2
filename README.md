# Anilili — Anime Streaming & Discovery App

A modern, responsive anime streaming and discovery application powered directly by the **AniList GraphQL API**, featuring a floating navigation bar, live airing schedules, streaming video player, persistent watchlist, and comprehensive settings & profile customization.

## Key Features & Enhancements

- **Live AniList API Integration**:
  - **Dynamic Spotlight Carousel**: Real-time trending anime with high-resolution banners, auto-rotating slides, interactive pagination, and direct streaming shortcuts.
  - **Live Discovery Sections**: Trending Now, Latest Episodes (fresh from Japan with relative air times), New Releases, Top Airing, Most Popular, Completed Series, and Top Movies.
  - **Top 10 Rankings**: Interactive segmented tabs (Trending, Highest Rated, and Most Popular) powered by AniList.
  - **Live Search Overlay**: Instant debounced search with keyword suggestions, format chips, and genre filters (`Ctrl + K` or search icon).
  - **Genre Catalog**: Explore 12+ anime genres with dynamic AniList catalog fetching, multi-mode sorting (Trending, Score, Popularity, Newest), and pagination.
  - **Live Airing Schedule**: Real-time weekly schedule (Monday–Sunday) with local timezone conversion and episode countdowns.

- **Streaming Video Player & Anime Details**:
  - **Anime Details Modal**: High-res backdrop, synopsis, studio, format, rating, clickable genres, recommendations, and episode selection drawer.
  - **Built-in Streaming Player**: Multi-server switcher (Server Alpha HD, Server Beta Fast, and Official YouTube Trailer mode), quality selection (1080p, 720p, 480p, Auto), Sub/Dub toggle, and Next/Prev episode controls.
  - **Persistent Watch History & Continue Watching**: Automatically logs watched progress to `localStorage` and populates the Home page "Continue watching" section.

- **My List & Watchlist (Persistent)**:
  - Bookmark any anime from cards, hero spotlight, or detail view.
  - Filter by category: All, Watching, Plan to Watch, and Completed.
  - Live badge counter on bottom navigation.

- **Profile ("Me" Tab) & Customization**:
  - Custom anime avatar picker with preset avatars.
  - Editable display name and bio.
  - Live statistics dashboard (Episodes Watched, Watch Time in hours, Saved Titles, Completed Series).
  - Watch History manager with quick resume and deletion.

- **Comprehensive Settings**:
  - **Theme Accent Colors**: Switch between Lime Glow (default), Cyber Cyan, Neon Pink, Solar Amber, Electric Violet, and Emerald Wave.
  - **Title Language Preference**: Switch between English and Romaji titles app-wide.
  - **Playback Preferences**: Default quality, preferred audio (Subbed / Dubbed), Autoplay toggle, and Auto-resume.
  - **Data Management**: One-click JSON backup export and import, cache purge, and history reset.
  - **Live API Status Indicator**: Real-time AniList connection status in the topbar.

## Running Locally

No build step is required:
1. Open `index.html` directly in any modern browser, or
2. Run a static local server:
   ```bash
   npx serve .
   # or for capacitor web root:
   npm start
   ```

## Capacitor Android Support

Ready for Android deployment via Capacitor:
```bash
npm run android:sync
npm run android:open
```
All updates are synchronized between the root and the `www/` directory.
