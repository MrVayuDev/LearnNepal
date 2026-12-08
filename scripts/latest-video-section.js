document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('latest-video-section');
  if (!container) return;

  function getPrefix() {
    const parts = window.location.pathname.replace(/\\/g, '/').split('/');
    const idx = parts.indexOf('pages');
    if (idx === -1) return '';
    return '../'.repeat(parts.length - idx - 1);
  }

  const JSON_URL = getPrefix() + 'data/latest-video.json';

  function renderCard(data) {
    if (!data || !data.id) {
      container.style.display = 'none';
      return;
    }

    const pubDate = new Date(data.published);
    const formattedDate = isNaN(pubDate)
      ? data.published
      : pubDate.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

    container.innerHTML = `
      <div class="latest-video-card">
        <a href="${data.url}" target="_blank" rel="noopener noreferrer" class="video-thumb-link" aria-label="Watch ${data.title}">
          <img src="${data.thumbnail}" alt="${data.title}" loading="lazy">
          <div class="video-play-overlay">
            <span class="video-play-btn">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>
            </span>
          </div>
          <span class="video-duration-pill">YouTube Lesson</span>
        </a>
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
              Watch Video Lesson
            </a>
            <a href="https://www.youtube.com/@OfficialLearnNepal" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
              Visit Channel &rarr;
            </a>
          </div>
        </div>
      </div>
    `;
  }

  fetch(`${JSON_URL}?t=${Date.now()}`, { cache: 'no-store' })
    .then(response => {
      if (!response.ok) throw new Error('Network response was not ok');
      return response.json();
    })
    .then(renderCard)
    .catch(() => {
      // Fallback to curated latest entry when opened locally via file://
      renderCard({
        id: 'jzj0yDB-yEk',
        title: 'Class 10 Economics – Unit 1 All Chapters Solution | New Course 2083 | SEE | Learn Nepal',
        thumbnail: 'https://img.youtube.com/vi/jzj0yDB-yEk/hqdefault.jpg',
        published: '2026-11-03T00:45:29+00:00',
        url: 'https://youtu.be/jzj0yDB-yEk'
      });
    });
});
