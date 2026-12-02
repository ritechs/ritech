FROM node:26-slim AS production
WORKDIR /home/node

RUN npm install --global corepack@0.36.0 && corepack enable pnpm

USER node

COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY --chown=node:node apps/api/package.json apps/api/
COPY --chown=node:node apps/web/package.json apps/web/
COPY --chown=node:node packages/db/package.json packages/db/
COPY --chown=node:node packages/shared/package.json packages/shared/
RUN corepack install && pnpm --filter web... install --frozen-lockfile

COPY --chown=node:node apps/web apps/web
COPY --chown=node:node packages/shared packages/shared

ARG API_INTERNAL_URL=https://api.ritechs.org
# These are read at BUILD time: next/image URLs are inlined into the bundle and the
# CSP is baked into routes-manifest.json, so a value supplied only as a runtime
# environment variable arrives too late. The defaults keep a build correct even
# where the platform does not forward build args; pass --build-arg to override
# (e.g. once the bucket moves to https://media.ritechs.org).
ARG NEXT_PUBLIC_MEDIA_URL=https://pub-60d7e935135d4db58c897fb76babb4a8.r2.dev
ARG NEXT_PUBLIC_LEGACY_ASSET_BASE=https://pub-60d7e935135d4db58c897fb76babb4a8.r2.dev
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    API_INTERNAL_URL=${API_INTERNAL_URL} \
    NEXT_PUBLIC_MEDIA_URL=${NEXT_PUBLIC_MEDIA_URL} \
    NEXT_PUBLIC_LEGACY_ASSET_BASE=${NEXT_PUBLIC_LEGACY_ASSET_BASE} \
    NEXT_PUBLIC_TURNSTILE_SITE_KEY=${NEXT_PUBLIC_TURNSTILE_SITE_KEY}

RUN pnpm --filter web... run build

WORKDIR /home/node/apps/web
EXPOSE 3010
CMD ["pnpm", "start"]
