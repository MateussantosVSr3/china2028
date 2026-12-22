'use strict';
const {createHash} = require('node:crypto');
const {Pool} = require('pg');
const {planData} = require('../deploy/supabase.cjs');

let pool, schema;
module.exports = async function plan(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!['GET', 'PUT'].includes(req.method)) {
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).end();
  }
  const key = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization || '');
  if (!key) return res.status(401).end();
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString && !(process.env.URL && process.env.sk_secret)) return res.status(503).json({error: 'O banco ainda não foi conectado na Vercel.'});
  const id = createHash('sha256').update(key[1]).digest('hex');
  try {
    let data, version;
    if (req.method === 'PUT') {
      ({data, version} = req.body || {});
      if (!data || data.version !== 2 || !Array.isArray(data.sessions) || !Array.isArray(data.universities)
          || !Number.isSafeInteger(version) || version < 0) return res.status(400).end();
      if (Buffer.byteLength(JSON.stringify(data)) > 2_000_000) return res.status(413).end();
    }
    if (!connectionString) {
      const row = await planData(req.method, id, version, data);
      return row ? res.json(row) : res.status(req.method === 'GET' ? 404 : 409).end();
    }
    pool ||= new Pool({connectionString, max: 2, connectionTimeoutMillis: 5000});
    schema ||= pool.query('CREATE TABLE IF NOT EXISTS china2028_plans (id text PRIMARY KEY, version integer NOT NULL, data jsonb NOT NULL)')
      .catch(error => { schema = null; throw error; });
    await schema;
    if (req.method === 'GET') {
      const result = await pool.query('SELECT version, data FROM china2028_plans WHERE id=$1', [id]);
      return result.rowCount ? res.json(result.rows[0]) : res.status(404).end();
    }
    const result = version === 0
      ? await pool.query('INSERT INTO china2028_plans VALUES ($1,1,$2) ON CONFLICT DO NOTHING RETURNING version', [id, data])
      : await pool.query('UPDATE china2028_plans SET data=$2, version=version+1 WHERE id=$1 AND version=$3 RETURNING version', [id, data, version]);
    return result.rowCount ? res.json(result.rows[0]) : res.status(409).end();
  } catch {
    return res.status(503).json({error: 'Banco indisponível. Seu planejamento continua salvo neste navegador.'});
  }
};
