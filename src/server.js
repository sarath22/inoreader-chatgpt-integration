const express = require('express');
const bodyParser = require('body-parser');
const inoreader = require('./inoreader');
require('dotenv').config();

const app = express();
app.use(bodyParser.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// MCP-style tool endpoint for fetching the reading-list stream
app.post('/mcp', async (req, res) => {
  try {
    const options = req.body || {};
    const data = await inoreader.fetchReadingList(options);
    res.json({ ok: true, data });
  } catch (err) {
    console.error('inoreader error:', err?.message || err);
    res.status(500).json({ ok: false, error: err.message || String(err) });
  }
});

// Convenience GET endpoint so the tool can be visited in a browser
app.get('/mcp', async (req, res) => {
  try {
    const options = {};
    if (req.query.n) options.n = req.query.n;
    if (req.query.continuation) options.continuation = req.query.continuation;
    if (req.query.accessToken) options.accessToken = req.query.accessToken;
    const data = await inoreader.fetchReadingList(options);
    res.json({ ok: true, data });
  } catch (err) {
    console.error('inoreader error:', err?.message || err);
    res.status(500).json({ ok: false, error: err.message || String(err) });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Inoreader MCP listening on ${port}`));
