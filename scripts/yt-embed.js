/**
 * LearnNepal — Lightweight YouTube Facade & Player Activation
 * Keeps page LCP fast for Google SEO while allowing instant in-page video & playlist playback.
 */
(function () {
  'use strict';

  function activateFacade(frame) {
    if (!frame || frame.getAttribute('data-yt-loaded') === 'true') return;
    var embedUrl = frame.getAttribute('data-yt-embed');
    var title = frame.getAttribute('data-yt-title') || 'YouTube video player';
    if (!embedUrl) return;

    var sep = embedUrl.indexOf('?') !== -1 ? '&' : '?';
    var src = embedUrl + sep + 'autoplay=1';

    var iframe = document.createElement('iframe');
    iframe.width = '560';
    iframe.height = '315';
    iframe.src = src;
    iframe.title = title;
    iframe.setAttribute('frameborder', '0');
    iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    iframe.setAttribute('allowfullscreen', '');

    frame.innerHTML = '';
    frame.appendChild(iframe);
    frame.setAttribute('data-yt-loaded', 'true');
  }

  document.addEventListener('click', function (e) {
    var frame = e.target.closest('[data-yt-facade]');
    if (frame) {
      e.preventDefault();
      activateFacade(frame);
    }
  });

  function hideBrokenThumb(img) {
    if (!img || img.tagName !== 'IMG') return;
    if (img.closest('.yt-player-frame, .video-thumb-link')) {
      img.style.opacity = '0';
    }
  }

  document.addEventListener('error', function (e) {
    hideBrokenThumb(e.target);
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.yt-player-frame img, .video-thumb-link img').forEach(function (img) {
      if (img.complete && img.naturalWidth === 0) hideBrokenThumb(img);
    });
  });

  window.LNActivateYouTubeFacade = activateFacade;
})();
