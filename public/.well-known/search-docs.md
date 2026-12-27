# Portfolio Search API

Search Kartik Jain’s public projects, articles, research, résumé pages, and freelance services. The endpoint accepts requests without credentials.

```sh
curl 'https://jkartik.in/.well-known/search?q=storage%20engine'
```

- Send `GET /.well-known/search` with one URL-encoded `q` query parameter up to 200 characters long. Omit `q` or leave it blank for a list of useful starting pages.
- The default response uses `text/markdown; charset=utf-8`. Set `Accept: application/json` to receive an object with a `results` array. Each result contains `title`, `url`, and `description`. Both versions list canonical URLs and return HTTP 200 for a query without matches.
- An oversized or repeated `q` returns HTTP 400 with a Markdown message or a JSON object with an `error` string, according to `Accept`.
- Retrieve the result URL with `Accept: text/markdown` for the full page in Markdown.

The [OpenAPI description](https://jkartik.in/openapi.json) defines the request and response formats. Check [API health](https://jkartik.in/api/health) to verify the search service is available.
