# Inoreader MCP

This repository contains a small Node.js Model Context Protocol (MCP) style server that exposes an Inoreader "stream contents" tool.

Quick start

1. Install dependencies

```bash
cd "inoreader-mcp"
npm install
```

2. Provide your Inoreader token (create a `.env` file or export the var)

Create `.env` from the example:

```bash
cp .env.example .env
# edit .env and set INOREADER_TOKEN
```

3. Run the server

```bash
npm run dev
```

4. Example request (calls the MCP tool endpoint)

```bash
curl -X POST http://localhost:3000/mcp/tools/inoreader/stream -H "Content-Type: application/json" -d '{}'
```

The endpoint accepts an optional JSON body with fields `accessToken`, `n`, and `continuation`.

Fetching all pages
------------------

The MCP now supports fetching all pages by following Inoreader's `continuation` token. Use the `all` (or `fetchAll`) flag in the POST body to fetch until no continuation remains. To avoid accidental long runs, you can set `maxPages` to limit how many pages will be fetched.

Example — fetch all articles in pages of 5 items (POST):

```bash
curl -X POST http://localhost:3000/mcp \
	-H "Content-Type: application/json" \
	-d '{"all":true, "n":5, "maxPages":50}'
```

Example — convenience GET (small results only):

```bash
curl "http://localhost:3000/mcp?n=10"
```

Returned JSON for the `all` request will contain combined `items` across pages and the last response metadata (for example `continuation` will be absent or a `_warning` may be present when `maxPages` is reached).

Notes
-----
- Provide `INOREADER_TOKEN` via `.env` or environment variable; do NOT hard-code tokens in source.
- In production run the service behind TLS and store tokens in a secret manager.

