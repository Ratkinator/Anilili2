const http = require('http');
const https = require('https');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const discordRpc = require('./discord-rpc');

const PORT = 3400;
const WWW_ROOT = path.join(__dirname, 'www');
const APP_ROOT = __dirname;
const anikotoResponseCache = new Map();

const MIME = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'Anilili/1.2 (Node.js)' } }, (res) => {
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(raw));
        } catch (e) {
          resolve({ error: 'Failed to parse JSON', raw });
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(6000, () => {
      req.abort();
      reject(new Error('Request timeout'));
    });
  });
}

function padBytes(str, len) {
  const buf = Buffer.from(str, 'utf8');
  const out = Buffer.alloc(len, 0);
  buf.copy(out, 0, 0, Math.min(len, buf.length));
  return out;
}

function b64UrlDecode(str) {
  let s = str.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Buffer.from(s, 'base64');
}

function decryptMegaplayEnc(encB64, keyStr = "i?LMTAx0Q6,:}50U", ivStr = "W0;27ToaUpl_P%'c") {
  const key = padBytes(keyStr, 32);
  const iv = padBytes(ivStr, 16);
  const ciphertext = b64UrlDecode(encB64);
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  decipher.setAutoPadding(true);
  let decrypted = decipher.update(ciphertext);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString('utf8');
}

function fetchWithReferer(url, referer = 'https://megaplay.buzz/', timeoutMs = 7000) {
  return new Promise((resolve, reject) => {
    try {
      const u = new URL(url);
      const client = u.protocol === 'http:' ? http : https;
      const req = client.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': referer,
          'X-Requested-With': 'XMLHttpRequest'
        }
      }, res => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const redirectUrl = new URL(res.headers.location, url).href;
          return resolve(fetchWithReferer(redirectUrl, referer, timeoutMs));
        }
        let text = '';
        res.on('data', c => text += c);
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, text }));
      });
      req.on('error', reject);
      req.setTimeout(timeoutMs, () => {
        req.abort();
        reject(new Error('Request timeout for ' + url));
      });
    } catch (e) {
      reject(e);
    }
  });
}

function rewriteM3u8(manifestText, baseUrl, proxyEndpoint = '/api/megaplay/proxy') {
  const lines = manifestText.split('\n');
  const rewritten = lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed) return line;

    if (trimmed.startsWith('#')) {
      return line.replace(/URI=["']([^"']+)["']/g, (match, uri) => {
        try {
          const absoluteUri = new URL(uri, baseUrl).href;
          return `URI="${proxyEndpoint}?url=${encodeURIComponent(absoluteUri)}"`;
        } catch (e) {
          return match;
        }
      });
    }

    try {
      const absoluteUrl = new URL(trimmed, baseUrl).href;
      return `${proxyEndpoint}?url=${encodeURIComponent(absoluteUrl)}`;
    } catch (e) {
      return line;
    }
  });
  return rewritten.join('\n');
}

async function resolveMegaplaySource(aniId, ep = 1, lang = 'sub', malId = null) {
  const urlsToTry = [];
  if (malId) {
    urlsToTry.push(`https://megaplay.buzz/stream/mal/${malId}/${ep}/${lang}`);
  }
  if (aniId) {
    urlsToTry.push(`https://megaplay.buzz/stream/ani/${aniId}/${ep}/${lang}`);
  }

  let dataId = null;
  for (const pageUrl of urlsToTry) {
    try {
      const pageRes = await fetchWithReferer(pageUrl, 'https://anikura.club/');
      const m = pageRes.text.match(/data-id=["'](\d+)["']/i) || pageRes.text.match(/data-realid=["'](\d+)["']/i);
      if (m && m[1]) {
        dataId = m[1];
        break;
      }
    } catch (e) {}
  }

  if (!dataId) {
    throw new Error('MegaPlay stream episode not found');
  }

  const sourcesRes = await fetchWithReferer(`https://megaplay.buzz/stream/getSourcesNew?id=${dataId}`, 'https://megaplay.buzz/');
  const sourcesJson = JSON.parse(sourcesRes.text);

  if (!sourcesJson.enc) {
    throw new Error('MegaPlay enc stream blob not found in getSources response');
  }

  const decryptedJson = decryptMegaplayEnc(sourcesJson.enc);
  const decrypted = JSON.parse(decryptedJson);

  return {
    hlsUrl: decrypted.file,
    tracks: sourcesJson.tracks || [],
    intro: sourcesJson.intro || null,
    outro: sourcesJson.outro || null,
    image: sourcesJson.image || ''
  };
}

async function resolveAnixoSource(aniId, ep = 1, lang = 'sub') {
  const pageRes = await fetchWithReferer(`https://anixo.buzz/embed/ani/${aniId}/${ep}/${lang}`, 'https://anikura.club/');
  const m = pageRes.text.match(/window\.__INITIAL_STREAM__\s*=\s*({[\s\S]*?});/);
  if (!m) {
    throw new Error('AniXo stream metadata not found');
  }
  const parsed = JSON.parse(m[1]);
  if (!parsed.streamUrl) {
    throw new Error('AniXo streamUrl not found');
  }
  return {
    hlsUrl: parsed.streamUrl,
    tracks: parsed.subtitles || [],
    intro: parsed.intro || null,
    outro: parsed.outro || null,
    image: ''
  };
}

async function resolveUnifiedHls(server = 'anixo', aniId, ep = 1, lang = 'sub', malId = null) {
  let source = null;
  let serverUsed = server;

  if (server === 'megaplay') {
    try {
      source = await resolveMegaplaySource(aniId, ep, lang, malId);
    } catch (e) {
      source = await resolveAnixoSource(aniId, ep, lang);
      serverUsed = 'anixo';
    }
  } else {
    try {
      source = await resolveAnixoSource(aniId, ep, lang);
      serverUsed = 'anixo';
    } catch (e) {
      source = await resolveMegaplaySource(aniId, ep, lang, malId);
      serverUsed = 'megaplay';
    }
  }

  return { ...source, serverUsed };
}

const server = http.createServer(async (req, res) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  // Discord RPC API
  if (pathname === '/api/rpc') {
    if (req.method === 'POST') {
      const data = await readBody(req);
      if (data.userRpcCode) {
        discordRpc.setUserRpcCode(data.userRpcCode);
      }
      let activity;
      if (data.idle || data.action === 'idle') {
        activity = discordRpc.getIdleActivity();
      } else {
        activity = discordRpc.getWatchingActivity(data.title, data.episode, data.totalEpisodes, data.coverImage);
      }

      discordRpc.setActivity(activity);

      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({
        status: 'ok',
        connected: discordRpc.isConnected,
        userRpcCode: discordRpc.userRpcCode,
        clientId: discordRpc.clientId,
        activity
      }));
      return;
    } else if (req.method === 'DELETE') {
      discordRpc.clearActivity();
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({ status: 'cleared' }));
      return;
    }
  }

  if (pathname === '/api/rpc/idle' && req.method === 'POST') {
    const data = await readBody(req);
    if (data.userRpcCode) {
      discordRpc.setUserRpcCode(data.userRpcCode);
    }
    const activity = discordRpc.getIdleActivity();
    discordRpc.setActivity(activity);
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({
      status: 'ok',
      connected: discordRpc.isConnected,
      userRpcCode: discordRpc.userRpcCode,
      activity
    }));
    return;
  }

  if (pathname === '/api/rpc/clear' && req.method === 'POST') {
    discordRpc.clearActivity();
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({ status: 'cleared' }));
    return;
  }

  if (pathname === '/api/rpc/status') {
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify(discordRpc.getStatus()));
    return;
  }

  if (pathname === '/api/rpc/test' && req.method === 'POST') {
    const connected = await discordRpc.connect();
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({
      status: connected ? 'connected' : 'error',
      ...discordRpc.getStatus()
    }));
    return;
  }

  if (pathname === '/api/rpc/code' && req.method === 'POST') {
    const data = await readBody(req);
    if (data.code) {
      discordRpc.setUserRpcCode(data.code);
    } else {
      discordRpc.userRpcCode = discordRpc.generateUserRpcCode();
    }
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({
      status: 'ok',
      userRpcCode: discordRpc.userRpcCode
    }));
    return;
  }

  if (pathname === '/api/rpc/config' && req.method === 'POST') {
    const data = await readBody(req);
    if (typeof data.enabled === 'boolean') discordRpc.enabled = data.enabled;
    if (data.clientId) discordRpc.setClientId(data.clientId);
    if (data.userRpcCode) discordRpc.setUserRpcCode(data.userRpcCode);
    if (!discordRpc.enabled) discordRpc.clearActivity();
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify(discordRpc.getStatus()));
    return;
  }

  // Anikoto API adapter. The provider documents backend use, so cache responses
  // locally and never call it directly from the app's browser.
  if (pathname === '/api/scrape/anikoto') {
    const action = urlObj.searchParams.get('action') || 'recent';
    const id = urlObj.searchParams.get('id') || '';
    const page = Math.min(50, Math.max(1, parseInt(urlObj.searchParams.get('page') || '1', 10) || 1));
    const perPage = Math.min(60, Math.max(1, parseInt(urlObj.searchParams.get('per_page') || '20', 10) || 20));
    const ani = urlObj.searchParams.get('ani') || '';
    const mal = urlObj.searchParams.get('mal') || '';
    const ep = Math.max(1, parseInt(urlObj.searchParams.get('ep') || '1', 10) || 1);
    const lang = urlObj.searchParams.get('lang') === 'dub' ? 'dub' : 'sub';

    const sendJson = (status, payload) => {
      res.writeHead(status, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'private, max-age=60'
      });
      res.end(JSON.stringify(payload));
    };

    const cachedAnikotoJson = async (target, ttlMs = 5 * 60 * 1000) => {
      const cached = anikotoResponseCache.get(target);
      if (cached && cached.expiresAt > Date.now()) return cached.value;
      const value = await fetchJson(target);
      if (!value || value.ok === false || value.error) {
        throw new Error(value?.error || 'Anikoto API returned an unsuccessful response');
      }
      anikotoResponseCache.set(target, { value, expiresAt: Date.now() + ttlMs });
      return value;
    };

    try {
      if (action === 'recent') {
        const result = await cachedAnikotoJson(
          `https://anikotoapi.site/recent-anime?page=${page}&per_page=${perPage}`,
          3 * 60 * 1000
        );
        return sendJson(200, result);
      }

      if (action === 'series') {
        if (!/^\\d+$/.test(id)) return sendJson(400, { ok: false, error: 'A numeric Anikoto series id is required.' });
        const result = await cachedAnikotoJson(`https://anikotoapi.site/series/${id}`, 10 * 60 * 1000);
        return sendJson(200, result);
      }

      if (action === 'resolve') {
        if (!/^\\d+$/.test(ani) && !/^\\d+$/.test(mal)) {
          return sendJson(400, { ok: false, error: 'A numeric AniList or MAL id is required.' });
        }

        // The documented API has no search endpoint. Match against one cached
        // recent page using its published AniList/MAL identifiers.
        const recent = await cachedAnikotoJson(
          'https://anikotoapi.site/recent-anime?page=1&per_page=60',
          5 * 60 * 1000
        );
        const entries = Array.isArray(recent?.data) ? recent.data : [];
        const match = entries.find(item =>
          (ani && String(item.ani_id || '') === ani) ||
          (mal && String(item.mal_id || '') === mal)
        );
        if (!match) {
          return sendJson(404, {
            ok: false,
            error: 'This anime is not present in Anikoto’s first recent catalogue page.',
            provider: 'Anikoto'
          });
        }

        const seriesResult = await cachedAnikotoJson(
          `https://anikotoapi.site/series/${encodeURIComponent(match.id)}`,
          10 * 60 * 1000
        );
        const seriesData = seriesResult?.data || {};
        const episodes = Array.isArray(seriesData.episodes) ? seriesData.episodes : [];
        const episode = episodes.find(item => Number(item.number) === ep);
        const embedUrl = episode?.embed_url?.[lang];
        if (!embedUrl) {
          return sendJson(404, { ok: false, error: `Anikoto has no ${lang} embed for episode ${ep}.` });
        }

        const parsedEmbed = new URL(embedUrl);
        if (parsedEmbed.protocol !== 'https:' || parsedEmbed.hostname !== 'megaplay.buzz') {
          return sendJson(502, { ok: false, error: 'Anikoto returned an unrecognised embed host.' });
        }

        return sendJson(200, {
          ok: true,
          provider: 'Anikoto',
          anime: seriesData.anime || match,
          episode: { id: episode.id, number: episode.number, title: episode.title },
          language: lang,
          embedUrl: parsedEmbed.href
        });
      }

      return sendJson(400, { ok: false, error: 'Unsupported Anikoto action. Use recent, series, or resolve.' });
    } catch (err) {
      return sendJson(502, { ok: false, error: err.message });
    }
  }

  // Animepahe Sync Downloader API (supports animepahe-sync-tray architecture)
  if (pathname === '/api/animepahe') {
    const action = urlObj.searchParams.get('action') || 'search';
    const query = urlObj.searchParams.get('q') || '';
    const ep = urlObj.searchParams.get('ep') || '1';
    const quality = urlObj.searchParams.get('quality') || '720p';

    try {
      if (action === 'search' && query) {
        const paheUrl = `https://animepahe.ru/api?m=search&q=${encodeURIComponent(query)}`;
        const result = await fetchJson(paheUrl);
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify(result));
        return;
      }

      if (action === 'download' && query) {
        // Query Animepahe index to resolve episode download stream
        let downloadUrl = null;
        let episodeInfo = null;
        try {
          const searchData = await fetchJson(`https://animepahe.ru/api?m=search&q=${encodeURIComponent(query)}`);
          if (searchData && searchData.data && searchData.data.length > 0) {
            const session = searchData.data[0].session;
            const releaseData = await fetchJson(`https://animepahe.ru/api?m=release&id=${encodeURIComponent(session)}&sort=episode_asc&page=1`);
            if (releaseData && releaseData.data && releaseData.data.length > 0) {
              const epMatch = releaseData.data.find(e => String(e.episode) === String(ep)) || releaseData.data[0];
              if (epMatch) {
                episodeInfo = epMatch;
                downloadUrl = `https://animepahe.ru/play/${session}/${epMatch.session}`;
              }
            }
          }
        } catch (e) {
          // Fall back gracefully
        }

        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({
          status: 'ok',
          provider: 'Animepahe Sync Engine',
          query,
          episode: ep,
          quality,
          folder: 'Download/Animes lili',
          episodeInfo,
          downloadUrl: downloadUrl || `https://vidsrc.stream/embed/anime/${encodeURIComponent(query)}/${ep}`
        }));
        return;
      }

      res.writeHead(400, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({ error: 'Invalid action or missing parameters' }));
    } catch (err) {
      res.writeHead(500, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // MegaPlay Direct HLS Metadata Resolver
  if (pathname === '/api/megaplay/meta') {
    const ani = urlObj.searchParams.get('ani');
    const mal = urlObj.searchParams.get('mal');
    const ep = urlObj.searchParams.get('ep') || '1';
    const lang = urlObj.searchParams.get('lang') || 'sub';

    try {
      const meta = await resolveMegaplaySource(ani, ep, lang, mal);
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({
        status: 'ok',
        hlsManifest: `/api/megaplay/hls?ani=${ani || ''}&mal=${mal || ''}&ep=${ep}&lang=${lang}`,
        rawHlsUrl: meta.hlsUrl,
        tracks: meta.tracks,
        intro: meta.intro,
        outro: meta.outro,
        image: meta.image
      }));
    } catch (err) {
      res.writeHead(500, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // MegaPlay HLS Master Playlist Proxy
  if (pathname === '/api/megaplay/hls') {
    const ani = urlObj.searchParams.get('ani');
    const mal = urlObj.searchParams.get('mal');
    const ep = urlObj.searchParams.get('ep') || '1';
    const lang = urlObj.searchParams.get('lang') || 'sub';

    try {
      const meta = await resolveMegaplaySource(ani, ep, lang, mal);
      const manifestRes = await fetchWithReferer(meta.hlsUrl, 'https://megaplay.buzz/');
      const rewritten = rewriteM3u8(manifestRes.text, meta.hlsUrl);

      res.writeHead(200, {
        'Content-Type': 'application/vnd.apple.mpegurl',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      });
      res.end(rewritten);
    } catch (err) {
      res.writeHead(502, {
        'Content-Type': 'text/plain',
        'Access-Control-Allow-Origin': '*'
      });
      res.end('MegaPlay HLS error: ' + err.message);
    }
    return;
  }

  // MegaPlay Media & Sub-Playlist Proxy (bypasses CDN referer blocks)
  if (pathname === '/api/megaplay/proxy') {
    const targetUrl = urlObj.searchParams.get('url');
    if (!targetUrl) {
      res.writeHead(400, { 'Access-Control-Allow-Origin': '*' });
      res.end('Missing url parameter');
      return;
    }

    try {
      const u = new URL(targetUrl);
      const isM3u8 = targetUrl.includes('.m3u8');
      const client = u.protocol === 'http:' ? http : https;

      client.get(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'https://megaplay.buzz/'
        }
      }, proxyRes => {
        if (proxyRes.statusCode >= 300 && proxyRes.statusCode < 400 && proxyRes.headers.location) {
          const redirectUrl = new URL(proxyRes.headers.location, targetUrl).href;
          res.writeHead(302, {
            'Location': `/api/megaplay/proxy?url=${encodeURIComponent(redirectUrl)}`,
            'Access-Control-Allow-Origin': '*'
          });
          res.end();
          return;
        }

        if (isM3u8) {
          let data = '';
          proxyRes.on('data', c => data += c);
          proxyRes.on('end', () => {
            const rewritten = rewriteM3u8(data, targetUrl);
            res.writeHead(200, {
              'Content-Type': 'application/vnd.apple.mpegurl',
              'Access-Control-Allow-Origin': '*',
              'Cache-Control': 'no-cache'
            });
            res.end(rewritten);
          });
        } else {
          const contentType = targetUrl.endsWith('.vtt')
            ? 'text/vtt'
            : (proxyRes.headers['content-type'] || 'video/mp2t');

          const headers = {
            'Content-Type': contentType,
            'Access-Control-Allow-Origin': '*'
          };
          if (proxyRes.headers['content-length']) {
            headers['Content-Length'] = proxyRes.headers['content-length'];
          }
          res.writeHead(proxyRes.statusCode || 200, headers);
          proxyRes.pipe(res);
        }
      }).on('error', err => {
        res.writeHead(502, { 'Access-Control-Allow-Origin': '*' });
        res.end('Proxy error: ' + err.message);
      });
    } catch (err) {
      res.writeHead(400, { 'Access-Control-Allow-Origin': '*' });
      res.end('Invalid URL parameter: ' + err.message);
    }
    return;
  }

  // ==========================================
  // UNIFIED STREAM HLS ENGINE (All Providers)
  // ==========================================
  if (pathname === '/api/stream/meta') {
    const srv = urlObj.searchParams.get('server') || 'anixo';
    const ani = urlObj.searchParams.get('ani');
    const mal = urlObj.searchParams.get('mal');
    const ep = urlObj.searchParams.get('ep') || '1';
    const lang = urlObj.searchParams.get('lang') || 'sub';

    try {
      const meta = await resolveUnifiedHls(srv, ani, ep, lang, mal);
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({
        status: 'ok',
        server: meta.serverUsed,
        hlsManifest: `/api/stream/hls?server=${meta.serverUsed}&ani=${ani || ''}&mal=${mal || ''}&ep=${ep}&lang=${lang}`,
        rawHlsUrl: meta.hlsUrl,
        tracks: meta.tracks,
        intro: meta.intro,
        outro: meta.outro
      }));
    } catch (err) {
      res.writeHead(500, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  if (pathname === '/api/stream/hls') {
    const srv = urlObj.searchParams.get('server') || 'anixo';
    const ani = urlObj.searchParams.get('ani');
    const mal = urlObj.searchParams.get('mal');
    const ep = urlObj.searchParams.get('ep') || '1';
    const lang = urlObj.searchParams.get('lang') || 'sub';

    try {
      const meta = await resolveUnifiedHls(srv, ani, ep, lang, mal);
      const referer = meta.serverUsed === 'megaplay' ? 'https://megaplay.buzz/' : 'https://anixo.buzz/';
      const manifestRes = await fetchWithReferer(meta.hlsUrl, referer);
      const rewritten = rewriteM3u8(manifestRes.text, meta.hlsUrl, '/api/stream/proxy');

      res.writeHead(200, {
        'Content-Type': 'application/vnd.apple.mpegurl',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      });
      res.end(rewritten);
    } catch (err) {
      res.writeHead(502, {
        'Content-Type': 'text/plain',
        'Access-Control-Allow-Origin': '*'
      });
      res.end('Stream error: ' + err.message);
    }
    return;
  }

  if (pathname === '/api/stream/proxy') {
    const targetUrl = urlObj.searchParams.get('url');
    if (!targetUrl) {
      res.writeHead(400, { 'Access-Control-Allow-Origin': '*' });
      res.end('Missing url');
      return;
    }

    try {
      const u = new URL(targetUrl);
      const isM3u8 = targetUrl.includes('.m3u8');
      const client = u.protocol === 'http:' ? http : https;
      const referer = targetUrl.includes('anixo') ? 'https://anixo.buzz/' : 'https://megaplay.buzz/';

      client.get(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': referer
        }
      }, proxyRes => {
        if (proxyRes.statusCode >= 300 && proxyRes.statusCode < 400 && proxyRes.headers.location) {
          const redirectUrl = new URL(proxyRes.headers.location, targetUrl).href;
          res.writeHead(302, {
            'Location': `/api/stream/proxy?url=${encodeURIComponent(redirectUrl)}`,
            'Access-Control-Allow-Origin': '*'
          });
          res.end();
          return;
        }

        if (isM3u8) {
          let data = '';
          proxyRes.on('data', c => data += c);
          proxyRes.on('end', () => {
            const rewritten = rewriteM3u8(data, targetUrl, '/api/stream/proxy');
            res.writeHead(200, {
              'Content-Type': 'application/vnd.apple.mpegurl',
              'Access-Control-Allow-Origin': '*',
              'Cache-Control': 'no-cache'
            });
            res.end(rewritten);
          });
        } else {
          const contentType = targetUrl.endsWith('.vtt')
            ? 'text/vtt'
            : (proxyRes.headers['content-type'] || 'video/mp2t');

          const headers = {
            'Content-Type': contentType,
            'Access-Control-Allow-Origin': '*'
          };
          if (proxyRes.headers['content-length']) {
            headers['Content-Length'] = proxyRes.headers['content-length'];
          }
          res.writeHead(proxyRes.statusCode || 200, headers);
          proxyRes.pipe(res);
        }
      }).on('error', err => {
        res.writeHead(502, { 'Access-Control-Allow-Origin': '*' });
        res.end('Proxy error: ' + err.message);
      });
    } catch (err) {
      res.writeHead(400, { 'Access-Control-Allow-Origin': '*' });
      res.end('Invalid URL: ' + err.message);
    }
    return;
  }

  // Static file serving: Check www first, then fallback to root
  let reqPath = pathname === '/' ? '/index.html' : pathname;
  let filePath = path.join(WWW_ROOT, reqPath);

  if (!fs.existsSync(filePath)) {
    filePath = path.join(APP_ROOT, reqPath);
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, {
        'Content-Type': 'text/plain',
        'Access-Control-Allow-Origin': '*'
      });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Anilili running at http://localhost:${PORT}/ (Discord RPC & Scraper API ready)`);
  discordRpc.connect().catch(() => {});
});
