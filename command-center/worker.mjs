import { publicRequest } from './lib/http.mjs';

export default {
  async fetch(request, env) {
    return publicRequest(request, async key => {
      const url = new URL(request.url);
      url.pathname = '/' + key;
      url.search = '';
      const asset = await env.ASSETS.fetch(new Request(url));
      return asset.status === 200 ? asset.body : null;
    });
  }
};
