FROM node:20-alpine

LABEL maintainer="DevOps Team"
LABEL description="Self-Healing Cloud Platform - ECS Fargate"

WORKDIR /usr/src/app

# Copy package files and install dependencies
COPY app/package.json ./
RUN npm install --omit=dev && npm cache clean --force

# Copy application code
COPY app/ ./

# Environment
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "server.js"]
