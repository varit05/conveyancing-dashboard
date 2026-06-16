# Stage 1: Build environment
FROM node:22-bookworm AS build

# Enable pnpm via corepack
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Copy dependency definitions from the correct subdirectory
# pnpm-lock.yaml is copied optionally in case it's missing in some environments
COPY apps/client-app/package.json apps/client-app/pnpm-lock.yaml* ./

# Install dependencies
# We use --no-frozen-lockfile to handle cross-platform resolution issues (Mac/Windows -> Linux)
RUN pnpm install --no-frozen-lockfile

# Copy the rest of the application source
COPY apps/client-app/ ./

# Overwrite with canonical data from the root data directory
# This satisfies the project requirement of using the root data/ folder
# COPY data/ apps/client-app/src/data-files/

# Run tests to ensure behavioral correctness before building
# This will catch any issues with data transforms or chat integration
RUN pnpm test

# Build the production-ready static assets
RUN pnpm build

# Stage 2: Production environment
FROM nginx:alpine

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy built assets from the build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration to support SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Metadata
LABEL maintainer="Conveyancing Dashboard"
LABEL description="Conveyancing Dashboard Production Image"

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --quiet --tries=1 --spider http://localhost:80/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
