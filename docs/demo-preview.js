/* Static portfolio demo: keep backend catalog/order APIs offline.
   WhatsApp links remain real, customer-initiated inquiry links. */
(() => {
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, ...args) => {
    const url = typeof input === 'string' || input instanceof URL ? String(input) : input.url;
    if (/\/api\/(?:catalog|orders)(?:[?#/]|$)/.test(url)) {
      return Promise.resolve(new Response(JSON.stringify({
        error: 'Portfolio demo — offline sample catalog'
      }), {status: 503, headers: {'Content-Type': 'application/json'}}));
    }
    return originalFetch(input, ...args);
  };
})();
