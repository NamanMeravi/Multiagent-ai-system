# 1. Build the React app
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2. Serve the built files with nginx, which also forwards /api to the gateway
FROM nginx:stable-alpine
# Fills in ${NGINX_LOCAL_RESOLVERS} in the template below
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
# Where the gateway is, as host:port
ENV GATEWAY_HOST=gateway:8000
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=5s CMD wget -qO /dev/null http://127.0.0.1/ || exit 1
