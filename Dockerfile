# ===============================
# Stage 1: Build the application
# ===============================

ARG NODE_VERSION=24-alpine
ARG NGINX_VERSION=alpine3.24

# Use a lightweight Node.js image for building the application
FROM node:${NODE_VERSION} AS builder

WORKDIR /app

COPY package*.json ./

# Install project dependencies using npm ci (clean, reproducible install)
RUN --mount=type=cache,target=/root/.npm npm ci

# Copy the rest of the application source code (see .dockerignore)
COPY . .

# Build the static site, including the content/posts Markdown
RUN npm run build

# ===============================
# Stage 2: Serve the application with Nginx
# ===============================

# Use a lightweight Nginx image to serve the built application
FROM nginxinc/nginx-unprivileged:${NGINX_VERSION} AS runner

USER root
# Pull patched Alpine packages at build time; the scanner gates publication.
RUN apk upgrade --no-cache
# Use a built-in non-root user for better security
USER nginx

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Copy the built application from the builder stage to Nginx's default HTML directory
COPY --chown=nginx:nginx --from=builder /app/dist /usr/share/nginx/html

# Expose port
EXPOSE 5173

# Start Nginx when the container launches
ENTRYPOINT ["nginx", "-c", "/etc/nginx/nginx.conf"]

CMD ["-g", "daemon off;"]
