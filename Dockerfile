# Use official Node.js LTS
FROM node:20-alpine

# Set work directory
WORKDIR /usr/src/app

# Install dependencies first (better layer caching)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy source
COPY src ./src
COPY .env.example ./.env
COPY db ./db

# Expose port
EXPOSE 3000

# Set environment (these can be overridden by docker-compose)
ENV NODE_ENV=production

# Start the app
CMD ["node", "src/app.js"]
