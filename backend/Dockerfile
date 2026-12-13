# ---- build stage: compile TypeScript ----
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json .npmrc ./
RUN npm ci
COPY tsconfig*.json ./
COPY src ./src
RUN npm run build

# ---- runtime stage: production dependencies + compiled output only ----
FROM node:22-slim
ENV NODE_ENV=production \
    PORT=4000 \
    DATABASE_PATH=/data/tickets.db
WORKDIR /app
COPY package*.json .npmrc ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
VOLUME /data
EXPOSE 4000
USER node
CMD ["node", "dist/server.js"]
