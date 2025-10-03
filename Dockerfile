FROM node:22

WORKDIR /web

# Copy package files first for better caching
COPY package*.json ./

# Remove package-lock.json and node_modules to fix npm bug
RUN rm -f package-lock.json && rm -rf node_modules

# Install dependencies (this needs build tools)
RUN npm install

# Copy source code
COPY . .

# This is then reachable at web:3001
EXPOSE 3001

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
