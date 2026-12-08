import astroWorker from '@astrojs/cloudflare/entrypoints/server';

export default {
  fetch(request, env, context) {
    const url = new URL(request.url);
    if (url.hostname === 'www.shifenwaterfall.com' ||
        (url.hostname === 'shifenwaterfall.com' && url.protocol === 'http:')) {
      url.protocol = 'https:';
      url.hostname = 'shifenwaterfall.com';
      return Response.redirect(url.href, 308);
    }

    // Serve sitemap files and attraction photos before Astro's catch-all route.
    if (url.pathname === '/sitemap-index.xml' ||
        /^\/sitemap-\d+\.xml$/.test(url.pathname) ||
        url.pathname.startsWith('/images/nearby/')) {
      return env.ASSETS.fetch(request);
    }

    return astroWorker.fetch(request, env, context);
  },
};
