# syntax=docker/dockerfile:1

FROM node:26-alpine AS build
# Node 25+ no longer ships corepack, so pnpm comes from its own image.
COPY --from=ghcr.io/pnpm/pnpm:12-alpine /opt/pnpm /opt/pnpm
RUN for bin in pnpm pn pnpx pnx; do ln -s "/opt/pnpm/$bin" "/usr/local/bin/$bin"; done
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch --config.node-linker=hoisted
COPY . .
RUN pnpm install --offline --filter mc-id-website... --frozen-lockfile --ignore-scripts --config.node-linker=hoisted
WORKDIR /app/website
RUN ../node_modules/.bin/svelte-kit sync
RUN ../node_modules/.bin/vite build
# The server bundle imports only the packages listed in `dependencies`.
RUN pnpm --filter mc-id-website deploy --prod --ignore-scripts /prod

FROM node:26-alpine AS production
ENV NODE_ENV=production
WORKDIR /app/website
COPY --from=build --chown=node:node /app/website/build ./build
COPY --from=build --chown=node:node /app/website/package.json ./package.json
COPY --from=build --chown=node:node /prod/node_modules ./node_modules
# The app runs these migrations itself on startup.
COPY --from=build --chown=node:node /app/website/drizzle ./drizzle

EXPOSE 3000
USER node
CMD ["node", "./build"]
