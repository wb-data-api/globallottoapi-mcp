FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

COPY index.js README.md LICENSE glama.json server.json ./

ENV NODE_ENV=production

ENTRYPOINT ["node", "index.js"]
