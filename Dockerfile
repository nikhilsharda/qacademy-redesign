# Stage 1: Install dependencies
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Stage 2: Build the application
FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG SITE_URL=https://qacademy.ca
ARG PRERENDER_API=""
ARG API_PROXY_URL=""
ENV SITE_URL=${SITE_URL}
ENV PRERENDER_API=${PRERENDER_API}
ENV API_PROXY_URL=${API_PROXY_URL}
RUN node scripts/nginx-conf.mjs && npm run build
# Prerender every sitemap page to static HTML (as the Vercel build does), so crawlers and link
# previews get real content. Uses Alpine's Chromium; if anything fails the build carries on and the
# site runs as a single-page app.
RUN apk add --no-cache chromium
ENV CHROMIUM_PATH=/usr/bin/chromium-browser
RUN node scripts/prerender.mjs || echo "prerender incomplete, continuing as a single-page app"

# Stage 3: Serve static build with Nginx
FROM nginx:1.27-alpine AS runner
COPY --from=builder /app/dist /usr/share/nginx/html
# Old-URL redirects (an http-level map) and the site's routes: /api/* goes to the live LMS data
# functions, prerendered pages are served when present, everything else falls back to the app.
# Both files are generated from vercel.json by scripts/nginx-conf.mjs.
COPY --from=builder /app/deploy/nginx/qacademy-redirects.conf /etc/nginx/conf.d/00-qacademy-redirects.conf
COPY --from=builder /app/deploy/nginx/qacademy-server.conf /etc/nginx/qacademy-routes.conf
RUN printf 'server {\n\
  listen 80;\n\
  server_name _;\n\
  root /usr/share/nginx/html;\n\
  index index.html;\n\
  include /etc/nginx/qacademy-routes.conf;\n\
}\n' > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
