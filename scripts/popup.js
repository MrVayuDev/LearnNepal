document.addEventListener('DOMContentLoaded', () => {
  function getPrefix() {
    const parts = window.location.pathname.replace(/\\/g, '/').split('/');
    const idx = parts.indexOf('pages');
    if (idx === -1) return '';
    return '../'.repeat(parts.length - idx - 1);
  }

  const JSON_URL = getPrefix() + 'data/latest-video.json';

  fetch(`${JSON_URL}?t=${new Date().getTime()}`, { cache: 'no-store' })
    .then(response => {
      if (!response.ok) throw new Error('Network response was not ok');
      return response.json();
    })
    .then(data => {
      if (!data || !data.id) return;

      const lastSeenVideo = localStorage.getItem('lastSeenVideo');
      const pubDate = new Date(data.published);
      const isDateValid = !isNaN(pubDate.getTime());
      const ageInMs = new Date().getTime() - pubDate.getTime();
      const ageInDays = ageInMs / (1000 * 60 * 60 * 24);

      if (data.id !== lastSeenVideo && isDateValid && ageInDays <= 3) {
        showPopup(data);
      }
    })
    .catch(() => { /* ignore when offline or file:// */ });
});

function showPopup(videoData) {
  const pubDate = new Date(videoData.published);
  const dateOptions = { year: 'numeric', month: 'short', day: 'numeric' };
  const formattedDate = isNaN(pubDate) ? videoData.published : pubDate.toLocaleDateString(undefined, dateOptions);

  const overlay = document.createElement('div');
  overlay.className = 'yt-popup-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');

  overlay.innerHTML = `
    <div class="yt-popup-card">
      <button class="yt-popup-close" aria-label="Close notification">&times;</button>
      <div class="yt-popup-thumbnail-container">
        <img src="${videoData.thumbnail}" alt="Thumbnail" class="yt-popup-thumbnail" loading="lazy">
        <span class="yt-popup-badge">New Video</span>
      </div>
      <div class="yt-popup-content">
        <h3 class="yt-popup-title">${videoData.title}</h3>
        <div class="yt-popup-date">Published on ${formattedDate}</div>
        <a href="${videoData.url}" target="_blank" rel="noopener noreferrer" class="yt-popup-cta">Watch Now</a>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  setTimeout(() => { overlay.classList.add('yt-popup-active'); }, 10);

  const closeBtn = overlay.querySelector('.yt-popup-close');
  const ctaBtn = overlay.querySelector('.yt-popup-cta');

  const dismissPopup = () => {
    try { localStorage.setItem('lastSeenVideo', videoData.id); } catch (e) {}
    overlay.classList.remove('yt-popup-active');
    setTimeout(() => { overlay.remove(); }, 300);
  };

  closeBtn.addEventListener('click', dismissPopup);
  ctaBtn.addEventListener('click', dismissPopup);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) dismissPopup();
  });
}
