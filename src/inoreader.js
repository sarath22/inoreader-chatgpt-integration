const axios = require('axios');

const BASE = 'https://www.inoreader.com/reader/api/0/stream/contents/user/-/state/com.google/reading-list';

/**
 * Fetch the Inoreader reading-list stream contents.
 * options: { accessToken, n, continuation, all|fetchAll, maxPages }
 * If `all` or `fetchAll` is true, this will page through results until
 * no continuation token is returned (or until `maxPages` is reached).
 */
async function fetchReadingList(options = {}) {
  const { accessToken, n, continuation, all, fetchAll, maxPages } = options;
  const token = accessToken || process.env.INOREADER_TOKEN;
  if (!token) throw new Error('INOREADER_TOKEN not set (provide accessToken or set env var)');

  const headers = { Authorization: `Bearer ${token}` };
  const timeout = 15000;

  // If caller requested to fetch all pages, iterate until no continuation
  if (all || fetchAll) {
    const params = { output: 'json' };
    if (n) params.n = n;
    if (continuation) params.continuation = continuation;

    const accumulated = [];
    let page = 0;
    const max = typeof maxPages === 'number' ? maxPages : 100;
    let lastRespData = null;

    while (true) {
      page += 1;
      const resp = await axios.get(BASE, { params, headers, timeout });
      const data = resp && resp.data ? resp.data : {};
      lastRespData = data;
      if (Array.isArray(data.items)) accumulated.push(...data.items);

      const cont = data && data.continuation;
      if (!cont) break;
      if (page >= max) {
        // stop to avoid accidental infinite loops
        lastRespData._warning = `maxPages reached (${max})`;
        break;
      }
      params.continuation = cont;
    }

    // Return a combined result (use last response metadata, but attach all items)
    const result = Object.assign({}, lastRespData || {}, { items: accumulated });
    return result;
  }

  const params = { output: 'json' };
  if (n) params.n = n;
  if (continuation) params.continuation = continuation;

  const resp = await axios.get(BASE, { params, headers, timeout });
  return resp.data;
}

module.exports = { fetchReadingList };
