FROM node:lts-slim

# Set working directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm ci

# Copy app source
COPY . .

# Create uploads folder and set non-root user
RUN mkdir -p uploads && \
    adduser --disabled-password --gecos '' appuser && \
    chown -R appuser:appuser /usr/src/app

USER appuser

# Healthcheck using localhost
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:5000/ || exit 1

EXPOSE 5000

CMD [ "npm", "start" ]
