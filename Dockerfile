# syntax=docker/dockerfile:1

# ---- build stage: compile the Astro site to static files in /app/dist ----
# Pin to the builder's native arch ($BUILDPLATFORM): the output (dist/) is just static
# files, so we build once natively (fast) and reuse it for every target platform below.
FROM --platform=$BUILDPLATFORM node:22-alpine AS build
WORKDIR /app

# git -> the sitemap derives each URL's <lastmod> from that file's last commit date.
# (The résumé PDF is compiled locally with `npm run resume` and committed — the build
#  just serves the committed public/Kartik_Resume.pdf.)
RUN apk add --no-cache git

COPY package.json package-lock.json ./
RUN npm ci

# the rest (including .git, for accurate sitemap dates) + build
COPY . .
# analytics stay off unless both are given (see .env.example)
ARG PUBLIC_UMAMI_SRC=
ARG PUBLIC_UMAMI_WEBSITE_ID=
ARG PUBLIC_RELEASE=
RUN npm run build && npm run check:seo \
    && mv dist/.agent-content/index.json /app/agent-index.json \
    && rmdir dist/.agent-content \
    && mv dist/.csp.conf /app/csp.conf

# ---- runtime stage: nginx serves static files and proxies the public agent endpoints ----
FROM nginx:alpine AS runtime
RUN apk add --no-cache nodejs
WORKDIR /app
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/csp.conf /etc/nginx/conf.d/csp.conf
COPY docker/agent-server.mjs docker/agent-protocols.mjs ./docker/
COPY src/lib/agent-search.mjs ./src/lib/
COPY --from=build /app/agent-index.json ./agent-index.json
COPY --from=build /app/dist /usr/share/nginx/html
ENV PORTFOLIO_AGENT_INDEX=/app/agent-index.json
EXPOSE 80
CMD ["node", "docker/agent-server.mjs", "--with-nginx"]
