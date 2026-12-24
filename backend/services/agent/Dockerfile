FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production

# Installed before the code is copied, so Docker reuses this layer until the dependencies change
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

# Don't run as root
USER node

# Healthy as soon as the server replies, whatever the status code
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s \
  CMD node -e "fetch('http://localhost:' + process.env.PORT).then(() => process.exit(0), () => process.exit(1))"

CMD ["node", "index.js"]
