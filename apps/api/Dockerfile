# RiTECHS API (NestJS). Build from the repository root:
#   docker build -f apps/api/Dockerfile -t ritechs-api .
FROM node:22-bookworm-slim AS build
WORKDIR /repo
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/db/package.json packages/db/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace @ritechs/api --workspace @ritechs/db --workspace @ritechs/shared --include-workspace-root
COPY packages packages
COPY apps/api apps/api
# Site content used by the optional seed step (plain TypeScript data files).
COPY apps/web/lib/content apps/web/lib/content
COPY apps/web/lib/data apps/web/lib/data
RUN npm run build -w @ritechs/shared && npm run build -w @ritechs/db && npm run build -w @ritechs/api \
 && npm prune --omit=dev --workspace @ritechs/api --workspace @ritechs/db --workspace @ritechs/shared

FROM node:22-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
# Run as an unprivileged user; the image holds no secrets (they come from the environment).
# Uploads go to Cloudflare R2, so the container needs no writable storage of its own.
RUN groupadd --system ritechs && useradd --system --gid ritechs --home /app ritechs
COPY --from=build --chown=ritechs:ritechs /repo/node_modules node_modules
# Root package.json: lets `npm run db:migrate` resolve the workspace scripts.
COPY --from=build --chown=ritechs:ritechs /repo/package.json package.json
COPY --from=build --chown=ritechs:ritechs /repo/packages/shared/package.json packages/shared/
COPY --from=build --chown=ritechs:ritechs /repo/packages/shared/dist packages/shared/dist
COPY --from=build --chown=ritechs:ritechs /repo/packages/db/package.json packages/db/
COPY --from=build --chown=ritechs:ritechs /repo/packages/db/dist packages/db/dist
COPY --from=build --chown=ritechs:ritechs /repo/packages/db/migrations packages/db/migrations
COPY --from=build --chown=ritechs:ritechs /repo/apps/web/lib apps/web/lib
COPY --from=build --chown=ritechs:ritechs /repo/apps/api/package.json apps/api/
COPY --from=build --chown=ritechs:ritechs /repo/apps/api/dist apps/api/dist
USER ritechs
WORKDIR /app/apps/api
ENV PORT=4000
# npm writes its cache and logs under $HOME, which is read-only in compose; /tmp is a tmpfs.
ENV NPM_CONFIG_CACHE=/tmp/.npm NPM_CONFIG_UPDATE_NOTIFIER=false NPM_CONFIG_FUND=false
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s --start-period=30s CMD node -e "fetch('http://127.0.0.1:4000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
# Apply pending migrations (`npm run db:migrate`, same command as local development),
# then start the API with exec so it receives the stop signal directly. A failed
# migration stops the container rather than leaving it serving against a schema it
# does not match.
CMD ["sh", "-c", "npm --prefix /app run db:migrate && exec node dist/main.js"]
