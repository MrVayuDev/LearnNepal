document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('latest-video-section');
  if (!container) return;

  function getPrefix() {
    const parts = window.location.pathname.replace(/\\/g, '/').split('/');
    const idx = parts.indexOf('pages');
    if (idx === -1) return '';
    return '../'.repeat(parts.length - idx - 1);
  }

  const prefix = getPrefix();
  const JSON_URL = prefix + 'data/latest-video.json';

  function buildPlaylistEcosystem() {
    const lib = window.LN_YT_LIBRARY;
    if (!lib) return '';

    const econPl = lib.playlists[0];
    const acctPl = lib.playlists[1];
    const unit1Vid = lib.videos.find(v => v.id === 'jzj0yDB-yEk');

    return `
      <div class="yt-playlist-ecosystem" aria-label="Featured YouTube Playlists and Series">
        <article class="yt-eco-card">
          <div>
            <span class="yt-eco-kicker">Full Course Playlist</span>
            <h4>${econPl.title}</h4>
            <p>${econPl.desc}</p>
          </div>
          <div class="yt-eco-actions">
            <a href="${econPl.url}" target="_blank" rel="noopener noreferrer" class="yt-action-link yt-red">Watch Playlist &rarr;</a>
            <a href="${prefix}${econPl.noteUrl}" class="yt-action-link">${econPl.noteLabel}</a>
          </div>
        </article>

        <article class="yt-eco-card">
          <div>
            <span class="yt-eco-kicker">Class 10 Account</span>
            <h4>${acctPl.title}</h4>
            <p>${acctPl.desc}</p>
          </div>
          <div class="yt-eco-actions">
            <a href="${acctPl.url}" target="_blank" rel="noopener noreferrer" class="yt-action-link yt-red">Watch Playlist &rarr;</a>
            <a href="${prefix}pages/videos/index.html?v=LDxj9RebdeE" class="yt-action-link">Business Accounting Video</a>
          </div>
        </article>

        <article class="yt-eco-card">
          <div>
            <span class="yt-eco-kicker">Most Popular Marathon</span>
            <h4>${unit1Vid ? unit1Vid.title : 'Class 10 Economics Unit 1 All Chapters'}</h4>
            <p>${unit1Vid ? unit1Vid.desc : 'All Unit 1 chapters in one complete video lesson.'}</p>
          </div>
          <div class="yt-eco-actions">
            <a href="${unit1Vid ? unit1Vid.watchUrl : 'https://www.youtube.com/watch?v=jzj0yDB-yEk'}" target="_blank" rel="noopener noreferrer" class="yt-action-link yt-red">Watch Full Unit 1 &rarr;</a>
            <a href="${prefix}pages/videos/index.html" class="yt-action-link">All Video Lessons</a>
          </div>
        </article>
      </div>
    `;
  }

  function renderCard(data) {
    if (!data || !data.id) {
      container.style.display = 'none';
      return;
    }

    const pubDate = new Date(data.published);
    const formattedDate = isNaN(pubDate)
      ? data.published
      : pubDate.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

    const embedUrl = `https://www.youtube.com/embed/${data.id}?rel=0`;

    container.innerHTML = `
      <div class="latest-video-card">
        <div class="video-thumb-link" data-yt-facade data-yt-embed="${embedUrl}" data-yt-title="${data.title}" style="aspect-ratio:16/9;">
          <img src="${data.thumbnail}" alt="${data.title}" loading="lazy">
          <div class="video-play-overlay">
            <span class="video-play-btn" aria-label="Play ${data.title}">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>
            </span>
          </div>
          <span class="video-duration-pill">Click to Play</span>
        </div>
        <div class="video-info">
          <div class="video-meta-row">
            <span class="video-live-badge">
              <span class="live-dot"></span>
              Latest Video
            </span>
            <span class="video-date">${formattedDate}</span>
          </div>
          <h3>
            <a href="${data.url}" target="_blank" rel="noopener noreferrer">${data.title}</a>
          </h3>
          <p>Watch our step-by-step video explanation on <strong>@OfficialLearnNepal</strong> alongside the written chapter notes.</p>
          <div class="video-actions">
            <a href="${data.url}" target="_blank" rel="noopener noreferrer" class="btn-yt btn-sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>
              Watch on YouTube
            </a>
            <a href="https://www.youtube.com/@OfficialLearnNepal?sub_confirmation=1" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
              Subscribe (@OfficialLearnNepal)
            </a>
            <a href="${prefix}pages/videos/index.html" class="btn btn-ghost btn-sm">
              All Videos &amp; Playlists &rarr;
            </a>
          </div>
        </div>
      </div>
      ${buildPlaylistEcosystem()}
    `;
  }

  fetch(`${JSON_URL}?t=${Date.now()}`, { cache: 'no-store' })
    .then(response => {
      if (!response.ok) throw new Error('Network response was not ok');
      return response.json();
    })
    .then(renderCard)
    .catch(() => {
      // Fallback to latest curated video when opened locally via file://
      renderCard({
        id: 'ySsdS-em2EU',
        title: 'Class 10 Economics Unit-5 Chapter-1 : कृषि (Agriculture) All Exercise Solution | New Course 2083',
        thumbnail: 'https://img.youtube.com/vi/ySsdS-em2EU/hqdefault.jpg',
        published: '2026-12-05T02:00:27+00:00',
        url: 'https://youtu.be/ySsdS-em2EU'
      });
    });
});
