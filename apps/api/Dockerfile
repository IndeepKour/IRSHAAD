
# Stage 1: Build the API
FROM node:22-bookworm-slim AS builder

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@11.12.0 --activate

# Copy monorepo configuration
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY tsconfig.base.json ./

# Copy workspace package manifests
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json

# Install API dependencies, including development dependencies
RUN pnpm install --filter @irshaad/api --frozen-lockfile

# Copy API source code
COPY apps/api/src ./apps/api/src
COPY apps/api/tsconfig.json ./apps/api/tsconfig.json

# Compile TypeScript
RUN pnpm --filter @irshaad/api build
RUN test -f apps/api/dist/server.js

# Stage 2: Production image
FROM node:22-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production

RUN corepack enable && corepack prepare pnpm@11.12.0 --activate

# Copy workspace configuration and package manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json

# Install production dependencies only
RUN pnpm install --prod --filter @irshaad/api --frozen-lockfile

# Copy compiled application
COPY --from=builder /app/apps/api/dist ./apps/api/dist


WORKDIR /app/apps/api

EXPOSE 5000

CMD ["node", "dist/server.js"]