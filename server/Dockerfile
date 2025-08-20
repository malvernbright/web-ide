# Backend Dockerfile
FROM node:20-alpine

# Install Python and curl for python-shell dependency and health checks
RUN apk add --no-cache python3 py3-pip curl

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (including dev dependencies for TypeScript build)
RUN npm install

# Copy source code
COPY . .

# Build TypeScript code
RUN npm run build

# Remove dev dependencies to reduce image size
RUN npm prune --production

EXPOSE 5000
CMD ["npm", "start"]
