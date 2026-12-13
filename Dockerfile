FROM node:24-alpine3.22

WORKDIR /app

COPY package*.json ./
RUN apk upgrade --no-cache && npm ci

COPY src ./src

ENV NODE_ENV=production
EXPOSE 5000

CMD ["sh", "-c", "node src/server.js"]
