# Alternative Backend Dockerfile using JavaScript version
FROM node:20-alpine

# Install Python and curl for python-shell dependency and health checks
RUN apk add --no-cache python3 py3-pip curl

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm install --production

# Copy source code
COPY . .

EXPOSE 5000

# Use the JavaScript version directly
CMD ["npm", "run", "js-server"]
