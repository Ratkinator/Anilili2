/**
 * Anilili — Native Android Anime Streaming App
 * Refined branding, elevated bottom bar, 1000+ episodes support (One Piece),
 * instant search auto-close, Animepahe API integration & status badges
 */

(function () {
  'use strict';

  // Prevent any malicious popup scripts from escaping or redirecting
  window.open = function() {
    console.warn("Blocked popup attempt");
    return null;
  };

  // ==========================================
  // 1. STORAGE & STATE
  // ==========================================
  const STORAGE = {
    SAVED: 'anilili_saved_android_v3',
    HISTORY: 'anilili_history_android_v3',
    PROGRESS: 'anilili_progress_android_v3',
    SETTINGS: 'anilili_settings_android_v3',
    PROFILE: 'anilili_profile_android_v3',
    CACHE: 'anilili_cache_android_v3',
    NOTIFICATIONS: 'anilili_notifications_v1',
    DOWNLOADS: 'anilili_downloads_v1'
  };

  function generateRandomRpcCode() {
    return 'RPC-ANI-' + Math.random().toString(16).substring(2, 10).toUpperCase();
  }

  const ANIME_ADJECTIVES = [
    'Shadow', 'Crimson', 'Silent', 'Golden', 'Mystic', 'Iron', 'Thunder', 'Astral',
    'Phantom', 'Cosmic', 'Solar', 'Lunar', 'Blazing', 'Frost', 'Vortex', 'Echo',
    'Rogue', 'Apex', 'Hyper', 'Zenith', 'Drift', 'Neon', 'Nova', 'Cyber'
  ];
  const ANIME_NOUNS = [
    'Shinobi', 'Slayer', 'Hunter', 'Ronin', 'Alchemist', 'Titan', 'Vanguard', 'Kage',
    'Samurai', 'Hero', 'Sensei', 'Reaper', 'Valkyrie', 'Knight', 'Wizard', 'Ghost',
    'Beast', 'Striker', 'Dragon', 'Phoenix', 'Ninja', 'Rider', 'Otaku', 'Kenshi'
  ];

  function generateRandomUsername() {
    const adj = ANIME_ADJECTIVES[Math.floor(Math.random() * ANIME_ADJECTIVES.length)];
    const noun = ANIME_NOUNS[Math.floor(Math.random() * ANIME_NOUNS.length)];
    const num = Math.floor(10 + Math.random() * 90);
    return `${adj}${noun}_${num}`;
  }

  const ANIME_AVATARS = [
    { id: 'gojo', name: 'Gojo', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b127691-9zqh1xpIubn7.png' },
    { id: 'levi', name: 'Levi', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b45627-CR68RyZmddGG.png' },
    { id: 'luffy', name: 'Luffy', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b40-MNypXsxSRb1R.png' },
    { id: 'killua', name: 'Killua', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b27-Z5O02kQUydpT.jpg' },
    { id: 'eren', name: 'Eren', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b40882-dsj7IP943WFF.jpg' },
    { id: 'zoro', name: 'Zoro', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b62-S7oAeA9WInjV.png' },
    { id: 'lelouch', name: 'Lelouch', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b417-gVLmIJu9phcK.png' },
    { id: 'emilia', name: 'Emilia', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b88572-IzTwXEHSobRs.jpg' },
    { id: 'lawliet', name: 'L', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b71-1W4panC53vfs.png' },
    { id: 'kaneki', name: 'Kaneki', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b87275-mb13EWZBdbh3.png' },
    { id: 'mikasa', name: 'Mikasa', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b40881-F3gr1PkreDvj.png' },
    { id: 'reigen', name: 'Reigen', url: 'https://s4.anilist.co/file/anilistcdn/character/large/b89334-OPj1hCzvrt7X.png' }
  ];

  const initialSettings = loadStorage(STORAGE.SETTINGS, {});
  const defaultDownloadPath = '/storage/emulated/0/Download/Animes lili';

  const initialProfile = (() => {
    const saved = loadStorage(STORAGE.PROFILE, null);
    if (saved && saved.name && saved.name !== 'OtakuMaster') {
      if (!saved.avatarImage && saved.avatar && (saved.avatar.startsWith('http') || saved.avatar.startsWith('data:image'))) {
        saved.avatarImage = saved.avatar;
      }
      return saved;
    }
    const defaultAvatar = ANIME_AVATARS[0].url;
    const initial = {
      name: generateRandomUsername(),
      motto: 'Anime lover · Streaming on Android',
      avatar: defaultAvatar,
      avatarImage: defaultAvatar
    };
    saveStorage(STORAGE.PROFILE, initial);
    return initial;
  })();

  const state = {
    settings: {
      titleLang: initialSettings.titleLang || 'english',
      videoQuality: initialSettings.videoQuality || '1080p',
      audioTrack: initialSettings.audioTrack || 'sub',
      anilistUsername: initialSettings.anilistUsername || '',
      anilistToken: initialSettings.anilistToken || '',
      discordRpcEnabled: typeof initialSettings.discordRpcEnabled === 'boolean' ? initialSettings.discordRpcEnabled : true,
      discordClientId: initialSettings.discordClientId || '1219747209707327578',
      userRpcCode: initialSettings.userRpcCode || generateRandomRpcCode(),
      downloadLocation: (initialSettings.downloadLocation && !initialSettings.downloadLocation.includes('Download/Anilili'))
        ? initialSettings.downloadLocation
        : defaultDownloadPath,
      downloadQuality: initialSettings.downloadQuality || '720p',
      serverNode: initialSettings.serverNode || 'anixo'
    },
    profile: initialProfile,
    notifications: loadStorage(STORAGE.NOTIFICATIONS, [
      {
        id: 'notif_1',
        type: 'airing',
        title: 'New Episode Available!',
        message: 'Solo Leveling Episode 12 is now streaming in Full HD.',
        time: '2 hours ago',
        unread: true,
        animeId: 151807,
        episode: 12
      },
      {
        id: 'notif_2',
        type: 'system',
        title: 'Stream Nodes Online',
        message: 'Connected to MegaPlay Stream & Anikoto Core nodes.',
        time: '5 hours ago',
        unread: true
      },
      {
        id: 'notif_3',
        type: 'downloads',
        title: 'Offline Storage Ready',
        message: 'Download directory set to Internal Storage. SD Card supported.',
        time: 'Yesterday',
        unread: false
      }
    ]),
    downloads: loadStorage(STORAGE.DOWNLOADS, []),
    saved: loadStorage(STORAGE.SAVED, [
      {
        id: 21,
        title: { english: "ONE PIECE", romaji: "ONE PIECE" },
        coverImage: { large: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx21-YCDoj1EkAxLp.png" },
        format: "TV",
        status: "RELEASING",
        averageScore: 88,
        listStatus: "watching",
        episodes: 1180
      },
      {
        id: 151807,
        title: { english: "Solo Leveling", romaji: "Ore dake Level Up na Ken" },
        coverImage: { large: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx151807-31Gzn516dn9S.png" },
        format: "TV",
        status: "FINISHED",
        averageScore: 84,
        listStatus: "watching",
        episodes: 12
      },
      {
        id: 154587,
        title: { english: "Frieren: Beyond Journey's End", romaji: "Sousou no Frieren" },
        coverImage: { large: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx154587-n1fmjvsrLxFz.jpg" },
        format: "TV",
        status: "FINISHED",
        averageScore: 92,
        listStatus: "watching",
        episodes: 28
      }
    ]),
    // Continue Watching: STRICTLY starts empty until an anime is played!
    history: loadStorage(STORAGE.HISTORY, []),
    progress: loadStorage(STORAGE.PROGRESS, {}),
    progressTimer: null,
    resumeBannerTimer: null,
    activeSheetAnime: null,
    animeMetaCache: {},
    activePlaybackTime: 0,
    activePlaybackDuration: 1440,
    cache: {},
    spotlight: [],
    spotlightIdx: 0,
    spotlightTimer: null,
    currentView: 'Home',
    activeDetailAnime: null,
    activeDetailTotalEps: 12,
    activeDetailBatchStart: 1,
    activePlaying: null, // { anime, episode, server, isTrailer }
    activeScheduleDay: 2,
    searchTimer: null
  };

  // Keep the native Android activity immersive and landscape while an episode is open.
  function enterEpisodeDisplayMode() {
    if (window.AndroidPlayerMode && typeof window.AndroidPlayerMode.setPlayerMode === 'function') {
      window.AndroidPlayerMode.setPlayerMode(true);
      return;
    }

    // Browser fallback; Android uses the native bridge above.
    const viewport = document.getElementById('playerViewport');
    if (viewport?.requestFullscreen && !document.fullscreenElement) {
      viewport.requestFullscreen().catch(() => {});
    }
    if (screen.orientation?.lock) {
      screen.orientation.lock('landscape').catch(() => {});
    }
  }

  function exitEpisodeDisplayMode() {
    if (window.AndroidPlayerMode && typeof window.AndroidPlayerMode.setPlayerMode === 'function') {
      window.AndroidPlayerMode.setPlayerMode(false);
      return;
    }

    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    if (screen.orientation?.unlock) {
      screen.orientation.unlock();
    }
  }

  function loadStorage(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function getTitle(item) {
    if (!item) return '';
    if (typeof item.title === 'string') return item.title;
    if (state.settings.titleLang === 'romaji') {
      return item.title?.romaji || item.title?.english || 'Anime';
    }
    return item.title?.english || item.title?.romaji || 'Anime';
  }

  function getFormatBadge(rawFormat) {
    if (!rawFormat) return 'TV';
    const f = String(rawFormat).toUpperCase();
    if (f === 'MOVIE') return 'Movie';
    if (f === 'SPECIAL') return 'Special';
    if (f === 'OVA') return 'OVA';
    if (f === 'ONA') return 'ONA';
    return 'TV';
  }

  // Status mapping: Finished Airing, Airing, Coming Soon
  function getStatusInfo(rawStatus) {
    if (!rawStatus) return { label: 'Finished Airing', shortLabel: 'Finished', class: 'finished' };
    const s = String(rawStatus).toUpperCase();
    if (s === 'RELEASING') return { label: 'Airing', shortLabel: 'Airing', class: 'airing' };
    if (s === 'NOT_YET_RELEASED') return { label: 'Coming Soon', shortLabel: 'Soon', class: 'soon' };
    if (s === 'FINISHED') return { label: 'Finished Airing', shortLabel: 'Finished', class: 'finished' };
    return { label: 'Finished Airing', shortLabel: 'Finished', class: 'finished' };
  }

  // Accurate Anime Age Ratings (R, R+, PG-13, PG, G)
  function getAgeRating(item) {
    if (!item) return 'PG-13';
    if (item.ageRating) return item.ageRating;
    if (item.rating) return item.rating;
    if (item.isAdult) return 'R+';

    const genres = (item.genres || []).map(g => String(g).toLowerCase());
    const tags = ((item.tags || []).map(t => typeof t === 'string' ? t.toLowerCase() : (t.name || '').toLowerCase()));
    const title = getTitle(item).toLowerCase();

    // R+ (Mild Nudity / Ecchi / Extreme Gore)
    if (genres.includes('ecchi') || tags.includes('ecchi') || tags.includes('nudity') || tags.includes('gore') || tags.includes('erotica')) {
      return 'R+';
    }

    // R (17+ Mature: Horror, Psychological Thriller, Dark Fantasy, Violence)
    if (
      genres.includes('horror') ||
      genres.includes('psychological') ||
      tags.includes('seinen') ||
      tags.includes('violence') ||
      tags.includes('anti-hero') ||
      tags.includes('dark fantasy') ||
      tags.includes('survival') ||
      tags.includes('tragedy') ||
      title.includes('berserk') ||
      title.includes('chainsaw') ||
      title.includes('tokyo ghoul') ||
      title.includes('attack on titan') ||
      title.includes('solo leveling') ||
      title.includes('death note') ||
      title.includes('parasyte') ||
      title.includes('jojo') ||
      title.includes('hell') ||
      title.includes('blood')
    ) {
      return 'R';
    }

    // PG (Kids / Family)
    if (
      tags.includes('kids') ||
      tags.includes('kodomo') ||
      genres.includes('kids') ||
      title.includes('pokemon') ||
      title.includes('doraemon') ||
      title.includes('totoro') ||
      title.includes('digimon')
    ) {
      return 'PG';
    }

    // Standard Shounen / Anime
    return 'PG-13';
  }

  // Count only episodes that have actually aired. Never invent a 12-episode
  // list for an ongoing show when AniList has not confirmed released episodes.
  function getReleasedEpisodeCount(anime) {
    if (!anime) return 0;
    const status = String(anime.status || '').toUpperCase();
    const format = String(anime.format || '').toUpperCase();
    if (format === 'MOVIE') return status === 'NOT_YET_RELEASED' ? 0 : 1;

    const airingEpisode = Number(anime.nextAiringEpisode?.episode || 0);
    const streamingEpisodes = Array.isArray(anime.streamingEpisodes) ? anime.streamingEpisodes : [];
    const parsedStreamingNumbers = streamingEpisodes.map(se => {
      const match = String(se?.title || '').match(/Episode\s+(\d+)/i) || String(se?.title || '').match(/#(\d+)/i);
      return match ? Number(match[1]) : 0;
    }).filter(n => n > 0);
    const streamingCount = parsedStreamingNumbers.length
      ? Math.max(...parsedStreamingNumbers)
      : streamingEpisodes.length;

    if (status === 'NOT_YET_RELEASED') return 0;
    if (status === 'RELEASING') {
      if (airingEpisode > 0) return Math.max(0, airingEpisode - 1);
      return streamingCount;
    }

    const knownTotal = Number(anime.episodes || 0);
    return knownTotal > 0 ? knownTotal : streamingCount;
  }

  // Accurately calculate total episodes, strictly matching actual count
  function getTotalEpisodes(anime) {
    if (!anime) return 12;

    // Movie check: exactly 1 episode
    if (anime.format && String(anime.format).toUpperCase() === 'MOVIE') return 1;

    // One Piece special case
    if (anime.id === 21) {
      if (anime.nextAiringEpisode?.episode && anime.nextAiringEpisode.episode > 1) {
        return anime.nextAiringEpisode.episode - 1;
      }
      return 1122;
    }

    // Explicit total episodes from AniList
    if (typeof anime.episodes === 'number' && anime.episodes > 0) {
      return anime.episodes;
    }

    // Aired episodes for currently releasing series (next - 1)
    if (anime.nextAiringEpisode?.episode && anime.nextAiringEpisode.episode > 1) {
      return anime.nextAiringEpisode.episode - 1;
    }

    // Check active detail cache
    if (state.activeDetailAnime && state.activeDetailAnime.id === anime.id && state.activeDetailTotalEps) {
      return state.activeDetailTotalEps;
    }

    // Check stored meta cache
    if (state.animeMetaCache && state.animeMetaCache[anime.id]?.episodes) {
      return state.animeMetaCache[anime.id].episodes;
    }

    // If an episode number was tracked in history, anime must have at least that many episodes
    if (anime.episode && anime.episode > 1) {
      return Math.max(anime.episode, 12);
    }

    return 12;
  }

  // ==========================================
  // 2. ANILIST GRAPHQL CLIENT
  // ==========================================
  const ANILIST_URL = 'https://graphql.anilist.co';

  async function fetchAniList(query, variables = {}) {
    const key = JSON.stringify({ query, variables });
    if (state.cache[key] && Date.now() - state.cache[key].time < 900000) {
      return state.cache[key].data;
    }

    try {
      const res = await fetch(ANILIST_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables })
      });
      const json = await res.json();
      if (json.data) {
        state.cache[key] = { data: json.data, time: Date.now() };
        return json.data;
      }
      throw new Error('No data');
    } catch (err) {
      if (state.cache[key]) return state.cache[key].data;
      throw err;
    }
  }

  const GENRE_COVERS_POOL = {
    'Action': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/151807-y4n5W7J0V41F.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/101922-YfZhKZW9snJ7.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/113415-jQ7npw185U2l.jpg'
    ],
    'Adventure': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/21-YCDoj1EkAxLp.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/154587-n1fmjvsrLxFz.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/11061-n9iR4f37iEeq.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/101347-Y4J6dCehhB5k.jpg'
    ],
    'Comedy': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/113415-jQ7npw185U2l.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/140960-eOqJ28G6x4hS.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/105333-eWzW9lW2U5w5.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/108465-Y1u7l2q3jCek.jpg'
    ],
    'Drama': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/99147-3vjJ44eMh8g3.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/21827-0n2G4hM9pE2l.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/154587-n1fmjvsrLxFz.jpg'
    ],
    'Fantasy': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/151807-y4n5W7J0V41F.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/154587-n1fmjvsrLxFz.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/114129-hO3lW6Z0bB1F.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/108465-Y1u7l2q3jCek.jpg'
    ],
    'Horror': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/20605-Bq2vUaY4sI1B.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/101922-YfZhKZW9snJ7.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/9253-baNm6Ff9h0M4.jpg'
    ],
    'Mystery': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/21459-YxI1Z9j7hCek.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/1535-4r98qOuSmLOJ.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/9253-baNm6Ff9h0M4.jpg'
    ],
    'Psychological': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/1535-4r98qOuSmLOJ.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/9253-baNm6Ff9h0M4.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg'
    ],
    'Romance': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/124080-mFw19h6QcQ5C.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/105333-eWzW9lW2U5w5.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/99147-3vjJ44eMh8g3.jpg'
    ],
    'Sci-Fi': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/130591-U2p1q0H8iG7E.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/1-T3RIwoIZSQJY.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/9253-baNm6Ff9h0M4.jpg'
    ],
    'Slice of Life': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/10087-Y9i8iZ9pL1k0.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/140960-eOqJ28G6x4hS.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/154587-n1fmjvsrLxFz.jpg'
    ],
    'Sports': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/20464-YpU1G8j7kCek.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/101347-Y4J6dCehhB5k.jpg'
    ],
    'Supernatural': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/113415-jQ7npw185U2l.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/101922-YfZhKZW9snJ7.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/151807-y4n5W7J0V41F.jpg'
    ],
    'Thriller': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/9253-baNm6Ff9h0M4.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/1535-4r98qOuSmLOJ.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg'
    ],
    'Mecha': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/1-T3RIwoIZSQJY.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/130591-U2p1q0H8iG7E.jpg'
    ],
    'Music': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/140960-eOqJ28G6x4hS.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/99147-3vjJ44eMh8g3.jpg'
    ],
    'Isekai': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/108465-Y1u7l2q3jCek.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/114129-hO3lW6Z0bB1F.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/151807-y4n5W7J0V41F.jpg'
    ],
    'Shounen': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/11061-n9iR4f37iEeq.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/21-YCDoj1EkAxLp.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/101922-YfZhKZW9snJ7.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/113415-jQ7npw185U2l.jpg'
    ],
    'Seinen': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/101347-Y4J6dCehhB5k.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/1535-4r98qOuSmLOJ.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg'
    ],
    'Shoujo': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/2065-Lp1V7jNlD4Y7.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/124080-mFw19h6QcQ5C.jpg'
    ],
    'Josei': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/125367-jQ8npw185U2l.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/21827-0n2G4hM9pE2l.jpg'
    ],
    'Cyberpunk': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/130591-U2p1q0H8iG7E.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/1-T3RIwoIZSQJY.jpg'
    ],
    'School': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/105333-eWzW9lW2U5w5.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/124080-mFw19h6QcQ5C.jpg'
    ],
    'Demons': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/101922-YfZhKZW9snJ7.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/113415-jQ7npw185U2l.jpg'
    ],
    'Magic': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/114129-hO3lW6Z0bB1F.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/154587-n1fmjvsrLxFz.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/151807-y4n5W7J0V41F.jpg'
    ],
    'Martial Arts': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/108465-Y1u7l2q3jCek.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/11061-n9iR4f37iEeq.jpg'
    ],
    'Military': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/1535-4r98qOuSmLOJ.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg'
    ],
    'Historical': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/101347-Y4J6dCehhB5k.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/21-YCDoj1EkAxLp.jpg'
    ],
    'Space': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/1-T3RIwoIZSQJY.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/130591-U2p1q0H8iG7E.jpg'
    ],
    'Super Power': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/21459-YxI1Z9j7hCek.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/151807-y4n5W7J0V41F.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/113415-jQ7npw185U2l.jpg'
    ],
    'Vampire': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/140960-eOqJ28G6x4hS.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/101922-YfZhKZW9snJ7.jpg'
    ],
    'Game': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/11757-0hK6c5H4N3b2.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/151807-y4n5W7J0V41F.jpg'
    ],
    'Ecchi': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/108465-Y1u7l2q3jCek.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/124080-mFw19h6QcQ5C.jpg'
    ],
    'Time Travel': [
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/9253-baNm6Ff9h0M4.jpg',
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/21519-P0p1Z2y3jCek.jpg'
    ]
  };

  const GENRE_IMAGES = {};
  Object.keys(GENRE_COVERS_POOL).forEach(g => {
    GENRE_IMAGES[g] = GENRE_COVERS_POOL[g][0];
  });

  function addMediaToGenrePool(mediaList) {
    if (!Array.isArray(mediaList)) return;
    mediaList.forEach(m => {
      const cover = m.bannerImage || m.coverImage?.extraLarge || m.coverImage?.large;
      if (!cover || !m.genres || !Array.isArray(m.genres)) return;
      m.genres.forEach(g => {
        if (!GENRE_COVERS_POOL[g]) GENRE_COVERS_POOL[g] = [];
        if (!GENRE_COVERS_POOL[g].includes(cover)) {
          GENRE_COVERS_POOL[g].push(cover);
        }
      });
    });
  }

  const SAMPLE_VIDEOS = [
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4'
  ];

  // ==========================================
  // 3. HOME & CARDS RENDERING
  // ==========================================

  function renderCardHTML(item, epSubtitle = null) {
    if (!item) return '';
    const id = item.id;
    const title = getTitle(item);
    const cover = item.coverImage?.large || item.coverImage?.extraLarge || '';
    const formatBadge = getFormatBadge(item.format);
    const statusObj = getStatusInfo(item.status);
    const eps = getTotalEpisodes(item);
    const sub = epSubtitle || `${formatBadge} · ${statusObj.label}`;
    const score = item.averageScore ? (item.averageScore / 10).toFixed(1) : null;
    const scoreChip = score ? `<span class="chip-score">★ ${score}</span>` : '';
    const statusChip = `<span class="chip-status chip-status-${statusObj.class}">${statusObj.shortLabel || statusObj.label}</span>`;

    const rating = getAgeRating(item);
    const ratingClass = rating.toLowerCase().replace(/[^a-z0-9]/g, '');

    return `
      <div class="anime-thumb-card" data-anime-id="${id}">
        <div class="thumb-poster-wrap" style="background-image:url('${cover}')">
          <span class="thumb-tag-top">${formatBadge}</span>
          <span class="thumb-tag-rating rating-${ratingClass}">${rating}</span>
          <div class="thumb-chips-bottom">
            ${scoreChip}
            ${eps > 1 ? `<span class="chip-ep">${eps} EP</span>` : ''}
          </div>
        </div>
        <div class="thumb-title">${title}</div>
        <p class="thumb-sub">${sub}</p>
      </div>
    `;
  }

  // Continue Watching: Completely hides unless anime are actively watched
  function renderContinueWatching() {
    const continueSection = document.getElementById('continueSection');
    const row = document.getElementById('continueRow');
    const mylistContinueWrap = document.getElementById('myListContinueWrap');
    const mylistRow = document.getElementById('myListContinueRow');

    if (!state.history.length) {
      if (continueSection) continueSection.classList.add('hidden');
      if (mylistContinueWrap) mylistContinueWrap.classList.add('hidden');
      if (row) row.innerHTML = '';
      if (mylistRow) mylistRow.innerHTML = '';
      return;
    }

    if (continueSection) continueSection.classList.remove('hidden');
    if (mylistContinueWrap) mylistContinueWrap.classList.remove('hidden');

    const html = state.history.map(item => {
      const savedTimeStr = item.timeText || (item.currentTime ? formatTime(item.currentTime) : '');
      const epLabel = savedTimeStr ? `EP ${item.episode || 1} · ${savedTimeStr}` : `EP ${item.episode || 1} · ${item.status ? getStatusInfo(item.status).label : 'Airing'}`;
      const progWidth = item.progress || 15;
      return `
        <div class="anime-thumb-card" data-anime-id="${item.id}" data-resume-ep="${item.episode || 1}">
          <div class="thumb-poster-wrap" style="background-image:url('${item.coverImage}')">
            <span class="thumb-tag-top">${getFormatBadge(item.format)}</span>
            <span class="thumb-tag-rating rating-${getAgeRating(item).toLowerCase().replace(/[^a-z0-9]/g, '')}">${getAgeRating(item)}</span>
            <button class="thumb-remove-btn" data-remove-continue-id="${item.id}" title="Remove from Continue Watching" aria-label="Remove from Continue Watching">✕</button>
            <div class="thumb-chips-bottom">
              <span class="chip-cc">EP ${item.episode || 1}</span>
              <span class="chip-dl">${savedTimeStr || 'RESUME'}</span>
            </div>
            <div class="thumb-progress-bar"><span style="width:${progWidth}%"></span></div>
          </div>
          <div class="thumb-title">${getTitle(item)}</div>
          <p class="thumb-sub">${epLabel}</p>
        </div>
      `;
    }).join('');

    if (row) row.innerHTML = html;
    if (mylistRow) mylistRow.innerHTML = html;
  }

  // Remove an anime from Continue Watching & wipe its progress
  function removeContinueWatching(id) {
    const numId = parseInt(id, 10);
    const idx = state.history.findIndex(h => h.id === numId);
    let title = 'Anime';
    if (idx >= 0) {
      title = getTitle(state.history[idx]);
      state.history.splice(idx, 1);
      saveStorage(STORAGE.HISTORY, state.history);
    }
    // Clean all progress keys for this anime (e.g. 21_1, 21_2)
    Object.keys(state.progress).forEach(k => {
      if (k.startsWith(`${numId}_`)) {
        delete state.progress[k];
      }
    });
    saveStorage(STORAGE.PROGRESS, state.progress);
    renderContinueWatching();
    updateProfileStats();
    showToast(`Removed “${title}” from Continue Watching`);
  }

  function setSpotlight(idx) {
    if (!state.spotlight.length) return;
    state.spotlightIdx = idx;
    const item = state.spotlight[idx];
    const banner = item.bannerImage || item.coverImage?.extraLarge || '';
    const title = getTitle(item);
    const genres = (item.genres || ['Action', 'Drama']).slice(0, 3).join(', ');

    document.getElementById('heroBackdrop').style.backgroundImage = `url('${banner}')`;
    document.getElementById('heroAnimeTitle').textContent = title;
    const rating = getAgeRating(item);
    document.getElementById('heroAnimeGenres').textContent = `${rating} · ${genres}`;

    document.querySelectorAll('#heroDots .dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === idx);
    });

    const isSaved = state.saved.some(s => s.id === item.id);
    document.getElementById('heroBookmarkText').textContent = isSaved ? 'In My List' : 'My List';
  }

  async function loadHomeData() {
    const query = `
      query {
        spotlight: Page(page: 1, perPage: 4) {
          media(type: ANIME, sort: TRENDING_DESC) {
            id
            idMal
            title { english romaji }
            bannerImage
            coverImage { extraLarge large }
            genres
            averageScore
            seasonYear
            format
            status
            episodes
            description
            trailer { id site }
            nextAiringEpisode { episode }
          }
        }
        trending: Page(page: 1, perPage: 10) {
          media(type: ANIME, sort: TRENDING_DESC) {
            id
            idMal
            title { english romaji }
            coverImage { large }
            format
            status
            episodes
            nextAiringEpisode { episode }
          }
        }
        airing: Page(page: 1, perPage: 10) {
          media(type: ANIME, sort: POPULARITY_DESC, status: RELEASING) {
            id
            idMal
            title { english romaji }
            coverImage { large }
            format
            status
            episodes
            nextAiringEpisode { episode }
          }
        }
        popular: Page(page: 1, perPage: 10) {
          media(type: ANIME, sort: POPULARITY_DESC) {
            id
            idMal
            title { english romaji }
            coverImage { large }
            format
            status
            episodes
            nextAiringEpisode { episode }
          }
        }
        movies: Page(page: 1, perPage: 10) {
          media(type: ANIME, sort: SCORE_DESC, format: MOVIE) {
            id
            idMal
            title { english romaji }
            coverImage { large }
            format
            status
            episodes
          }
        }
      }
    `;

    try {
      const data = await fetchAniList(query);
      if (data.spotlight?.media?.length) {
        state.spotlight = data.spotlight.media;
        setSpotlight(0);
        clearInterval(state.spotlightTimer);
        state.spotlightTimer = setInterval(() => {
          setSpotlight((state.spotlightIdx + 1) % state.spotlight.length);
        }, 6500);
      }

      // Add live anime covers into the genre random covers pool
      addMediaToGenrePool(data.spotlight?.media);
      addMediaToGenrePool(data.trending?.media);
      addMediaToGenrePool(data.airing?.media);
      addMediaToGenrePool(data.popular?.media);
      addMediaToGenrePool(data.movies?.media);

      renderRowList('trendingRow', data.trending?.media || []);
      renderRowList('latestRow', data.trending?.media?.slice(2) || []);
      renderTop10(data.trending?.media || []);
      renderRowList('airingRow', data.airing?.media || []);
      renderRowList('popularRow', data.popular?.media || []);
      renderRowList('moviesRow', data.movies?.media || []);
    } catch (e) {
      console.warn('Home feed load err', e);
    }
  }

  function renderRowList(containerId, items) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = items.map(item => renderCardHTML(item)).join('');
  }

  function renderTop10(items) {
    const row = document.getElementById('top10Row');
    if (!row) return;
    row.innerHTML = items.slice(0, 10).map((item, i) => {
      const rating = getAgeRating(item);
      const rClass = rating.toLowerCase().replace(/[^a-z0-9]/g, '');
      return `
        <div class="rank-card-mobile" data-anime-id="${item.id}">
          <span class="rank-huge-number">${i + 1}</span>
          <div class="thumb-poster-wrap" style="background-image:url('${item.coverImage?.large}')">
            <span class="thumb-tag-top">${getFormatBadge(item.format)}</span>
            <span class="thumb-tag-rating rating-${rClass}">${rating}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // ==========================================
  // 4. GENRES VIEW (Random Anime Covers)
  // ==========================================

  function renderGenresGrid() {
    const grid = document.getElementById('genresGrid');
    if (!grid) return;
    grid.innerHTML = Object.keys(GENRE_COVERS_POOL).map(g => {
      const pool = GENRE_COVERS_POOL[g] || [];
      const randomCover = (pool.length > 0)
        ? pool[Math.floor(Math.random() * pool.length)]
        : 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg';
      return `
        <div class="genre-card-tile" data-genre-name="${g}" style="background-image:url('${randomCover}')">
          <span>${g}</span>
        </div>
      `;
    }).join('');
  }

  async function openGenreCatalog(genre) {
    const grid = document.getElementById('genresGrid');
    const catalog = document.getElementById('genreCatalogView');
    const catalogGrid = document.getElementById('genreCatalogGrid');
    const title = document.getElementById('catalogGenreTitle');

    grid.classList.add('hidden');
    catalog.classList.remove('hidden');
    title.textContent = `${genre} Anime`;
    catalogGrid.innerHTML = `<div class="empty-state-card" style="grid-column:1/-1;">Loading ${genre}...</div>`;

    const TAGS_LIST = ['Isekai', 'Shounen', 'Seinen', 'Shoujo', 'Josei', 'Cyberpunk', 'School', 'Demons', 'Magic', 'Martial Arts', 'Military', 'Historical', 'Space', 'Super Power', 'Vampire', 'Game', 'Ecchi', 'Time Travel'];
    const isTag = TAGS_LIST.includes(genre);
    const cleanGenre = (genre === 'All' || genre === 'Movie' || isTag) ? null : genre;
    const cleanTag = isTag ? genre : null;
    const isMovie = genre === 'Movie';

    const query = `
      query ($genre: String, $tag: String, $sort: [MediaSort]) {
        Page(page: 1, perPage: 24) {
          media(type: ANIME, ${cleanGenre ? 'genre: $genre,' : ''} ${cleanTag ? 'tag: $tag,' : ''} ${isMovie ? 'format: MOVIE,' : ''} sort: $sort) {
            id
            idMal
            title { english romaji }
            coverImage { large }
            format
            status
            episodes
            nextAiringEpisode { episode }
          }
        }
      }
    `;

    try {
      const sort = document.getElementById('catalogSort').value || 'TRENDING_DESC';
      const data = await fetchAniList(query, { genre: cleanGenre, tag: cleanTag, sort: [sort] });
      const items = data.Page?.media || [];
      if (items.length) {
        catalogGrid.innerHTML = items.map(item => renderCardHTML(item)).join('');
      } else {
        catalogGrid.innerHTML = `<div class="empty-state-card" style="grid-column:1/-1;">No anime found in ${genre}.</div>`;
      }
    } catch (e) {
      catalogGrid.innerHTML = `<div class="empty-state-card" style="grid-column:1/-1;">Unable to load genre anime.</div>`;
    }
  }

  // ==========================================
  // 5. SCHEDULE VIEW (Screenshot 4 Style)
  // ==========================================

  const DAYS_DATA = [
    { day: 'Fri', date: '23' },
    { day: 'Sat', date: '24' },
    { day: 'Sun', date: '25' },
    { day: 'Mon', date: '26' },
    { day: 'Tue', date: '27' },
    { day: 'Wed', date: '28' }
  ];

  function renderScheduleDays() {
    const bar = document.getElementById('scheduleDaysBar');
    if (!bar) return;
    bar.innerHTML = DAYS_DATA.map((d, i) => `
      <div class="schedule-day-pill ${i === state.activeScheduleDay ? 'active' : ''}" data-sched-idx="${i}">
        <span>${d.day}</span>
        <strong>${d.date}</strong>
      </div>
    `).join('');
  }

  async function loadScheduleItems() {
    const list = document.getElementById('scheduleItemsList');
    if (!list) return;

    list.innerHTML = `<div class="empty-state-card">Loading live schedule...</div>`;

    const now = Math.floor(Date.now() / 1000);
    const query = `
      query {
        Page(page: 1, perPage: 12) {
          airingSchedules(sort: TIME, airingAt_greater: ${now - 36000}) {
            id
            episode
            airingAt
            media {
              id
              idMal
              title { english romaji }
              coverImage { large }
              format
              status
            }
          }
        }
      }
    `;

    try {
      const data = await fetchAniList(query);
      const items = data.Page?.airingSchedules || [];

      if (!items.length) {
        list.innerHTML = `<div class="empty-state-card">No scheduled episodes today.</div>`;
        return;
      }

      list.innerHTML = items.map(item => {
        const timeDate = new Date(item.airingAt * 1000);
        const timeStr = `${String(timeDate.getHours()).padStart(2, '0')}:${String(timeDate.getMinutes()).padStart(2, '0')}`;
        const title = getTitle(item.media);
        const cover = item.media?.coverImage?.large || '';
        const id = item.media?.id;

        return `
          <div class="schedule-time-group">
            <div class="schedule-time-header">${timeStr}</div>
            <div class="schedule-entry-card" data-anime-id="${id}">
              <div class="schedule-entry-thumb" style="background-image:url('${cover}')">
                <div class="schedule-play-circle"><svg viewBox="0 0 24 24"><path d="m8 5 11 7-11 7z"/></svg></div>
              </div>
              <div class="schedule-entry-info">
                <h4>${title}</h4>
                <p>Episode ${item.episode} · ${getStatusInfo(item.media?.status).label}</p>
                <button class="btn-my-list-red" data-save-id="${id}">+ My List</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    } catch (e) {
      list.innerHTML = `<div class="empty-state-card">Schedule unavailable offline.</div>`;
    }
  }

  // ==========================================
  // 6. MY LIST VIEW (Screenshot 5 Style)
  // ==========================================

  function renderMyList(filter = 'all') {
    const grid = document.getElementById('myListGrid');
    const empty = document.getElementById('myListEmpty');
    if (!grid) return;

    let items = state.saved;
    if (filter !== 'all') {
      items = items.filter(s => s.listStatus === filter);
    }

    if (!items.length) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = items.map(item => renderCardHTML(item)).join('');
  }

  function getStatusLabel(status) {
    if (status === 'watching') return 'Watching';
    if (status === 'planning') return 'Plan to watch';
    if (status === 'completed') return 'Completed';
    if (status === 'onhold') return 'On hold';
    return 'Watching';
  }

  function openListStatusModal(animeOrId) {
    let anime = null;
    let numId = 0;
    if (typeof animeOrId === 'object' && animeOrId !== null) {
      anime = animeOrId;
      numId = anime.id;
    } else {
      numId = parseInt(animeOrId, 10);
      anime = state.saved.find(s => s.id === numId)
        || (state.activeDetailAnime?.id === numId ? state.activeDetailAnime : null)
        || state.history.find(h => h.id === numId)
        || state.spotlight.find(s => s.id === numId)
        || (state.animeMetaCache && state.animeMetaCache[numId])
        || { id: numId, title: { english: 'Anime' }, format: 'TV' };
    }

    state.activeSheetAnime = anime;

    const modal = document.getElementById('listStatusSheet');
    const titleEl = document.getElementById('listSheetAnimeTitle');
    const subEl = document.getElementById('listSheetAnimeSub');
    const removeSavedBtn = document.getElementById('removeSavedBtn');
    const removeContinueBtn = document.getElementById('removeContinueBtn');

    const title = getTitle(anime);
    if (titleEl) titleEl.textContent = title;

    const savedEntry = state.saved.find(s => s.id === numId);
    const currentStatus = savedEntry ? savedEntry.listStatus || 'watching' : null;

    if (subEl) {
      subEl.textContent = savedEntry
        ? `In My List · ${getStatusLabel(currentStatus)}`
        : 'Choose a category for your list';
    }

    document.querySelectorAll('#listStatusSheet [data-status-choice]').forEach(item => {
      const choice = item.dataset.statusChoice;
      const isCurrent = choice === currentStatus;
      item.classList.toggle('selected', isCurrent);
      const check = item.querySelector('.status-check-badge');
      if (check) check.classList.toggle('hidden', !isCurrent);
    });

    if (removeSavedBtn) {
      removeSavedBtn.classList.toggle('hidden', !savedEntry);
    }

    const inHistory = state.history.some(h => h.id === numId);
    if (removeContinueBtn) {
      removeContinueBtn.classList.toggle('hidden', !inHistory);
    }

    if (modal) modal.classList.remove('hidden');
  }

  function closeListStatusModal() {
    const modal = document.getElementById('listStatusSheet');
    if (modal) modal.classList.add('hidden');
    state.activeSheetAnime = null;
  }

  function setAnimeListStatus(anime, status) {
    if (!anime) return;
    const numId = anime.id;
    const idx = state.saved.findIndex(s => s.id === numId);
    const totalEps = getTotalEpisodes(anime);

    const entry = {
      id: numId,
      title: anime.title,
      coverImage: anime.coverImage || { large: anime.bannerImage || '' },
      format: anime.format || 'TV',
      status: anime.status || 'FINISHED',
      averageScore: anime.averageScore || 80,
      listStatus: status,
      episodes: totalEps
    };

    if (idx >= 0) {
      state.saved[idx] = { ...state.saved[idx], ...entry, listStatus: status };
    } else {
      state.saved.unshift(entry);
    }

    saveStorage(STORAGE.SAVED, state.saved);
    renderMyList();
    updateDetailBookmarkUI(numId);
    updateProfileStats();
    showToast(`Saved to “${getStatusLabel(status)}”!`);
    closeListStatusModal();
  }

  function removeAnimeFromList(numId) {
    const idx = state.saved.findIndex(s => s.id === numId);
    if (idx >= 0) {
      const removed = state.saved.splice(idx, 1)[0];
      saveStorage(STORAGE.SAVED, state.saved);
      showToast(`Removed “${getTitle(removed)}” from My List`);
    }
    renderMyList();
    updateDetailBookmarkUI(numId);
    updateProfileStats();
    closeListStatusModal();
  }

  function toggleSaveAnime(id) {
    openListStatusModal(id);
  }

  // ==========================================
  // 7. ANIME DETAIL SCREEN (Screenshot 1 Style)
  // ==========================================

  async function openAnimeDetails(animeId) {
    const screen = document.getElementById('animeDetailScreen');
    const numId = parseInt(animeId, 10);

    const query = `
      query ($id: Int) {
        Media(id: $id, type: ANIME) {
          id
          idMal
          title { english romaji native }
          bannerImage
          coverImage { extraLarge large }
          description
          averageScore
          genres
          seasonYear
          format
          status
          episodes
          streamingEpisodes { title thumbnail url }
          trailer { id site }
          nextAiringEpisode { episode }
          recommendations(perPage: 6, sort: RATING_DESC) {
            nodes {
              mediaRecommendation {
                id
                title { english romaji }
                coverImage { large }
                format
                status
                episodes
              }
            }
          }
        }
      }
    `;

    screen.classList.remove('hidden');
    document.getElementById('detailTitle').textContent = 'Loading...';

    try {
      const data = await fetchAniList(query, { id: numId });
      const anime = data.Media;
      state.activeDetailAnime = anime;

      const banner = anime.bannerImage || anime.coverImage?.extraLarge || '';
      const title = getTitle(anime);
      const score = ((anime.averageScore || 75) / 10).toFixed(1);
      const year = anime.seasonYear || '2026';
      const format = getFormatBadge(anime.format);
      const statusObj = getStatusInfo(anime.status);
      const totalEps = getTotalEpisodes(anime);
      state.activeDetailTotalEps = totalEps;
      const desc = (anime.description || 'No description available.').replace(/<[^>]+>/g, '');

      document.getElementById('detailBackdrop').style.backgroundImage = `url('${banner}')`;
      document.getElementById('detailTitle').textContent = title;
      document.getElementById('detailScore').innerHTML = `<svg viewBox="0 0 24 24"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3 1.2-6.8-5-4.9 6.9-1z"/></svg> ${score}`;
      document.getElementById('detailYear').textContent = year;
      document.getElementById('detailFormat').textContent = format;
      
      // Status Badge (Airing, Finished Airing, Coming Soon)
      const statusBadge = document.getElementById('detailStatus');
      statusBadge.textContent = statusObj.label;
      statusBadge.className = `badge-tag-status ${statusObj.class}`;

      // Age Rating Badge (R, R+, PG-13, PG)
      const ageRating = getAgeRating(anime);
      const ratingBadge = document.getElementById('detailAgeRating');
      if (ratingBadge) {
        ratingBadge.textContent = ageRating;
        const rClass = ageRating.toLowerCase().replace(/[^a-z0-9]/g, '');
        ratingBadge.className = `badge-tag-rating rating-${rClass}`;
      }

      document.getElementById('detailCc').textContent = `cc ${totalEps}`;
      document.getElementById('totalEpDisplay').textContent = totalEps;
      document.getElementById('detailSynopsis').textContent = desc;

      // Capsules
      const capsules = (anime.genres || ['Action', 'Adventure', 'Fantasy']).map(g => `
        <span class="genre-capsule">${g}</span>
      `).join('');
      document.getElementById('detailGenres').innerHTML = capsules;

      // Populate Episode Range Select (Support 1000+ episodes like One Piece!)
      setupEpisodeRanges(totalEps);
      renderEpisodeCards(1, Math.min(totalEps, 50));

      // Recommendations 3-column
      const recs = anime.recommendations?.nodes
        ?.map(n => n.mediaRecommendation)
        ?.filter(Boolean) || [];
      const recsGrid = document.getElementById('detailRecsGrid');
      recsGrid.innerHTML = recs.length
        ? recs.map(r => renderCardHTML(r)).join('')
        : `<div class="empty-state-card" style="grid-column:1/-1;">No similar recommendations.</div>`;

      updateDetailBookmarkUI(numId);
    } catch (e) {
      console.warn('Detail load err', e);
    }
  }

  function setupEpisodeRanges(totalEps) {
    const rangeSelect = document.getElementById('episodeRangeSelect');
    if (!rangeSelect) return;
    const batchSize = 50;
    const batches = Math.ceil(totalEps / batchSize);

    rangeSelect.innerHTML = Array.from({ length: batches }, (_, i) => {
      const start = i * batchSize + 1;
      const end = Math.min((i + 1) * batchSize, totalEps);
      return `<option value="${start}">Episodes ${start} - ${end}</option>`;
    }).join('');

    rangeSelect.onchange = e => {
      const start = parseInt(e.target.value, 10);
      const end = Math.min(start + batchSize - 1, state.activeDetailTotalEps);
      renderEpisodeCards(start, end);
    };
  }

  function renderEpisodeCards(startEp, endEp, filterQuery = '') {
    const epRow = document.getElementById('detailEpisodesRow');
    if (!epRow || !state.activeDetailAnime) return;
    const banner = state.activeDetailAnime.bannerImage || state.activeDetailAnime.coverImage?.extraLarge || '';

    let episodes = [];
    for (let ep = startEp; ep <= endEp; ep++) {
      if (filterQuery && !String(ep).includes(filterQuery)) continue;
      episodes.push(ep);
    }

    if (!episodes.length) {
      epRow.innerHTML = `<div class="empty-state-card" style="padding:14px;">No matching episode found.</div>`;
      return;
    }

    epRow.innerHTML = episodes.map(ep => `
      <div class="episode-thumb-card" data-play-ep="${ep}">
        <div class="episode-thumb-preview" style="background-image:url('${banner}')">
          <span class="episode-filler-badge">${ep % 4 === 0 ? 'Filler' : 'Sub'}</span>
          <button class="episode-download-btn" data-download-ep="${ep}" title="Download Episode ${ep}">
            <svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
          </button>
          <div class="episode-play-icon"><svg viewBox="0 0 24 24"><path d="m8 5 11 7-11 7z"/></svg></div>
        </div>
        <div class="episode-thumb-title">Episode ${ep}</div>
      </div>
    `).join('');
  }

  function updateDetailBookmarkUI(id) {
    const isSaved = state.saved.some(s => s.id === id);
    const btn = document.getElementById('detailBookmarkBtn');
    if (btn) btn.classList.toggle('saved', isSaved);
  }

  // ==========================================
  // 8. ZERO-HOST STREAMING PLAYER & PROGRESS TRACKING
  // ==========================================

  function formatTime(secs) {
    if (isNaN(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function formatNegativeTime(secs) {
    if (isNaN(secs) || secs <= 0) return '-00:00';
    const total = Math.floor(secs);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const sPad = s < 10 ? '0' + s : s;
    if (h > 0) {
      const mPad = m < 10 ? '0' + m : m;
      return `-${h}:${mPad}:${sPad}`;
    }
    return `-${m}:${sPad}`;
  }

  // Zero-host multi-server stream resolver with verified timestamp parameters
  function getStreamUrl(anime, ep = 1, server = 'anixo', audio = 'sub', startTime = 0) {
    const aniId = anime.id;
    const malId = anime.idMal || anime.id;
    const safeLang = audio === 'dub' ? 'dub' : 'sub';
    const startSec = Math.max(0, Math.floor(startTime || 0));

    let base = '';
    if (server === 'megaplay') {
      // Node 2: MegaPlay Stream
      if (anime.idMal) {
        base = `https://megaplay.buzz/stream/mal/${anime.idMal}/${ep}/${safeLang}`;
      } else {
        base = `https://megaplay.buzz/stream/ani/${aniId}/${ep}/${safeLang}`;
      }
    } else if (server === 'anikoto' || server === 'zokoanime') {
      // These providers expose player embeds, not direct downloadable media URLs.
      base = `https://anixo.buzz/embed/ani/${aniId}/${ep}/${safeLang}?color=%23ee1d2b`;
    } else if (server === 'megavid') {
      // Node 4: MegaVid Media
      base = `https://megavid.buzz/ani/${aniId}/${ep}/${safeLang}?color=%23ee1d2b&autoplay=true`;
    } else {
      // Default: Node 1 (AniXo Cloud HD)
      base = `https://anixo.buzz/embed/ani/${aniId}/${ep}/${safeLang}?color=%23ee1d2b`;
    }

    if (startSec > 10) {
      const sep = base.includes('?') ? '&' : '?';
      return `${base}${sep}time=${startSec}&t=${startSec}&start=${startSec}#t=${startSec}`;
    }
    return base;
  }

  // Save progress persistently for an anime episode
  function saveProgress(anime, ep, time, duration = 1440) {
    if (!anime || !ep) return;
    const key = `${anime.id}_${ep}`;
    const safeTime = Math.max(0, Math.floor(time || 0));
    const safeDur = Math.max(safeTime, Math.floor(duration || 1440));
    const progressPercent = Math.min(100, Math.max(5, Math.floor((safeTime / safeDur) * 100)));

    state.progress[key] = {
      time: safeTime,
      duration: safeDur,
      timeText: formatTime(safeTime),
      updatedAt: Date.now()
    };
    saveStorage(STORAGE.PROGRESS, state.progress);

    // Update history entry with accurate episodes count
    const existingIdx = state.history.findIndex(h => h.id === anime.id);
    const totalEps = anime.episodes || state.activeDetailTotalEps || getTotalEpisodes(anime);
    const histItem = {
      id: anime.id,
      title: anime.title,
      coverImage: anime.coverImage?.large || anime.bannerImage || '',
      episode: ep,
      episodes: totalEps,
      format: anime.format || 'TV',
      status: anime.status || 'FINISHED',
      progress: progressPercent,
      currentTime: safeTime,
      duration: safeDur,
      timeText: formatTime(safeTime)
    };

    if (state.animeMetaCache) {
      state.animeMetaCache[anime.id] = { episodes: totalEps, format: anime.format, title: anime.title };
    }

    if (existingIdx >= 0) state.history.splice(existingIdx, 1);
    state.history.unshift(histItem);
    saveStorage(STORAGE.HISTORY, state.history);

    // Update UI elements if modal is visible
    const curEl = document.getElementById('currentTimeText');
    const durEl = document.getElementById('durationText');
    const scrub = document.getElementById('videoScrubber');
    if (curEl) curEl.textContent = formatTime(safeTime);
    if (durEl) durEl.textContent = formatTime(safeDur);
    if (scrub) scrub.value = progressPercent;

    renderContinueWatching();
  }

  // Listen to postMessage from embedded players for accurate time updates
  window.addEventListener('message', (event) => {
    try {
      let d = event.data;
      if (typeof d === 'string') {
        try { d = JSON.parse(d); } catch (e) {}
      }
      if (!d || typeof d !== 'object') return;

      const pos = d.position ?? d.currentTime ?? d.time ?? d.seconds;
      const dur = d.duration ?? d.totalTime;

      if (typeof pos === 'number' && pos >= 0 && state.activePlaying && !state.activePlaying.isTrailer) {
        state.activePlaybackTime = Math.floor(pos);
        if (typeof dur === 'number' && dur > 0) {
          state.activePlaybackDuration = Math.floor(dur);
        }
        saveProgress(
          state.activePlaying.anime,
          state.activePlaying.episode,
          state.activePlaybackTime,
          state.activePlaybackDuration
        );
      }
    } catch (err) {}
  });

  let playerControlsTimer = null;

  function showPlayerControls() {
    const overlay = document.getElementById('playerOverlay');
    if (overlay) {
      overlay.style.opacity = '1';
      overlay.style.pointerEvents = 'auto';
    }
    clearTimeout(playerControlsTimer);
    playerControlsTimer = setTimeout(() => {
      if (overlay) {
        overlay.style.opacity = '0';
        overlay.style.pointerEvents = 'none';
      }
    }, 3500);
  }

  // ==========================================
  // IN-PLAYER MODALS & DRAWERS (Images 1, 2, 3)
  // ==========================================

  function populateEpisodesDrawer(anime, activeEp = 1) {
    const list = document.getElementById('playerDrawerEpisodesList');
    if (!list || !anime) return;
    const totalEps = getReleasedEpisodeCount(anime);
    const banner = anime.bannerImage || anime.coverImage?.extraLarge || anime.coverImage?.large || '';

    const countEl = document.getElementById('playerEpisodesCount');
    if (countEl) countEl.textContent = totalEps === 1 ? '1 released episode' : `${totalEps} released episodes`;

    if (totalEps === 0) {
      list.innerHTML = '<div class="ep-drawer-empty">No released episodes are listed yet.</div>';
      return;
    }

    const items = [];
    for (let epNum = 1; epNum <= totalEps; epNum++) {
      const isActive = epNum === activeEp;
      const streamEp = anime.streamingEpisodes?.find(se => {
        if (!se.title) return false;
        const m = se.title.match(/Episode\s+(\d+)/i) || se.title.match(/#(\d+)/i);
        return m && parseInt(m[1], 10) === epNum;
      }) || (anime.streamingEpisodes && anime.streamingEpisodes[epNum - 1]);

      const epThumb = streamEp?.thumbnail || banner;
      const rawTitle = streamEp?.title || `Episode ${epNum}`;
      let epTitleText = rawTitle;
      if (!epTitleText.toLowerCase().startsWith('ep')) {
        epTitleText = `EP ${epNum} - ${rawTitle}`;
      }

      items.push(`
        <div class="ep-drawer-item ${isActive ? 'active' : ''}" data-drawer-ep="${epNum}">
          <div class="ep-drawer-thumb" style="background-image: url('${epThumb}')">
            <div class="ep-drawer-thumb-overlay"></div>
            <span class="ep-drawer-num-badge">EP ${epNum}</span>
            ${isActive ? `
              <div class="ep-drawer-play-icon">
                <svg viewBox="0 0 24 24"><path d="m8 5 11 7-11 7z"/></svg>
              </div>
            ` : ''}
          </div>
          <div class="ep-drawer-info">
            <div class="ep-drawer-title" title="${epTitleText}">${epTitleText}</div>
            ${isActive ? `<span class="ep-drawer-now-playing">Now playing</span>` : ''}
          </div>
        </div>
      `);
    }

    list.innerHTML = items.join('');

    setTimeout(() => {
      const activeEl = list.querySelector('.ep-drawer-item.active');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);
  }

  function populateQualityList(hls) {
    const list = document.getElementById('qsQualityList');
    if (!list) return;

    if (!hls || !hls.levels || !hls.levels.length) {
      list.innerHTML = `
        <div class="qs-row active" data-quality-idx="-1">
          <span class="qs-check-mark">✓</span>
          <span class="qs-label">Auto 1080p</span>
        </div>
        <div class="qs-row" data-quality-idx="1080"><span class="qs-check-mark"></span><span class="qs-label">1080p</span></div>
        <div class="qs-row" data-quality-idx="720"><span class="qs-check-mark"></span><span class="qs-label">720p</span></div>
        <div class="qs-row" data-quality-idx="480"><span class="qs-check-mark"></span><span class="qs-label">480p</span></div>
        <div class="qs-row" data-quality-idx="360"><span class="qs-check-mark"></span><span class="qs-label">360p</span></div>
      `;
      return;
    }

    const currentLevel = hls.currentLevel;
    const highestHeight = Math.max(...hls.levels.map(l => l.height || 720));
    let rowsHtml = `
      <div class="qs-row ${currentLevel === -1 ? 'active' : ''}" data-quality-idx="-1">
        <span class="qs-check-mark">✓</span>
        <span class="qs-label">Auto ${highestHeight}p</span>
      </div>
    `;

    const seenHeights = new Set();
    const sortedLevels = hls.levels
      .map((lvl, idx) => ({ ...lvl, index: idx }))
      .sort((a, b) => (b.height || 0) - (a.height || 0));

    sortedLevels.forEach(lvl => {
      const h = lvl.height || (lvl.bitrate ? Math.round(lvl.bitrate / 1000) + 'k' : 'SD');
      if (seenHeights.has(h)) return;
      seenHeights.add(h);

      const isCurrent = currentLevel === lvl.index;
      rowsHtml += `
        <div class="qs-row ${isCurrent ? 'active' : ''}" data-quality-idx="${lvl.index}">
          <span class="qs-check-mark">✓</span>
          <span class="qs-label">${h}p</span>
        </div>
      `;
    });

    list.innerHTML = rowsHtml;
  }

  function updateServerListUI(activeServer) {
    const list = document.getElementById('qsServerList');
    if (!list) return;

    // Only entries with a real player route are selectable.
    const servers = [
      { key: 'anixo', label: 'AniXo (legacy HLS)', tag: 'Legacy' },
      { key: 'megaplay', label: 'MegaPlay (legacy HLS)', tag: 'Legacy' },
      { key: 'anikoto', label: 'Anikoto API Embed', tag: 'API embed' },
      { key: 'zokoanime', label: 'ZokoAnime Embed', tag: 'Official embed' }
    ];

    const directory = [
      'AnimePahe (download integration only)', 'Miruro', 'Re:Anime', 'Re:Anime Alt', 'Re:Anime Alt 2',
      'AniHQ', 'AnimeNana', 'AnimeParadise', 'AnimeSilo', 'AnimeNoSub',
      'AniZone', 'Gotaku', 'Gotaku 2', 'Gotaku 3', 'WcoFun', 'WcoFun Alt', 'Allwish'
    ];

    const legacyHtml = servers.map(s => {
      const isActive = (s.key === activeServer) || (!activeServer && s.key === 'anixo');
      return `
        <div class="qs-row ${isActive ? 'active' : ''}" data-server-choice="${s.key}" data-provider-available="true">
          <span class="qs-check-mark">✓</span>
          <span class="qs-label">${s.label}</span>
          ${s.tag ? `<span class="qs-pill-tag">${s.tag}</span>` : ''}
        </div>
      `;
    }).join('');

    const directoryHtml = directory.map(name => `
      <div class="qs-row" data-provider-available="false" aria-disabled="true" title="Not connected — playback has not been verified">
        <span class="qs-check-mark"></span>
        <span class="qs-label">${name}</span>
        <span class="qs-pill-tag">Not connected</span>
      </div>
    `).join('');

    list.innerHTML = `
      <div class="qs-provider-group-label">CURRENT LEGACY NODES</div>
      ${legacyHtml}
      <div class="qs-provider-group-label">REQUESTED PROVIDERS · NOT CONNECTED</div>
      ${directoryHtml}
    `;
  }

  function openVideoPlayer(anime, ep = 1, forceTrailer = false, server = 'anixo', resumeTime = null) {
    if (!anime) return;
    const modal = document.getElementById('videoPlayerModal');
    const video = document.getElementById('anililiVideo');
    const trailer = document.getElementById('trailerIframe');
    const title = getTitle(anime);
    const totalEps = anime.episodes || state.activeDetailTotalEps || getTotalEpisodes(anime);
    const currentAudio = state.playerAudio || 'sub';

    if (state.animeMetaCache) {
      state.animeMetaCache[anime.id] = { episodes: totalEps, format: anime.format, title: anime.title };
    }

    // Retrieve saved playback time
    const key = `${anime.id}_${ep}`;
    const savedTime = resumeTime !== null ? resumeTime : (state.progress[key]?.time || 0);
    const savedDur = state.progress[key]?.duration || 1440;

    state.activePlaybackTime = savedTime;
    state.activePlaybackDuration = savedDur;

    state.activePlaying = {
      anime,
      episode: ep,
      server: forceTrailer ? 'trailer' : server,
      isTrailer: forceTrailer
    };

    // Top Bar Anime Title & Episode Title (Image 1)
    document.getElementById('playerAnimeTitle').textContent = title;

    let epTitle = `Episode ${ep}`;
    if (anime.streamingEpisodes) {
      const match = anime.streamingEpisodes.find(se => {
        if (!se.title) return false;
        const m = se.title.match(/Episode\s+(\d+)/i) || se.title.match(/#(\d+)/i);
        return m && parseInt(m[1], 10) === ep;
      }) || anime.streamingEpisodes[ep - 1];
      if (match?.title) {
        epTitle = match.title.replace(/^Episode\s+\d+\s*[-:·]?\s*/i, '');
      }
    }
    const epDisplayTitle = forceTrailer ? 'Trailer' : (totalEps > 1 ? `E${ep} · ${epTitle}` : 'Full Movie');
    document.getElementById('playerEpTitle').textContent = epDisplayTitle;

    // Populate Right-Side Episodes Drawer (Image 3)
    populateEpisodesDrawer(anime, ep);

    // Update Server list in Quality & Server Modal (Image 2)
    updateServerListUI(server);

    // Show the episode player in immersive landscape on Android.
    modal.classList.remove('hidden');
    if (!forceTrailer) enterEpisodeDisplayMode();
    showPlayerControls();

    const resumeBanner = document.getElementById('playerResumeBanner');
    const resumeText = document.getElementById('playerResumeText');

    if (forceTrailer && anime.trailer?.site === 'youtube' && anime.trailer?.id) {
      modal.classList.remove('provider-iframe-mode');
      if (window.__anililiHls) {
        window.__anililiHls.destroy();
        window.__anililiHls = null;
      }
      video.classList.add('hidden');
      video.pause();
      trailer.classList.remove('hidden');
      trailer.src = `https://www.youtube.com/embed/${anime.trailer.id}?autoplay=1&rel=0`;
      document.getElementById('playerOverlay').style.display = 'none';
      if (resumeBanner) resumeBanner.classList.add('hidden');
    } else {
      // ==========================================
      // UNIFIED HLS STREAM (ALL SERVERS / PROVIDERS)
      // ==========================================
      trailer.classList.add('hidden');
      trailer.src = 'about:blank';
      video.classList.remove('hidden');
      modal.classList.remove('provider-iframe-mode');
      const overlayEl = document.getElementById('playerOverlay');
      if (overlayEl) overlayEl.style.display = 'flex';
      showPlayerControls();

      if (window.__anililiHls) {
        window.__anililiHls.destroy();
        window.__anililiHls = null;
      }
      video.pause();
      video.src = '';
      video.querySelectorAll('track').forEach(t => t.remove());

      const serverNames = {
        anixo: 'AniXo legacy',
        anikoto: 'Anikoto API embed',
        megaplay: 'MegaPlay legacy'
      };

      if (server === 'zokoanime') {
        const source = anime.idMal ? 'mal' : 'anilist';
        const sourceId = anime.idMal || anime.id;
        const track = currentAudio === 'dub' ? 'dub' : 'sub';
        const params = new URLSearchParams({
          color: '8b5cf6',
          autoplay: '1',
          asi: '1',
          autonext: '0',
          resume: '0'
        });
        if (savedTime > 5) params.set('time', String(Math.floor(savedTime)));
        const embedUrl = `https://zokoanime.video/stream/${source}/${sourceId}/${ep}/${track}?${params.toString()}`;
        if (window.__anililiHls) {
          window.__anililiHls.destroy();
          window.__anililiHls = null;
        }
        video.pause();
        video.removeAttribute('src');
        video.load();
        video.classList.add('hidden');
        trailer.classList.remove('hidden');
        trailer.src = embedUrl;
        modal.classList.add('provider-iframe-mode');
        const playerOverlay = document.getElementById('playerOverlay');
        if (playerOverlay) playerOverlay.style.display = 'flex';
        if (resumeBanner) resumeBanner.classList.add('hidden');
        showToast('ZokoAnime official embed loaded');
        return;
      }

      if (server === 'anikoto') {
        showToast('Finding this episode in Anikoto…');
        const params = new URLSearchParams({
          action: 'resolve',
          ani: String(anime.id || ''),
          mal: String(anime.idMal || ''),
          ep: String(ep),
          lang: currentAudio === 'dub' ? 'dub' : 'sub'
        });
        fetch(`/api/scrape/anikoto?${params.toString()}`)
          .then(r => r.json())
          .then(data => {
            if (!data?.ok || !data.embedUrl) {
              throw new Error(data?.error || 'Anikoto embed unavailable for this episode');
            }
            if (window.__anililiHls) {
              window.__anililiHls.destroy();
              window.__anililiHls = null;
            }
            video.pause();
            video.removeAttribute('src');
            video.load();
            video.classList.add('hidden');
            trailer.classList.remove('hidden');
            trailer.src = data.embedUrl;
            modal.classList.add('provider-iframe-mode');
            const playerOverlay = document.getElementById('playerOverlay');
            if (playerOverlay) playerOverlay.style.display = 'flex';
            if (resumeBanner) resumeBanner.classList.add('hidden');
            showToast('Anikoto embed loaded');
          })
          .catch(err => {
            console.warn('Anikoto provider:', err);
            showToast(err.message || 'Anikoto could not find this episode');
          });
        return;
      }

      showToast(`Loading ${serverNames[server] || 'Stream'} HLS...`);

      const streamMetaUrl = `/api/stream/meta?server=${server}&ani=${anime.id}&mal=${anime.idMal || ''}&ep=${ep}&lang=${currentAudio}`;
      fetch(streamMetaUrl)
        .then(r => r.json())
        .then(data => {
          if (!data || data.error || !data.hlsManifest) {
            throw new Error(data?.error || 'Failed to resolve HLS stream');
          }

          // Attach subtitle tracks if present
          if (Array.isArray(data.tracks)) {
            data.tracks.forEach(track => {
              if (track.kind === 'captions' || track.kind === 'subtitles' || track.file?.endsWith('.vtt')) {
                const trk = document.createElement('track');
                trk.kind = 'subtitles';
                trk.label = track.label || 'English';
                trk.srclang = track.lang || 'en';
                trk.src = `/api/stream/proxy?url=${encodeURIComponent(track.file)}`;
                if (track.default || !video.querySelector('track')) {
                  trk.default = true;
                }
                video.appendChild(trk);
              }
            });
          }

          const hlsManifestUrl = data.hlsManifest;

          if (window.Hls && window.Hls.isSupported()) {
            const hls = new window.Hls({
              enableWorker: true,
              lowLatencyMode: false,
              backBufferLength: 90
            });
            window.__anililiHls = hls;
            hls.loadSource(hlsManifestUrl);
            hls.attachMedia(video);

            hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
              populateQualityList(hls);

              if (savedTime > 5) {
                video.currentTime = savedTime;
              }
              if (state.playerSpeed) {
                video.playbackRate = state.playerSpeed;
              }
              video.play().catch(() => {});
              showToast(`${serverNames[server] || 'HLS'} Active`);
            });

            hls.on(window.Hls.Events.LEVEL_SWITCHED, () => {
              populateQualityList(hls);
            });

            hls.on(window.Hls.Events.ERROR, (event, errData) => {
              console.warn('HLS playback event:', errData);
              if (errData.fatal) {
                switch (errData.type) {
                  case window.Hls.ErrorTypes.NETWORK_ERROR:
                    hls.startLoad();
                    break;
                  case window.Hls.ErrorTypes.MEDIA_ERROR:
                    hls.recoverMediaError();
                    break;
                  default:
                    hls.destroy();
                    showToast('Switching to fallback server...');
                    const nextServer = server === 'anixo' ? 'megaplay' : 'anixo';
                    openVideoPlayer(anime, ep, false, nextServer, savedTime);
                    break;
                }
              }
            });
          } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = hlsManifestUrl;
            video.addEventListener('loadedmetadata', () => {
              if (savedTime > 5) video.currentTime = savedTime;
              if (state.playerSpeed) video.playbackRate = state.playerSpeed;
              video.play().catch(() => {});
              showToast(`${serverNames[server] || 'HLS'} Active`);
            }, { once: true });
          } else {
            video.src = data.rawHlsUrl || hlsManifestUrl;
            video.play().catch(() => {});
          }

          if (savedTime > 10) {
            if (resumeBanner && resumeText) {
              resumeText.textContent = `▶ Resumed at ${formatTime(savedTime)}`;
              resumeBanner.classList.remove('hidden');
              clearTimeout(state.resumeBannerTimer);
              state.resumeBannerTimer = setTimeout(() => {
                if (resumeBanner) resumeBanner.classList.add('hidden');
              }, 6000);
            }
          }
        })
        .catch(err => {
          console.warn('Unified HLS resolution error:', err);
          showToast('Stream fallback active...');
          if (server !== 'megaplay') {
            openVideoPlayer(anime, ep, false, 'megaplay', savedTime);
          }
        });
    }

    // Start background progress recording timer while watching
    clearInterval(state.progressTimer);
    if (!forceTrailer) {
      state.progressTimer = setInterval(() => {
        if (!state.activePlaying || state.activePlaying.isTrailer) return;
        state.activePlaybackTime = (state.activePlaybackTime || 0) + 3;
        saveProgress(anime, ep, state.activePlaybackTime, state.activePlaybackDuration);
      }, 3000);
    }

    // Initial record into watch history
    saveProgress(anime, ep, savedTime, savedDur);
    updateProfileStats();

    // Trigger Discord Rich Presence & AniList Two-Way Sync
    if (!forceTrailer) {
      updateDiscordRpc(anime, ep, totalEps);
      syncProgressToAniList(anime.id, ep, ep >= totalEps);
    }
  }

  // ==========================================
  // 9. PROFILE & ANILIST & DISCORD RPC
  // ==========================================

  function updateProfileStats() {
    const countWatched = state.history.length;
    const countSaved = state.saved.length;
    const totalHours = (countWatched * 24 / 60).toFixed(1);

    const elW = document.getElementById('statWatchCount');
    const elS = document.getElementById('statSavedCount');
    const elH = document.getElementById('statWatchHours');

    if (elW) elW.textContent = countWatched;
    if (elS) elS.textContent = countSaved;
    if (elH) elH.textContent = `${totalHours}h`;
  }

  function renderProfileHeader() {
    const avatarEl = document.getElementById('profileAvatarCircle');
    const nameEl = document.getElementById('profileName');
    const mottoEl = document.getElementById('profileMotto');
    const userIn = document.getElementById('anilistUsernameInput');
    const tokenIn = document.getElementById('anilistTokenInput');
    const badge = document.getElementById('anilistSyncBadge');
    const rpcToggle = document.getElementById('discordRpcToggle');
    const rpcInput = document.getElementById('discordClientIdInput');
    const discordBadge = document.getElementById('discordStatusBadge');

    if (nameEl) nameEl.textContent = state.profile.name || 'Shinobi';
    if (mottoEl) mottoEl.textContent = state.profile.motto || 'Anime lover · Streaming on Android';

    if (avatarEl) {
      const img = state.profile.avatarImage || state.profile.avatar;
      if (img && (img.startsWith('http') || img.startsWith('data:image'))) {
        avatarEl.style.backgroundImage = `url('${img}')`;
        avatarEl.style.backgroundSize = 'cover';
        avatarEl.style.backgroundPosition = 'center';
        avatarEl.textContent = '';
      } else {
        avatarEl.style.backgroundImage = 'none';
        avatarEl.textContent = (state.profile.name || 'A')[0].toUpperCase();
      }
    }

    if (userIn) userIn.value = state.settings.anilistUsername || '';
    if (tokenIn) tokenIn.value = state.settings.anilistToken || '';
    if (rpcToggle) rpcToggle.checked = state.settings.discordRpcEnabled !== false;
    if (rpcInput) rpcInput.value = state.settings.discordClientId || '1219747209707327578';

    if (badge) {
      if (state.settings.anilistUsername) {
        badge.textContent = `@${state.settings.anilistUsername}`;
        badge.className = 'badge-status-chip active';
      } else {
        badge.textContent = 'Not Connected';
        badge.className = 'badge-status-chip';
      }
    }

    // Check Discord RPC status from server
    fetch('/api/rpc/status').then(r => r.json()).then(data => {
      if (discordBadge) {
        if (data.connected) {
          discordBadge.textContent = 'Discord Active';
          discordBadge.className = 'badge-status-chip active';
        } else {
          discordBadge.textContent = 'Ready (Open Discord)';
          discordBadge.className = 'badge-status-chip';
        }
      }
    }).catch(() => {});
  }

  // AniList Pull Sync (Read User List)
  async function syncFromAniList(username) {
    const userToSync = (username || state.settings.anilistUsername || document.getElementById('anilistUsernameInput')?.value || '').trim();
    if (!userToSync) {
      showToast('Please enter your AniList username first!');
      switchView('Profile');
      document.getElementById('anilistUsernameInput')?.focus();
      return;
    }

    state.settings.anilistUsername = userToSync;
    saveStorage(STORAGE.SETTINGS, state.settings);

    const btn = document.getElementById('syncAnilistBtn');
    const quickBtn = document.getElementById('myListQuickSyncBtn');
    const badge = document.getElementById('anilistSyncBadge');

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner-sm"></span> Syncing...`;
    }
    if (quickBtn) {
      quickBtn.disabled = true;
      quickBtn.innerHTML = `<span class="spinner-sm"></span> Syncing...`;
    }
    if (badge) badge.textContent = 'Connecting...';

    showToast(`Connecting to AniList for @${userToSync}...`);

    const query = `
      query ($u: String) {
        MediaListCollection(userName: $u, type: ANIME) {
          user {
            id
            name
            avatar { large }
            bannerImage
          }
          lists {
            name
            status
            entries {
              id
              status
              progress
              score(format: POINT_10_DECIMAL)
              updatedAt
              media {
                id
                idMal
                title { english romaji userPreferred }
                coverImage { large extraLarge }
                bannerImage
                format
                status
                episodes
                nextAiringEpisode { episode }
                averageScore
                genres
              }
            }
          }
        }
      }
    `;

    try {
      const res = await fetch(ANILIST_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables: { u: userToSync } })
      });
      const json = await res.json();

      if (json.errors && json.errors.length) {
        throw new Error(json.errors[0]?.message || 'User not found or private');
      }

      const collection = json.data?.MediaListCollection;
      if (!collection) {
        throw new Error('No lists returned. Profile may be private.');
      }

      // Update Profile Details if returned
      const aniUser = collection.user;
      if (aniUser) {
        if (aniUser.name) state.profile.name = aniUser.name;
        if (aniUser.avatar?.large) state.profile.avatar = aniUser.avatar.large;
        saveStorage(STORAGE.PROFILE, state.profile);
      }

      const lists = collection.lists || [];
      let totalSynced = 0;
      let watchingCount = 0;
      const newHistoryItems = [];

      lists.forEach(l => {
        const rawStatus = (l.status || '').toUpperCase();
        const listStatus = rawStatus === 'CURRENT' ? 'watching'
          : rawStatus === 'PLANNING' ? 'planning'
          : rawStatus === 'COMPLETED' ? 'completed'
          : rawStatus === 'PAUSED' ? 'onhold'
          : rawStatus === 'DROPPED' ? 'dropped' : 'watching';

        (l.entries || []).forEach(entry => {
          const m = entry.media;
          if (!m) return;
          totalSynced++;

          const totalEps = getTotalEpisodes(m);

          // 1. Update/Add to My List
          const existingSavedIdx = state.saved.findIndex(s => s.id === m.id);
          const savedItem = {
            id: m.id,
            title: m.title,
            coverImage: m.coverImage,
            format: m.format || 'TV',
            status: m.status || 'FINISHED',
            averageScore: m.averageScore || 80,
            listStatus: listStatus,
            episodes: totalEps
          };

          if (existingSavedIdx >= 0) {
            state.saved[existingSavedIdx] = savedItem;
          } else {
            state.saved.push(savedItem);
          }

          // 2. If CURRENT (Watching), add to Continue Watching!
          if (rawStatus === 'CURRENT') {
            watchingCount++;
            const watchedEp = Math.max(1, entry.progress || 1);
            const progPercent = totalEps > 0 ? Math.min(100, Math.max(15, Math.floor((watchedEp / totalEps) * 100))) : 25;

            newHistoryItems.push({
              id: m.id,
              title: m.title,
              coverImage: m.coverImage?.large || m.bannerImage || '',
              episode: watchedEp,
              episodes: totalEps,
              format: m.format || 'TV',
              status: m.status || 'RELEASING',
              progress: progPercent,
              currentTime: 0,
              duration: 1440,
              timeText: `Ep ${watchedEp} on AniList`,
              updatedAt: entry.updatedAt ? entry.updatedAt * 1000 : Date.now()
            });

            // Seed progress entry
            state.progress[`${m.id}_${watchedEp}`] = {
              time: 0,
              duration: 1440,
              timeText: '00:00',
              updatedAt: Date.now()
            };
          }
        });
      });

      // Merge history items (AniList watching items appear in Continue Watching)
      if (newHistoryItems.length) {
        newHistoryItems.sort((a, b) => b.updatedAt - a.updatedAt);
        newHistoryItems.forEach(item => {
          const exIdx = state.history.findIndex(h => h.id === item.id);
          if (exIdx >= 0) {
            state.history[exIdx] = { ...item, ...state.history[exIdx] };
          } else {
            state.history.unshift(item);
          }
        });
      }

      saveStorage(STORAGE.SAVED, state.saved);
      saveStorage(STORAGE.HISTORY, state.history);
      saveStorage(STORAGE.PROGRESS, state.progress);

      renderProfileHeader();
      renderContinueWatching();
      renderMyList();
      updateProfileStats();

      showToast(`🎉 Synced ${totalSynced} anime from AniList (@${userToSync})!`);
    } catch (err) {
      console.warn('AniList sync error:', err);
      showToast(`Sync failed: ${err.message}`);
      if (badge) {
        badge.textContent = 'Sync Failed';
        badge.className = 'badge-status-chip';
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15"><path fill="currentColor" d="M12 4V1L7 6l5 5V7c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.77 20 14.44 20 13c0-4.42-3.58-8-8-8zm-7.7 2.2L2.84 7.66C2.31 9.24 2 10.97 2 13c0 4.42 3.58 8 8 8v3l5-5-5-5v3c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8z"/></svg> Sync List`;
      }
      if (quickBtn) {
        quickBtn.disabled = false;
        quickBtn.innerHTML = `<svg viewBox="0 0 24 24" width="13" height="13"><path fill="currentColor" d="M12 4V1L7 6l5 5V7c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.77 20 14.44 20 13c0-4.42-3.58-8-8-8zm-7.7 2.2L2.84 7.66C2.31 9.24 2 10.97 2 13c0 4.42 3.58 8 8 8v3l5-5-5-5v3c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8z"/></svg> Sync`;
      }
    }
  }

  // AniList Two-Way Push Sync (Save Watching Episode on AniList)
  let lastAniListMutationTime = 0;
  async function syncProgressToAniList(mediaId, episode, isComplete = false) {
    const token = state.settings.anilistToken;
    if (!token || !mediaId || !episode) return;

    // Debounce to at most once per 15s to prevent rate limiting
    const now = Date.now();
    if (now - lastAniListMutationTime < 15000) return;
    lastAniListMutationTime = now;

    const mutation = `
      mutation ($mediaId: Int, $progress: Int, $status: MediaListStatus) {
        SaveMediaListEntry(mediaId: $mediaId, progress: $progress, status: $status) {
          id
          mediaId
          progress
          status
        }
      }
    `;

    try {
      const res = await fetch(ANILIST_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: mutation,
          variables: {
            mediaId: parseInt(mediaId, 10),
            progress: parseInt(episode, 10),
            status: isComplete ? 'COMPLETED' : 'CURRENT'
          }
        })
      });
      const data = await res.json();
      if (data.data?.SaveMediaListEntry) {
        showToast(`AniList updated: Ep ${episode} synced!`);
      }
    } catch (e) {
      console.warn('AniList write error:', e);
    }
  }

  // Discord Rich Presence Integration
  function setIdleDiscordRpc() {
    if (state.settings.discordRpcEnabled === false) return;
    fetch('/api/rpc/idle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userRpcCode: state.settings.userRpcCode })
    }).then(r => r.json()).then(data => {
      const badge = document.getElementById('discordStatusBadge');
      if (badge) {
        if (data.connected) {
          badge.textContent = 'Discord Active';
          badge.className = 'badge-status-chip active';
        } else {
          badge.textContent = 'Discord Standby';
          badge.className = 'badge-status-chip active';
        }
      }
    }).catch(() => {});
  }

  function updateDiscordRpc(anime, episode, totalEpisodes) {
    if (state.settings.discordRpcEnabled === false) return;
    const title = getTitle(anime);
    const cover = anime.coverImage?.large || anime.bannerImage || '';

    fetch('/api/rpc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        episode,
        totalEpisodes,
        coverImage: cover,
        userRpcCode: state.settings.userRpcCode
      })
    }).then(r => r.json()).then(data => {
      const badge = document.getElementById('discordStatusBadge');
      if (badge) {
        if (data.connected) {
          badge.textContent = 'Discord Watching';
          badge.className = 'badge-status-chip active';
        } else {
          badge.textContent = 'Discord Connected';
          badge.className = 'badge-status-chip active';
        }
      }
    }).catch(() => {});
  }

  function clearDiscordRpc() {
    try {
      fetch('/api/rpc/clear', { method: 'POST', keepalive: true }).catch(() => {});
    } catch (e) {}
  }

  // ==========================================
  // 10. SEARCH OVERLAY (AUTO-CLOSES ON CLICK!)
  // ==========================================

  async function handleLiveSearch(query) {
    const list = document.getElementById('searchResultsList');
    if (!query.trim()) {
      list.innerHTML = '';
      return;
    }

    list.innerHTML = `<div class="empty-state-card">Searching AniList...</div>`;

    const gql = `
      query ($search: String) {
        Page(page: 1, perPage: 12) {
          media(type: ANIME, search: $search) {
            id
            idMal
            title { english romaji }
            coverImage { large }
            format
            status
            episodes
            averageScore
            nextAiringEpisode { episode }
          }
        }
      }
    `;

    try {
      const data = await fetchAniList(gql, { search: query.trim() });
      const items = data.Page?.media || [];
      if (!items.length) {
        list.innerHTML = `<div class="empty-state-card">No anime found matching "${query}".</div>`;
        return;
      }

      list.innerHTML = items.map(item => `
        <div class="search-item-row" data-search-click-id="${item.id}">
          <div class="search-item-thumb" style="background-image:url('${item.coverImage?.large}')"></div>
          <div class="search-item-info">
            <h4>${getTitle(item)}</h4>
            <p>${getFormatBadge(item.format)} · ${getStatusInfo(item.status).label} · ★ ${((item.averageScore || 70)/10).toFixed(1)}</p>
          </div>
        </div>
      `).join('');
    } catch (e) {
      list.innerHTML = `<div class="empty-state-card">Search offline.</div>`;
    }
  }

  // ==========================================
  // 11. NAVIGATION & ROUTING
  // ==========================================

  function switchView(viewName) {
    state.currentView = viewName;

    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nav === viewName);
    });

    ['homeView', 'genresView', 'scheduleView', 'myListView', 'profileView'].forEach(id => {
      const p = document.getElementById(id);
      if (p) p.classList.add('hidden');
    });

    const topbarTitle = document.getElementById('topbarPageTitle');
    const brand = document.getElementById('brandLogo');

    if (viewName === 'Home') {
      document.getElementById('homeView').classList.remove('hidden');
      topbarTitle.classList.add('hidden');
      brand.classList.remove('hidden');
      renderContinueWatching();
    } else if (viewName === 'Genres') {
      document.getElementById('genresView').classList.remove('hidden');
      document.getElementById('genresGrid').classList.remove('hidden');
      document.getElementById('genreCatalogView').classList.add('hidden');
      topbarTitle.classList.remove('hidden');
      topbarTitle.textContent = 'Genres';
      brand.classList.add('hidden');
      renderGenresGrid();
    } else if (viewName === 'Schedule') {
      document.getElementById('scheduleView').classList.remove('hidden');
      topbarTitle.classList.remove('hidden');
      topbarTitle.textContent = 'Schedule';
      brand.classList.add('hidden');
      renderScheduleDays();
      loadScheduleItems();
    } else if (viewName === 'My List') {
      document.getElementById('myListView').classList.remove('hidden');
      topbarTitle.classList.remove('hidden');
      topbarTitle.textContent = 'My List';
      brand.classList.add('hidden');
      renderMyList();
      renderContinueWatching();
    } else if (viewName === 'Profile') {
      document.getElementById('profileView').classList.remove('hidden');
      topbarTitle.classList.remove('hidden');
      topbarTitle.textContent = 'Profile';
      brand.classList.add('hidden');
      updateProfileStats();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
  }

  // ==========================================
  // 11.5. NOTIFICATION INBOX & EPISODE DOWNLOADS
  // ==========================================

  function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/[&<>"']/g, function(m) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[m];
    });
  }

  function updateNotifBadgeUI() {
    const unreadCount = state.notifications.filter(n => n.unread).length;
    const badge = document.getElementById('notifBadge');
    if (badge) {
      if (unreadCount > 0) {
        badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
        badge.style.display = 'block';
      } else {
        badge.textContent = '0';
        badge.style.display = 'none';
      }
    }
    const countEl = document.getElementById('notifInboxCount');
    if (countEl) {
      countEl.textContent = unreadCount > 0 ? `${unreadCount} unread` : 'All caught up';
    }
  }

  function renderNotificationInbox() {
    const container = document.getElementById('notifListContainer');
    if (!container) return;

    if (!state.notifications || state.notifications.length === 0) {
      container.innerHTML = `
        <div class="notif-empty-state-native">
          <div class="notif-empty-icon">
            <svg viewBox="0 0 24 24"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>
          </div>
          <div class="notif-empty-title">All caught up</div>
          <div class="notif-empty-desc">No notifications or new episode alerts right now.</div>
        </div>
      `;
      const countEl = document.getElementById('notifInboxCount');
      if (countEl) countEl.textContent = 'All caught up';
      return;
    }

    const unreadCount = state.notifications.filter(n => n.unread).length;
    const countEl = document.getElementById('notifInboxCount');
    if (countEl) {
      countEl.textContent = unreadCount > 0 ? `${unreadCount} unread` : 'All caught up';
    }

    container.innerHTML = state.notifications.map(item => {
      let thumbHtml = '';
      if (item.coverImage) {
        thumbHtml = `<div class="notif-item-thumb" style="background-image:url('${escapeHtml(item.coverImage)}');"></div>`;
      } else {
        let iconSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';
        if (item.type === 'airing') {
          iconSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>';
        } else if (item.type === 'downloads') {
          iconSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
        } else if (item.type === 'system') {
          iconSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>';
        }
        thumbHtml = `<div class="notif-item-thumb">${iconSvg}</div>`;
      }

      return `
        <div class="notif-item-native ${item.unread ? 'unread' : ''}" data-notif-id="${escapeHtml(item.id)}">
          ${thumbHtml}
          <div class="notif-item-body">
            <div class="notif-item-meta">
              <span class="notif-kind-pill">${escapeHtml(item.type === 'downloads' ? 'DOWNLOAD' : item.type === 'airing' ? 'NEW EPISODE' : item.type === 'system' ? 'UPDATE' : 'ACTIVITY')}</span>
              <span class="notif-item-time">${escapeHtml(item.time || 'Just now')}</span>
            </div>
            <div class="notif-item-title">${escapeHtml(item.title || 'Anilili update')}</div>
            <div class="notif-item-msg">${escapeHtml(item.message || (item.episode ? `Episode ${item.episode}` : 'Tap to view details'))}</div>
            ${item.unread ? '<span class="notif-unread-label">NEW</span>' : ''}
          </div>
          <div class="notif-item-arrow">›</div>
        </div>
      `;
    }).join('');
  }

  function openNotificationInbox() {
    const modal = document.getElementById('notificationsModal');
    if (modal) modal.classList.remove('hidden');
    renderNotificationInbox();
  }

  function closeNotificationInbox() {
    const modal = document.getElementById('notificationsModal');
    if (modal) modal.classList.add('hidden');
  }

  function markAllNotificationsRead() {
    state.notifications.forEach(n => { n.unread = false; });
    saveStorage(STORAGE.NOTIFICATIONS, state.notifications);
    updateNotifBadgeUI();
    renderNotificationInbox();
    showToast('All notifications marked as read');
  }

  function clearAllNotifications() {
    state.notifications = [];
    saveStorage(STORAGE.NOTIFICATIONS, state.notifications);
    updateNotifBadgeUI();
    renderNotificationInbox();
    showToast('Notifications cleared');
  }

  async function downloadEpisode(anime, ep = 1) {
    if (!anime) return;
    const title = getTitle(anime);
    const epNum = parseInt(ep, 10) || 1;
    const quality = state.settings.downloadQuality || '720p';
    const folderName = 'Animes lili';
    const location = '/storage/emulated/0/Download/' + folderName;
    const safeTitle = title.replace(/[^a-zA-Z0-9_\s-]/g, '').trim().replace(/\s+/g, '_');
    const filename = `${safeTitle}_EP${epNum}_${quality}.mp4`;
    let streamUrl = getStreamUrl(anime, epNum, state.settings.serverNode || 'anixo');

    // Animepahe sync downloader integration
    try {
      const paheRes = await fetch(`/api/animepahe?action=download&q=${encodeURIComponent(title)}&ep=${epNum}&quality=${quality}`);
      if (paheRes.ok) {
        const paheData = await paheRes.json();
        if (paheData && paheData.downloadUrl) {
          streamUrl = paheData.downloadUrl;
        }
      }
    } catch (e) {
      // Fallback to streamUrl
    }

    const downloadRecord = {
      id: 'dl_' + Date.now(),
      animeId: anime.id,
      title: title,
      episode: epNum,
      quality: quality,
      location: 'Download/Animes lili',
      date: new Date().toLocaleDateString(),
      status: 'completed',
      coverImage: anime.coverImage?.large || anime.coverImage?.medium || ''
    };

    state.downloads.unshift(downloadRecord);
    saveStorage(STORAGE.DOWNLOADS, state.downloads);

    // Add a native notification into inbox
    const notif = {
      id: 'notif_dl_' + Date.now(),
      type: 'downloads',
      title: `Downloaded: ${title} Ep ${epNum}`,
      message: `Episode saved at ${quality} to Download/Animes lili`,
      time: 'Just now',
      unread: true,
      animeId: anime.id,
      episode: epNum,
      coverImage: anime.coverImage?.large || anime.coverImage?.medium || ''
    };
    state.notifications.unshift(notif);
    saveStorage(STORAGE.NOTIFICATIONS, state.notifications);
    updateNotifBadgeUI();

    // 1. Android Native Downloader interface (creates Download/Animes lili via system DownloadManager)
    if (window.AndroidDownloader && typeof window.AndroidDownloader.download === 'function') {
      try {
        window.AndroidDownloader.download(streamUrl, filename);
        showToast(`Downloading Ep ${epNum} to Download/Animes lili`);
        return;
      } catch (err) {
        console.warn('AndroidDownloader invocation failed, using fallback:', err);
      }
    }

    // 2. Web / Browser fallback anchor
    try {
      const a = document.createElement('a');
      a.href = streamUrl;
      a.download = filename;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {}

    showToast(`Downloading Ep ${epNum} (${quality}) to Download/Animes lili`);
  }

  // ==========================================
  // 12. EVENT LISTENERS
  // ==========================================

  function initListeners() {
    // Bottom navigation
    document.querySelectorAll('.nav-btn').forEach(b => {
      b.addEventListener('click', () => switchView(b.dataset.nav));
    });

    // Topbar Search
    document.getElementById('searchBtn')?.addEventListener('click', () => {
      document.getElementById('searchOverlay').classList.remove('hidden');
      document.getElementById('liveSearchInput').focus();
    });

    document.getElementById('closeSearchBtn')?.addEventListener('click', () => {
      document.getElementById('searchOverlay').classList.add('hidden');
    });

    document.getElementById('liveSearchInput')?.addEventListener('input', e => {
      clearTimeout(state.searchTimer);
      state.searchTimer = setTimeout(() => handleLiveSearch(e.target.value), 320);
    });

    document.querySelectorAll('.search-tag').forEach(t => {
      t.addEventListener('click', () => {
        document.getElementById('liveSearchInput').value = t.dataset.tag;
        handleLiveSearch(t.dataset.tag);
      });
    });

    // Topbar Settings
    document.getElementById('settingsBtn')?.addEventListener('click', () => {
      switchView('Profile');
    });

    // Topbar Notifications Inbox
    document.getElementById('notifBtn')?.addEventListener('click', () => {
      openNotificationInbox();
    });

    // Hero buttons
    document.getElementById('heroPlayBtn')?.addEventListener('click', () => {
      const cur = state.spotlight[state.spotlightIdx];
      if (cur) {
        const lastWatched = state.history.find(h => h.id === cur.id);
        const ep = lastWatched?.episode || 1;
        const savedTime = state.progress[`${cur.id}_${ep}`]?.time || lastWatched?.currentTime || 0;
        openVideoPlayer(cur, ep, false, 'anixo', savedTime);
      }
    });

    document.getElementById('heroBookmarkBtn')?.addEventListener('click', () => {
      const cur = state.spotlight[state.spotlightIdx];
      if (cur) openListStatusModal(cur);
    });

    // See all Continue Watching
    document.getElementById('continueSeeAll')?.addEventListener('click', () => {
      switchView('My List');
    });

    document.getElementById('scheduleShortcut')?.addEventListener('click', () => {
      switchView('Schedule');
    });

    // Explore from empty list button
    document.getElementById('exploreFromEmptyBtn')?.addEventListener('click', () => {
      switchView('Home');
    });

    // Genre catalog back
    document.getElementById('catalogBackBtn')?.addEventListener('click', () => {
      document.getElementById('genreCatalogView').classList.add('hidden');
      document.getElementById('genresGrid').classList.remove('hidden');
    });

    // Detail screen back
    document.getElementById('detailBackBtn')?.addEventListener('click', () => {
      document.getElementById('animeDetailScreen').classList.add('hidden');
    });

    document.getElementById('detailPlayBtn')?.addEventListener('click', () => {
      if (state.activeDetailAnime) {
        const lastWatched = state.history.find(h => h.id === state.activeDetailAnime.id);
        const ep = lastWatched?.episode || 1;
        const savedTime = state.progress[`${state.activeDetailAnime.id}_${ep}`]?.time || lastWatched?.currentTime || 0;
        openVideoPlayer(state.activeDetailAnime, ep, false, 'anixo', savedTime);
      }
    });

    document.getElementById('detailDownloadBtn')?.addEventListener('click', () => {
      if (state.activeDetailAnime) {
        const lastWatched = state.history.find(h => h.id === state.activeDetailAnime.id);
        const ep = lastWatched?.episode || 1;
        downloadEpisode(state.activeDetailAnime, ep);
      }
    });

    document.getElementById('detailBookmarkBtn')?.addEventListener('click', () => {
      if (state.activeDetailAnime) openListStatusModal(state.activeDetailAnime);
    });

    document.getElementById('detailTrailerTabBtn')?.addEventListener('click', () => {
      if (state.activeDetailAnime) openVideoPlayer(state.activeDetailAnime, 1, true);
    });

    // Synopsis expand
    document.getElementById('synopsisToggleBtn')?.addEventListener('click', e => {
      const text = document.getElementById('detailSynopsis');
      text.classList.toggle('expanded');
      e.target.textContent = text.classList.contains('expanded') ? 'View less' : 'View more';
    });

    // Episode search filter
    document.getElementById('episodeSearchInput')?.addEventListener('input', e => {
      const q = e.target.value.trim();
      renderEpisodeCards(1, state.activeDetailTotalEps, q);
    });

    // Jump to Episode button (One Piece support!)
    document.getElementById('jumpEpBtn')?.addEventListener('click', () => {
      const epVal = parseInt(document.getElementById('jumpEpInput').value, 10);
      if (epVal && epVal >= 1 && epVal <= state.activeDetailTotalEps) {
        if (state.activeDetailAnime) {
          const savedSec = state.progress[`${state.activeDetailAnime.id}_${epVal}`]?.time || 0;
          openVideoPlayer(state.activeDetailAnime, epVal, false, 'anixo', savedSec);
        }
      } else {
        showToast(`Please enter an episode between 1 and ${state.activeDetailTotalEps}`);
      }
    });

    // Rating stars
    document.querySelectorAll('#ratingStars span').forEach((star, i) => {
      star.addEventListener('click', () => {
        document.querySelectorAll('#ratingStars span').forEach((s, j) => {
          s.classList.toggle('active', j <= i);
          s.textContent = j <= i ? '★' : '☆';
        });
        showToast(`Rated ${i + 1} / 10 stars!`);
      });
    });

    // Video player controls
    const video = document.getElementById('anililiVideo');
    const scrubber = document.getElementById('videoScrubber');
    const remainingTimeEl = document.getElementById('playerRemainingTime');

    // Tap on the video viewport to show/hide controls (Image 1)
    document.getElementById('playerViewport')?.addEventListener('click', (e) => {
      if (state.isPlayerLocked) return;
      if (e.target.closest('.player-hud-top') || e.target.closest('.player-hud-bottom') ||
          e.target.closest('.player-center-controls-v2') || e.target.closest('.player-brightness-widget') ||
          e.target.closest('.player-modal-backdrop') || e.target.closest('.player-speed-picker-modal') ||
          e.target.closest('.player-drawer-backdrop')) {
        return;
      }
      const overlay = document.getElementById('playerOverlay');
      if (!overlay) return;
      const isVisible = overlay.style.opacity !== '0';
      if (isVisible) {
        clearTimeout(playerControlsTimer);
        overlay.style.opacity = '0';
        overlay.style.pointerEvents = 'none';
      } else {
        showPlayerControls();
      }
    });

    // Close Player
    document.getElementById('closePlayerBtn')?.addEventListener('click', () => {
      exitEpisodeDisplayMode();
      document.getElementById('videoPlayerModal').classList.add('hidden');
      document.getElementById('playerLockedOverlay')?.classList.add('hidden');
      state.isPlayerLocked = false;
      clearInterval(state.progressTimer);
      state.activePlaying = null;
      if (window.__anililiHls) {
        window.__anililiHls.destroy();
        window.__anililiHls = null;
      }
      if (video) {
        video.pause();
        video.src = '';
        video.querySelectorAll('track').forEach(t => t.remove());
      }
      const tr = document.getElementById('trailerIframe');
      if (tr) tr.src = 'about:blank';
      setIdleDiscordRpc();
    });

    // Center Controls: Rewind 10, Play/Pause, Forward 10 (Image 1)
    const togglePlay = () => {
      if (video.paused) video.play();
      else video.pause();
      showPlayerControls();
    };
    document.getElementById('playerMainPlayBtn')?.addEventListener('click', togglePlay);
    document.getElementById('playerPlayPauseBtn')?.addEventListener('click', togglePlay);

    const rewind10 = () => {
      video.currentTime = Math.max(0, video.currentTime - 10);
      showToast('-10s');
      showPlayerControls();
    };
    document.getElementById('playerRewind10Btn')?.addEventListener('click', rewind10);
    document.getElementById('rewind10Btn')?.addEventListener('click', rewind10);

    const forward10 = () => {
      video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
      showToast('+10s');
      showPlayerControls();
    };
    document.getElementById('playerForward10Btn')?.addEventListener('click', forward10);
    document.getElementById('forward10Btn')?.addEventListener('click', forward10);

    // Scrubber Input (Red solid track + remaining time)
    scrubber?.addEventListener('input', e => {
      const pct = parseFloat(e.target.value);
      e.target.style.setProperty('--progress', `${pct}%`);
      if (video.duration) {
        const targetTime = (pct / 100) * video.duration;
        video.currentTime = targetTime;
        const remaining = video.duration - targetTime;
        if (remainingTimeEl) remainingTimeEl.textContent = formatNegativeTime(remaining);
      }
      showPlayerControls();
    });

    // Native Video Time Update and Remaining Time Sync
    video.addEventListener('timeupdate', () => {
      if (video.duration) {
        const cur = video.currentTime;
        const dur = video.duration;
        const progressPercent = Math.min(100, Math.max(0, (cur / dur) * 100));
        if (scrubber) {
          scrubber.value = progressPercent;
          scrubber.style.setProperty('--progress', `${progressPercent}%`);
        }
        if (remainingTimeEl) {
          const remaining = dur - cur;
          remainingTimeEl.textContent = formatNegativeTime(remaining);
        }
        const curEl = document.getElementById('currentTimeText');
        const durEl = document.getElementById('durationText');
        if (curEl) curEl.textContent = formatTime(Math.floor(cur));
        if (durEl) durEl.textContent = formatTime(Math.floor(dur));

        if (state.activePlaying) {
          saveProgress(state.activePlaying.anime, state.activePlaying.episode, cur, dur);
        }
      }
    });

    video.addEventListener('play', () => {
      document.getElementById('playIconMainSvg')?.classList.add('hidden');
      document.getElementById('pauseIconMainSvg')?.classList.remove('hidden');
      document.getElementById('playIconSvg')?.classList.add('hidden');
      document.getElementById('pauseIconSvg')?.classList.remove('hidden');
    });

    video.addEventListener('pause', () => {
      document.getElementById('playIconMainSvg')?.classList.remove('hidden');
      document.getElementById('pauseIconMainSvg')?.classList.add('hidden');
      document.getElementById('playIconSvg')?.classList.remove('hidden');
      document.getElementById('pauseIconSvg')?.classList.add('hidden');
    });

    // Screen Brightness Vertical Slider (Left Edge, Image 1)
    const brightnessSlider = document.getElementById('brightnessSliderInput');
    const brightnessFill = document.getElementById('brightnessTrackFill');
    brightnessSlider?.addEventListener('input', e => {
      const val = parseInt(e.target.value, 10); // 20 to 150
      video.style.filter = `brightness(${val / 100})`;
      if (brightnessFill) {
        const fillPct = Math.round(((val - 20) / (150 - 20)) * 100);
        brightnessFill.style.height = `${fillPct}%`;
      }
      showPlayerControls();
    });

    // Screen Lock / Unlock (Top Right, Image 1)
    document.getElementById('playerLockBtn')?.addEventListener('click', () => {
      state.isPlayerLocked = true;
      const overlay = document.getElementById('playerOverlay');
      if (overlay) {
        overlay.style.opacity = '0';
        overlay.style.pointerEvents = 'none';
      }
      document.getElementById('playerLockedOverlay')?.classList.remove('hidden');
      showToast('Screen locked');
    });

    document.getElementById('playerUnlockBtn')?.addEventListener('click', () => {
      state.isPlayerLocked = false;
      document.getElementById('playerLockedOverlay')?.classList.add('hidden');
      showPlayerControls();
      showToast('Screen unlocked');
    });

    // Picture-in-Picture (Top Right, Image 1)
    document.getElementById('playerPipBtn')?.addEventListener('click', async () => {
      try {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture();
        } else if (video.requestPictureInPicture) {
          await video.requestPictureInPicture();
        } else {
          showToast('Picture-in-Picture not supported on this browser');
        }
      } catch (e) {
        showToast('PiP error: ' + e.message);
      }
    });

    // Cast Button (Top Right, Image 1)
    document.getElementById('playerCastBtn')?.addEventListener('click', () => {
      if (video.remote && video.remote.state !== 'disconnected') {
        video.remote.prompt().catch(() => {});
      } else {
        showToast('Scanning for TV / Chromecast devices...');
      }
    });

    // Top Download Button (Top Right, Image 1)
    const triggerPlayerDownload = () => {
      if (state.activePlaying?.anime) {
        downloadEpisode(state.activePlaying.anime, state.activePlaying.episode);
      } else {
        showToast('Select an episode to download');
      }
    };
    document.getElementById('playerDownloadBtnTop')?.addEventListener('click', triggerPlayerDownload);
    document.getElementById('playerDownloadBtn')?.addEventListener('click', triggerPlayerDownload);

    // Fullscreen toggle
    document.getElementById('fullscreenBtn')?.addEventListener('click', () => {
      const container = document.getElementById('playerViewport');
      if (!document.fullscreenElement) {
        container.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    // Bottom Bar Button 1: Speed (1x)
    document.getElementById('btnPlayerSpeed')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const modal = document.getElementById('playerSpeedPickerModal');
      modal?.classList.toggle('hidden');
    });

    document.querySelectorAll('#playerSpeedPickerModal .speed-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const spd = parseFloat(btn.dataset.speed);
        state.playerSpeed = spd;
        video.playbackRate = spd;
        document.querySelectorAll('#playerSpeedPickerModal .speed-opt-btn').forEach(b => {
          b.classList.toggle('active', parseFloat(b.dataset.speed) === spd);
        });
        const speedTextEl = document.getElementById('playerSpeedText');
        if (speedTextEl) speedTextEl.textContent = `Speed (${spd}x)`;
        document.getElementById('playerSpeedPickerModal')?.classList.add('hidden');
        showToast(`Playback speed: ${spd}x`);
      });
    });

    document.getElementById('playerSpeedPickerModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'playerSpeedPickerModal') {
        e.target.classList.add('hidden');
      }
    });

    // Bottom Bar Button 2: Episodes Drawer (Image 3)
    document.getElementById('btnPlayerEpisodes')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.activePlaying?.anime) {
        populateEpisodesDrawer(state.activePlaying.anime, state.activePlaying.episode);
      }
      document.getElementById('playerEpisodesDrawerBackdrop')?.classList.remove('hidden');
    });

    document.getElementById('closeEpisodesDrawerBtn')?.addEventListener('click', () => {
      document.getElementById('playerEpisodesDrawerBackdrop')?.classList.add('hidden');
    });

    document.getElementById('playerEpisodesDrawerBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'playerEpisodesDrawerBackdrop') {
        e.target.classList.add('hidden');
      }
    });

    // Episode selection inside Episodes Drawer (Image 3)
    document.getElementById('playerDrawerEpisodesList')?.addEventListener('click', (e) => {
      const item = e.target.closest('[data-drawer-ep]');
      if (!item || !state.activePlaying?.anime) return;
      const targetEp = parseInt(item.dataset.drawerEp, 10);
      document.getElementById('playerEpisodesDrawerBackdrop')?.classList.add('hidden');
      openVideoPlayer(state.activePlaying.anime, targetEp, false, state.activePlaying.server || 'anixo');
    });

    // Bottom Bar Button 3: Audio & Subtitles Modal
    document.getElementById('btnPlayerAudioSub')?.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('playerAudioSubBackdrop')?.classList.remove('hidden');
    });

    document.getElementById('closeAudioSubBtn')?.addEventListener('click', () => {
      document.getElementById('playerAudioSubBackdrop')?.classList.add('hidden');
    });

    document.getElementById('playerAudioSubBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'playerAudioSubBackdrop') {
        e.target.classList.add('hidden');
      }
    });

    // Audio choice (sub / dub)
    document.querySelectorAll('#audioTrackList .qs-row').forEach(row => {
      row.addEventListener('click', () => {
        const choice = row.dataset.audioChoice;
        state.playerAudio = choice;
        document.querySelectorAll('#audioTrackList .qs-row').forEach(r => {
          r.classList.toggle('active', r.dataset.audioChoice === choice);
        });
        document.getElementById('playerAudioSubBackdrop')?.classList.add('hidden');
        showToast(`Audio: ${choice === 'dub' ? 'English Dubbed' : 'Original Japanese'}`);
        if (state.activePlaying) {
          openVideoPlayer(state.activePlaying.anime, state.activePlaying.episode, false, state.activePlaying.server, video.currentTime);
        }
      });
    });

    // Subtitles choice (en / off)
    document.querySelectorAll('#subtitleTrackList .qs-row').forEach(row => {
      row.addEventListener('click', () => {
        const choice = row.dataset.subChoice;
        document.querySelectorAll('#subtitleTrackList .qs-row').forEach(r => {
          r.classList.toggle('active', r.dataset.subChoice === choice);
        });
        if (video.textTracks) {
          for (let i = 0; i < video.textTracks.length; i++) {
            video.textTracks[i].mode = (choice === 'off') ? 'disabled' : 'showing';
          }
        }
        document.getElementById('playerAudioSubBackdrop')?.classList.add('hidden');
        showToast(`Subtitles: ${choice === 'off' ? 'Off' : 'English'}`);
      });
    });

    // Bottom Bar Button 4: Quality & Server Modal (Image 2)
    document.getElementById('btnPlayerQualityServer')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.__anililiHls) {
        populateQualityList(window.__anililiHls);
      }
      updateServerListUI(state.activePlaying?.server || 'anixo');
      document.getElementById('playerQualityServerBackdrop')?.classList.remove('hidden');
    });

    document.getElementById('closeQualityServerBtn')?.addEventListener('click', () => {
      document.getElementById('playerQualityServerBackdrop')?.classList.add('hidden');
    });

    document.getElementById('playerQualityServerBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'playerQualityServerBackdrop') {
        e.target.classList.add('hidden');
      }
    });

    // Quality Selection click handler (Left Column, Image 2)
    document.getElementById('qsQualityList')?.addEventListener('click', (e) => {
      const row = e.target.closest('.qs-row');
      if (!row || !window.__anililiHls) return;
      const qIdx = parseInt(row.dataset.qualityIdx, 10);
      window.__anililiHls.currentLevel = qIdx;
      document.querySelectorAll('#qsQualityList .qs-row').forEach(r => {
        r.classList.toggle('active', r === row);
      });
      showToast(`Quality: ${row.querySelector('.qs-label')?.textContent || 'Updated'}`);
    });

    // Server Selection click handler (Right Column, Image 2)
    document.getElementById('qsServerList')?.addEventListener('click', (e) => {
      const row = e.target.closest('.qs-row');
      if (!row) return;
      if (row.dataset.providerAvailable === 'false') {
        showToast('This provider is listed but not connected or verified yet.');
        return;
      }
      if (!state.activePlaying?.anime) return;
      const srvChoice = row.dataset.serverChoice;
      document.querySelectorAll('#qsServerList .qs-row').forEach(r => {
        r.classList.toggle('active', r === row);
      });
      document.getElementById('playerQualityServerBackdrop')?.classList.add('hidden');
      openVideoPlayer(state.activePlaying.anime, state.activePlaying.episode, false, srvChoice, video.currentTime);
    });

    // Bottom Bar Button 5: Next Ep. (Image 1)
    const playNextEp = () => {
      if (!state.activePlaying?.anime) return;
      const totalEps = state.activePlaying.anime.episodes || state.activeDetailTotalEps || getTotalEpisodes(state.activePlaying.anime);
      const nextEp = state.activePlaying.episode + 1;
      if (nextEp <= totalEps) {
        openVideoPlayer(state.activePlaying.anime, nextEp, false, state.activePlaying.server || 'anixo');
        showToast(`Playing Episode ${nextEp}`);
      } else {
        showToast('You are on the latest episode!');
      }
    };
    document.getElementById('btnPlayerNextEp')?.addEventListener('click', playNextEp);
    document.getElementById('drawerNextEpBtn')?.addEventListener('click', playNextEp);

    // My List filter pills
    document.querySelectorAll('#myListFilterBar .filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#myListFilterBar .filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        renderMyList(pill.dataset.filter);
      });
    });

    // Profile settings
    document.getElementById('settingTitleLang')?.addEventListener('change', e => {
      state.settings.titleLang = e.target.value;
      saveStorage(STORAGE.SETTINGS, state.settings);
      showToast(`Title language set to ${e.target.value}`);
      loadHomeData();
    });

    document.getElementById('clearHistoryBtn')?.addEventListener('click', () => {
      state.history = [];
      state.progress = {};
      saveStorage(STORAGE.HISTORY, []);
      saveStorage(STORAGE.PROGRESS, {});
      renderContinueWatching();
      updateProfileStats();
      showToast('Watch history cleared');
    });

    document.getElementById('clearCacheBtn')?.addEventListener('click', () => {
      state.cache = {};
      showToast('Cache cleared. Fetching fresh anime...');
      loadHomeData();
    });

    // Profile Sheet & Avatar Customizer
    let pendingAvatarImage = state.profile.avatarImage || state.profile.avatar || '';

    function updateEditPreview(imgSrc) {
      const preview = document.getElementById('avatarEditPreview');
      if (!preview) return;
      if (imgSrc && (imgSrc.startsWith('http') || imgSrc.startsWith('data:image'))) {
        preview.style.backgroundImage = `url('${imgSrc}')`;
        preview.style.backgroundSize = 'cover';
        preview.style.backgroundPosition = 'center';
        preview.textContent = '';
      } else {
        preview.style.backgroundImage = 'none';
        const nameVal = document.getElementById('editUsername')?.value || state.profile.name || 'A';
        preview.textContent = nameVal[0].toUpperCase();
      }
    }

    function openEditProfileModal() {
      const sheet = document.getElementById('profileSheet');
      if (!sheet) return;
      sheet.classList.remove('hidden');
      const nameInput = document.getElementById('editUsername');
      const bioInput = document.getElementById('editBio');
      if (nameInput) nameInput.value = state.profile.name || '';
      if (bioInput) bioInput.value = state.profile.motto || '';

      pendingAvatarImage = state.profile.avatarImage || state.profile.avatar || (ANIME_AVATARS[0] ? ANIME_AVATARS[0].url : '');
      updateEditPreview(pendingAvatarImage);

      // Render preset anime avatars
      const presetsWrap = document.getElementById('avatarPresetsGrid');
      if (presetsWrap) {
        presetsWrap.innerHTML = ANIME_AVATARS.map(item => `
          <div class="avatar-preset-item ${pendingAvatarImage === item.url ? 'active' : ''}" data-avatar-url="${item.url}" title="${escapeHtml(item.name)}">
            <img src="${item.url}" alt="${escapeHtml(item.name)}" loading="lazy">
            <span class="avatar-preset-name">${escapeHtml(item.name)}</span>
          </div>
        `).join('');

        presetsWrap.querySelectorAll('.avatar-preset-item').forEach(item => {
          item.addEventListener('click', () => {
            presetsWrap.querySelectorAll('.avatar-preset-item').forEach(el => el.classList.remove('active'));
            item.classList.add('active');
            pendingAvatarImage = item.dataset.avatarUrl;
            updateEditPreview(pendingAvatarImage);
          });
        });
      }
    }

    document.getElementById('openEditProfile')?.addEventListener('click', openEditProfileModal);
    document.getElementById('profileAvatarWrap')?.addEventListener('click', openEditProfileModal);

    document.getElementById('closeProfileSheet')?.addEventListener('click', () => {
      document.getElementById('profileSheet')?.classList.add('hidden');
    });

    // Randomize Username Button
    document.getElementById('randomizeUsernameBtn')?.addEventListener('click', () => {
      const freshName = generateRandomUsername();
      const input = document.getElementById('editUsername');
      if (input) input.value = freshName;
      updateEditPreview(pendingAvatarImage);
      showToast(`Generated: ${freshName}`);
    });

    // Custom Photo File Picker Upload
    const avatarInputEl = document.getElementById('avatarFileInput');
    if (avatarInputEl) {
      avatarInputEl.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
          showToast('Please select a valid image');
          return;
        }
        const reader = new FileReader();
        reader.onload = function(evt) {
          pendingAvatarImage = evt.target.result;
          updateEditPreview(pendingAvatarImage);
          document.querySelectorAll('#avatarPresetsGrid .avatar-preset-item').forEach(el => el.classList.remove('active'));
          showToast('Custom photo loaded');
        };
        reader.readAsDataURL(file);
      });
    }

    document.getElementById('uploadAvatarPromptBtn')?.addEventListener('click', () => {
      document.getElementById('avatarFileInput')?.click();
    });

    document.getElementById('saveProfileBtn')?.addEventListener('click', () => {
      state.profile.name = document.getElementById('editUsername')?.value.trim() || state.profile.name;
      state.profile.motto = document.getElementById('editBio')?.value.trim() || state.profile.motto;
      if (pendingAvatarImage) {
        state.profile.avatarImage = pendingAvatarImage;
        state.profile.avatar = pendingAvatarImage;
      }
      saveStorage(STORAGE.PROFILE, state.profile);
      renderProfileHeader();
      document.getElementById('profileSheet')?.classList.add('hidden');
      showToast('Profile updated successfully');
    });

    // AniList Sync Event Handlers
    document.getElementById('syncAnilistBtn')?.addEventListener('click', () => syncFromAniList());
    document.getElementById('myListQuickSyncBtn')?.addEventListener('click', () => syncFromAniList());

    document.getElementById('anilistUsernameInput')?.addEventListener('change', e => {
      state.settings.anilistUsername = e.target.value.trim();
      saveStorage(STORAGE.SETTINGS, state.settings);
    });

    document.getElementById('toggleAnilistTokenBtn')?.addEventListener('click', () => {
      const box = document.getElementById('anilistTokenBox');
      if (box) box.classList.toggle('hidden');
    });

    document.getElementById('saveAnilistTokenBtn')?.addEventListener('click', () => {
      const token = (document.getElementById('anilistTokenInput')?.value || '').trim();
      state.settings.anilistToken = token;
      saveStorage(STORAGE.SETTINGS, state.settings);
      showToast(token ? 'AniList access token saved! Two-way sync active.' : 'AniList token cleared');
    });

    // Discord RPC settings listeners
    document.getElementById('discordRpcToggle')?.addEventListener('change', e => {
      state.settings.discordRpcEnabled = e.target.checked;
      saveStorage(STORAGE.SETTINGS, state.settings);
      fetch('/api/rpc/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: e.target.checked })
      }).catch(() => {});
      showToast(`Discord RPC ${e.target.checked ? 'enabled' : 'disabled'}`);
    });

    document.getElementById('discordClientIdInput')?.addEventListener('change', e => {
      const cid = e.target.value.trim();
      if (cid) {
        state.settings.discordClientId = cid;
        saveStorage(STORAGE.SETTINGS, state.settings);
        fetch('/api/rpc/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId: cid })
        }).catch(() => {});
        showToast('Discord Client ID updated');
      }
    });

    // Reroll Unique User RPC Code
    document.getElementById('rerollRpcCodeBtn')?.addEventListener('click', () => {
      const newCode = generateRandomRpcCode();
      state.settings.userRpcCode = newCode;
      saveStorage(STORAGE.SETTINGS, state.settings);
      const display = document.getElementById('userRpcCodeDisplay');
      if (display) display.textContent = newCode;

      fetch('/api/rpc/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userRpcCode: newCode })
      }).catch(() => {});

      showToast(`🎲 Generated New User RPC Code: ${newCode}`);
      if (state.activePlaying) {
        updateDiscordRpc(state.activePlaying.anime, state.activePlaying.episode, getTotalEpisodes(state.activePlaying.anime));
      } else {
        setIdleDiscordRpc();
      }
    });

    // Test Discord RPC status
    document.getElementById('testDiscordRpcBtn')?.addEventListener('click', () => {
      showToast('Testing Discord RPC connection...');
      fetch('/api/rpc/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userRpcCode: state.settings.userRpcCode })
      }).then(r => r.json()).then(data => {
        const badge = document.getElementById('discordStatusBadge');
        if (badge) {
          badge.textContent = data.connected ? 'Connected' : 'Pipe Standby';
          badge.className = data.connected ? 'badge-status-chip active' : 'badge-status-chip';
        }
        if (data.connected) {
          showToast(`Discord Connected! (Pipe: ${data.pipe}, Client: ${data.clientId?.slice(-4) || 'OK'})`);
        } else {
          showToast(`RPC Ready · Will broadcast when Discord is open (${data.message || 'Standby'})`);
        }
      }).catch(() => {
        showToast('Discord RPC test completed');
      });
    });

    // Storage Presets (Internal Storage, SD Card, PC Downloads)
    document.querySelectorAll('#storagePresetPills .storage-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#storagePresetPills .storage-pill-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const path = btn.dataset.storagePath;
        const input = document.getElementById('downloadLocationInput');
        if (input) input.value = path;
        state.settings.downloadLocation = path;
        saveStorage(STORAGE.SETTINGS, state.settings);
        showToast(`Storage path set to: ${path}`);
      });
    });

    // Save Custom Download Location
    document.getElementById('saveDownloadLocationBtn')?.addEventListener('click', () => {
      const input = document.getElementById('downloadLocationInput');
      const path = input?.value.trim() || '/storage/emulated/0/Download/Animes lili';
      state.settings.downloadLocation = path;
      saveStorage(STORAGE.SETTINGS, state.settings);
      document.querySelectorAll('#storagePresetPills .storage-pill-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.storagePath === path);
      });
      showToast(`Download location saved: ${path}`);
    });

    // Download Quality Selection
    document.getElementById('settingDownloadQuality')?.addEventListener('change', (e) => {
      state.settings.downloadQuality = e.target.value;
      saveStorage(STORAGE.SETTINGS, state.settings);
      showToast(`Download quality set to ${e.target.value}`);
    });

    // Notification Inbox Modal Controls (Nice & Simple)
    document.getElementById('closeNotifModalBtn')?.addEventListener('click', closeNotificationInbox);
    document.getElementById('notificationsModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'notificationsModal') closeNotificationInbox();
    });
    document.getElementById('markAllNotifsReadBtn')?.addEventListener('click', markAllNotificationsRead);
    document.getElementById('clearAllNotifsBtn')?.addEventListener('click', clearAllNotifications);

    // List Status Bottom Sheet Event Handlers
    document.querySelectorAll('#listStatusSheet [data-status-choice]').forEach(item => {
      item.addEventListener('click', () => {
        if (state.activeSheetAnime) {
          setAnimeListStatus(state.activeSheetAnime, item.dataset.statusChoice);
        }
      });
    });

    document.getElementById('closeListSheetBtn')?.addEventListener('click', closeListStatusModal);
    document.getElementById('listStatusSheet')?.addEventListener('click', e => {
      if (e.target.id === 'listStatusSheet') closeListStatusModal();
    });

    document.getElementById('removeSavedBtn')?.addEventListener('click', () => {
      if (state.activeSheetAnime) {
        removeAnimeFromList(state.activeSheetAnime.id);
      }
    });

    document.getElementById('removeContinueBtn')?.addEventListener('click', () => {
      if (state.activeSheetAnime) {
        removeContinueWatching(state.activeSheetAnime.id);
        closeListStatusModal();
      }
    });

    // In-player Re-seek button
    document.getElementById('playerSeekAgainBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const tr = document.getElementById('trailerIframe');
      const seekSec = state.activePlaybackTime || 0;
      if (tr && tr.contentWindow && seekSec > 0) {
        try {
          tr.contentWindow.postMessage(JSON.stringify({ method: 'seek', value: seekSec }), '*');
          tr.contentWindow.postMessage(JSON.stringify({ command: 'seek', parameter: seekSec }), '*');
          tr.contentWindow.postMessage(JSON.stringify({ action: 'seek', time: seekSec }), '*');
          tr.contentWindow.postMessage({ type: 'seek', position: seekSec }, '*');
        } catch (err) {}
        showToast(`Seeked to ${formatTime(seekSec)}`);
      }
    });

    // Global Delegated Clicks
    document.addEventListener('click', e => {
      // 0. Remove from Continue Watching click
      const removeContinueBtn = e.target.closest('[data-remove-continue-id]');
      if (removeContinueBtn) {
        e.stopPropagation();
        e.preventDefault();
        const remId = parseInt(removeContinueBtn.dataset.removeContinueId, 10);
        removeContinueWatching(remId);
        return;
      }

      // 1. Search item click -> IMMEDIATELY CLOSE SEARCH OVERLAY & OPEN DETAILS!
      const searchItem = e.target.closest('[data-search-click-id]');
      if (searchItem) {
        const id = searchItem.dataset.searchClickId;
        document.getElementById('searchOverlay').classList.add('hidden');
        document.getElementById('liveSearchInput').value = '';
        openAnimeDetails(id);
        return;
      }

      // 2. Anime card click
      const card = e.target.closest('[data-anime-id]');
      if (card && !e.target.closest('button')) {
        const id = card.dataset.animeId;
        if (card.dataset.resumeEp) {
          const item = state.history.find(h => h.id == id);
          if (item) {
            const epNum = parseInt(card.dataset.resumeEp, 10);
            const savedSec = state.progress[`${item.id}_${epNum}`]?.time || item.currentTime || 0;
            openVideoPlayer(item, epNum, false, 'anixo', savedSec);
          }
        } else {
          openAnimeDetails(id);
        }
        return;
      }

      // 3. Schedule + My List button
      const schedSaveBtn = e.target.closest('[data-save-id]');
      if (schedSaveBtn) {
        e.stopPropagation();
        openListStatusModal(schedSaveBtn.dataset.saveId);
        return;
      }

      // 4. Episode play click in detail screen
      const epCard = e.target.closest('[data-play-ep]');
      if (epCard) {
        const ep = parseInt(epCard.dataset.playEp, 10);
        if (state.activeDetailAnime) {
          const savedSec = state.progress[`${state.activeDetailAnime.id}_${ep}`]?.time || 0;
          openVideoPlayer(state.activeDetailAnime, ep, false, 'anixo', savedSec);
        }
        return;
      }

      // 5. Player jump episode pill
      const jumpPill = e.target.closest('[data-player-jump]');
      if (jumpPill && state.activePlaying) {
        const ep = parseInt(jumpPill.dataset.playerJump, 10);
        const savedSec = state.progress[`${state.activePlaying.anime.id}_${ep}`]?.time || 0;
        openVideoPlayer(state.activePlaying.anime, ep, state.activePlaying.isTrailer, state.activePlaying.server, savedSec);
        return;
      }

      // 6. Genre tile click
      const genreTile = e.target.closest('[data-genre-name]');
      if (genreTile) {
        openGenreCatalog(genreTile.dataset.genreName);
        return;
      }

      // 7. See all genre jumps
      const genreJump = e.target.closest('[data-genre-jump]');
      if (genreJump) {
        switchView('Genres');
        openGenreCatalog(genreJump.dataset.genreJump);
        return;
      }

      // 8. Schedule day select
      const schedDay = e.target.closest('[data-sched-idx]');
      if (schedDay) {
        state.activeScheduleDay = parseInt(schedDay.dataset.schedIdx, 10);
        renderScheduleDays();
        loadScheduleItems();
        return;
      }

      // 9. Episode download button on episode card
      const dlEpBtn = e.target.closest('[data-download-ep]');
      if (dlEpBtn) {
        e.stopPropagation();
        e.preventDefault();
        const epNum = parseInt(dlEpBtn.dataset.downloadEp, 10);
        if (state.activeDetailAnime) {
          downloadEpisode(state.activeDetailAnime, epNum);
        }
        return;
      }

      // 10. Notification card click in Notification Inbox
      const notifCard = e.target.closest('[data-notif-id]');
      if (notifCard) {
        const notifId = notifCard.dataset.notifId;
        const item = state.notifications.find(n => n.id === notifId);
        if (item) {
          item.unread = false;
          saveStorage(STORAGE.NOTIFICATIONS, state.notifications);
          updateNotifBadgeUI();
          notifCard.classList.remove('unread');
          if (item.animeId) {
            closeNotificationInbox();
            openAnimeDetails(item.animeId);
          }
        }
        return;
      }

      // 11. Close server dropdown menu when clicking outside
      if (!e.target.closest('.player-server-dropdown-wrap')) {
        const sMenu = document.getElementById('serverDropdownMenu');
        if (sMenu && !sMenu.classList.contains('hidden')) {
          sMenu.classList.add('hidden');
          document.getElementById('serverDropdownBtn')?.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  // ==========================================
  // 13. APP STARTUP
  // ==========================================

  function init() {
    renderContinueWatching();
    updateProfileStats();
    renderProfileHeader();
    updateNotifBadgeUI();

    // Populate Settings UI
    const rpcDisplay = document.getElementById('userRpcCodeDisplay');
    if (rpcDisplay && state.settings.userRpcCode) {
      rpcDisplay.textContent = state.settings.userRpcCode;
    }
    const dlInput = document.getElementById('downloadLocationInput');
    if (dlInput && state.settings.downloadLocation) {
      dlInput.value = state.settings.downloadLocation;
      document.querySelectorAll('#storagePresetPills .storage-pill-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.storagePath === state.settings.downloadLocation);
      });
    }
    const dlQuality = document.getElementById('settingDownloadQuality');
    if (dlQuality && state.settings.downloadQuality) {
      dlQuality.value = state.settings.downloadQuality;
    }

    initListeners();
    loadHomeData();
    setIdleDiscordRpc();

    // 3-second branded splash loading screen dismiss
    setTimeout(() => {
      const splash = document.getElementById('appLoadingScreen');
      if (splash) {
        splash.classList.add('fade-out');
        setTimeout(() => {
          if (splash.parentNode) splash.parentNode.removeChild(splash);
        }, 500);
      }
    }, 3000);

    window.addEventListener('beforeunload', () => {
      clearDiscordRpc();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
