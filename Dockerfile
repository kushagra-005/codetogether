FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY . .
RUN npm ci && npm run build && npm prune --omit=dev
FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build --chown=node:node /app /app
RUN mkdir -p data && chown node:node data
USER node
ENV HOST=0.0.0.0 PORT=4173
EXPOSE 4173
CMD ["node","apps/server/src/main.ts"]
