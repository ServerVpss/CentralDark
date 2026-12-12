# Build from the repository root (EasyPanel build path: /).
# Keep the same working directory and runtime entrypoint proven in the local deploy.
FROM node:22-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends gh git ca-certificates \
    && update-ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY . .
WORKDIR /app/CentralDark-Core/apps/modulos/mcp
RUN npm install --omit=dev
EXPOSE 9100
CMD ["node", "dist/index.js"]
