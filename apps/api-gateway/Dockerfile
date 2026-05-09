FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat
RUN corepack enable && corepack prepare pnpm@8.15.5 --activate

FROM base AS pruner
WORKDIR /repo
COPY . .
RUN pnpm dlx turbo@^2.9.12 prune api-gateway --docker

FROM base AS installer
WORKDIR /repo
COPY --from=pruner /repo/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=pruner /repo/out/full/ .
RUN pnpm turbo run build --filter=api-gateway

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=installer /repo .
WORKDIR /app/apps/api-gateway
EXPOSE 3000
CMD ["node", "dist/main"]
