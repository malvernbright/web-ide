# Docker Setup for Online IDE

This guide explains how to run the Online IDE using Docker.

## Prerequisites

- Docker
- Docker Compose

## Quick Start

1. **Build and run the application:**
   ```bash
   docker-compose up --build
   ```

2. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Development

For development with hot reload:

```bash
# Start only the backend in Docker
docker-compose up server

# Run frontend locally
cd client
npm start
```

## Production Deployment

The setup is production-ready with:
- Multi-stage builds for optimized images
- Nginx serving the React app
- Health checks for reliability
- Proper networking between services
- Automatic restarts

## Troubleshooting

### Server Issues
- Check if Python is properly installed in the container
- Verify TypeScript compilation: `docker-compose exec server ls -la dist/`
- Check server logs: `docker-compose logs server`

### Client Issues
- Verify build artifacts: `docker-compose exec client ls -la /usr/share/nginx/html/`
- Check nginx configuration: `docker-compose exec client cat /etc/nginx/conf.d/default.conf`
- Check client logs: `docker-compose logs client`

### Network Issues
- Ensure services can communicate: `docker-compose exec client ping server`
- Check API proxy: `curl http://localhost:3000/api/health`

## Services

### Server (Backend)
- **Port:** 5000
- **Language:** Node.js with TypeScript
- **Features:** JavaScript, Python, and XML code execution
- **Health Check:** `/api/health`

### Client (Frontend)  
- **Port:** 3000 (mapped from nginx port 80)
- **Framework:** React with TypeScript
- **Build:** Optimized production build served by Nginx
- **API Proxy:** Requests to `/api/*` are proxied to the server

## Environment Variables

You can customize the deployment by setting these environment variables:

```bash
# In docker-compose.yml or .env file
NODE_ENV=production
PORT=5000
```

## Cleanup

```bash
# Stop services
docker-compose down

# Remove images and volumes
docker-compose down --rmi all --volumes
```
