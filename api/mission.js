'use strict';
const {createHandler} = require('../deploy/server.cjs');

module.exports = function mission(req, res) {
  const password = process.env.MISSION_PASSWORD;
  if (!password || password.length < 16) {
    res.setHeader('Cache-Control', 'no-store');
    res.writeHead(503);
    return res.end('Configure MISSION_PASSWORD na Vercel.');
  }
  const route = new URL(req.url, 'http://localhost').searchParams.get('asset');
  req.url = '/' + (route || 'index.html');
  return createHandler(password)(req, res);
};
