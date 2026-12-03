import DOMPurify from 'dompurify';

// Only allow http(s) links from user-submitted data (blocks javascript:, data:, etc.).
export function safeUrl(url) {
  if (typeof url !== 'string') return '#';
  try {
    const u = new URL(url, window.location.origin);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : '#';
  } catch {
    return '#';
  }
}

// Second layer of defence for article HTML (the server also sanitizes on save).
const ALLOWED_IFRAME_HOSTS = ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'];

DOMPurify.addHook('uponSanitizeElement', (node, data) => {
  if (data.tagName === 'iframe') {
    try {
      const host = new URL(node.getAttribute('src') || '', window.location.origin).hostname;
      if (!ALLOWED_IFRAME_HOSTS.includes(host)) node.parentNode && node.parentNode.removeChild(node);
    } catch {
      node.parentNode && node.parentNode.removeChild(node);
    }
  }
});

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
    node.setAttribute('rel', 'noopener noreferrer');
  }
});

export function sanitizeHtml(html) {
  return DOMPurify.sanitize(String(html || ''), {
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'target'],
  });
}
