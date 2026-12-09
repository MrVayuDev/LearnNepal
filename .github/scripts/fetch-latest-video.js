const fs = require('fs');
const path = require('path');
const { XMLParser } = require('fast-xml-parser');

const CHANNEL_ID = 'UC5lGlVNDwjPWYNvaBVhN6cg';
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const CHANNEL_VIDEOS_URL = `https://www.youtube.com/channel/${CHANNEL_ID}/videos`;
const JSON_PATH = path.join(__dirname, '../../data/latest-video.json');

const REQUEST_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept': 'application/atom+xml, application/xml, text/xml, text/html;q=0.9, */*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Cache-Control': 'no-cache',
  'Pragma': 'no-cache'
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, attempts = 3) {
  let lastError;
  for (let i = 1; i <= attempts; i++) {
    try {
      const sep = url.includes('?') ? '&' : '?';
      const target = `${url}${sep}_cb=${Date.now()}`;
      const response = await fetch(target, { headers: REQUEST_HEADERS });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.text();
    } catch (err) {
      lastError = err;
      console.warn(`Attempt ${i}/${attempts} failed for ${url}: ${err.message}`);
      if (i < attempts) {
        await sleep(1500 * i);
      }
    }
  }
  throw lastError;
}

async function fetchFromRss() {
  console.log(`Fetching RSS feed from: ${RSS_URL}`);
  const xmlData = await fetchWithRetry(RSS_URL, 3);
  const parser = new XMLParser({ ignoreAttributes: false });
  const result = parser.parse(xmlData);

  if (!result.feed || !result.feed.entry) {
    return null;
  }

  const entries = Array.isArray(result.feed.entry) ? result.feed.entry : [result.feed.entry];
  entries.sort((a, b) => new Date(b.published).getTime() - new Date(a.published).getTime());

  const latestEntry = entries[0];
  const videoId = latestEntry['yt:videoId'];
  if (!videoId) return null;

  return {
    id: videoId,
    title: String(latestEntry.title || '').trim(),
    thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    published: latestEntry.published || new Date().toISOString(),
    url: `https://youtu.be/${videoId}`
  };
}

async function fetchFromChannelHtml() {
  console.log(`Falling back to channel videos page: ${CHANNEL_VIDEOS_URL}`);
  const html = await fetchWithRetry(CHANNEL_VIDEOS_URL, 2);
  const match = html.match(/"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]*?"title":\{"runs":\[\{"text":"((?:\\.|[^"\\])+)"\}/);
  if (!match) {
    throw new Error('Could not parse videoRenderer from YouTube channel HTML');
  }
  const videoId = match[1];
  const rawTitle = match[2];
  const title = JSON.parse(`"${rawTitle}"`);
  return {
    id: videoId,
    title: title,
    thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    published: new Date().toISOString(),
    url: `https://youtu.be/${videoId}`
  };
}

async function fetchLatestVideo() {
  try {
    let newVideoData = null;
    try {
      newVideoData = await fetchFromRss();
    } catch (rssErr) {
      console.warn('RSS fetch failed after retries:', rssErr.message);
      newVideoData = await fetchFromChannelHtml();
    }

    if (!newVideoData || !newVideoData.id) {
      console.log('No video entries found.');
      process.exit(0);
    }

    let existingData = {};
    if (fs.existsSync(JSON_PATH)) {
      const rawData = fs.readFileSync(JSON_PATH, 'utf8');
      try {
        existingData = JSON.parse(rawData);
      } catch (e) {
        console.warn('Could not parse existing JSON, recreating file.');
      }
    } else {
      fs.mkdirSync(path.dirname(JSON_PATH), { recursive: true });
    }

    if (existingData.id !== newVideoData.id || existingData.title !== newVideoData.title) {
      console.log(`New video detected! ID: ${newVideoData.id} - ${newVideoData.title}`);
      fs.writeFileSync(JSON_PATH, JSON.stringify(newVideoData, null, 2));
      console.log('Updated latest-video.json successfully.');
    } else {
      console.log('No new video found. latest-video.json is up to date.');
    }
  } catch (error) {
    console.error('Error fetching or processing YouTube feed:', error.message);
    process.exit(1);
  }
}

fetchLatestVideo();
