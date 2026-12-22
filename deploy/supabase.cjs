'use strict';

async function requestPlans(parameters, options = {}) {
  const url = new URL('/rest/v1/china2028_plans', process.env.URL);
  url.search = new URLSearchParams(parameters);
  return fetch(url, {
    ...options,
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
    headers: {
      apikey: process.env.sk_secret,
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    }
  });
}

async function planData(method, id, version, data) {
  const read = method === 'GET';
  const insert = !read && version === 0;
  const query = {select: read ? 'version,data' : 'version'};
  if (!insert) query.id = 'eq.' + id;
  if (!read && !insert) query.version = 'eq.' + version;
  const response = await requestPlans(query, {
    method: read ? 'GET' : insert ? 'POST' : 'PATCH',
    body: read ? undefined : JSON.stringify({...(insert ? {id} : {}), version: version + 1, data})
  });
  if (insert && response.status === 409) return null;
  if (!response.ok) throw Error('Supabase indisponível');
  const rows = await response.json();
  return rows[0];
}

module.exports = {requestPlans, planData};
