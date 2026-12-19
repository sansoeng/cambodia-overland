FROM node:22-bookworm-slim
WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg \
  && rm -rf /var/lib/apt/lists/*

COPY package.json ./
RUN npm install --omit=dev

COPY src ./src
COPY scripts ./scripts
COPY seed ./seed

ENV NODE_ENV=production
ENV PORT=8788
ENV DATA_DIR=/data
EXPOSE 8788

CMD ["node", "--experimental-strip-types", "src/index.ts"]
