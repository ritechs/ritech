# Build from the repository root.
FROM node:26-slim AS base
WORKDIR /app

RUN npm install --global corepack@0.36.0 && corepack enable pnpm

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/db/package.json packages/db/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN corepack install

FROM base AS build
RUN pnpm --filter @ritechs/api... install --frozen-lockfile
COPY packages packages
COPY apps/api apps/api
RUN pnpm --filter @ritechs/api... run build

FROM base AS production
ENV NODE_ENV=production PORT=4000
RUN pnpm --filter @ritechs/api... install --prod --frozen-lockfile

COPY --from=build /app/packages/shared/dist packages/shared/dist
COPY --from=build /app/packages/db/dist packages/db/dist
COPY --from=build /app/packages/db/migrations packages/db/migrations
COPY --from=build /app/apps/api/dist apps/api/dist

WORKDIR /app/apps/api
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s --start-period=30s CMD node -e "fetch('http://127.0.0.1:' + process.env.PORT + '/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# Start only after migrations succeed. exec lets the API receive container stop signals.
CMD ["sh", "-c", "node ../../packages/db/dist/migrate.js && exec node dist/main.js"]
