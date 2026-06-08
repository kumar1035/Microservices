# Use official Node.js 18 image as base (same as the other services)
FROM node:18

# Set working directory inside container
WORKDIR /app

# Copy package.json and package-lock.json for dependency installation
COPY package*.json ./

# Install dependencies (incl. vite + serve)
RUN npm install

# Copy the rest of the application code
COPY . .

# Build the production bundle
RUN npm run build

# Expose the port the static server runs on
EXPOSE 3000

# Serve the built dist/ folder
CMD ["npx", "serve", "-s", "dist", "-l", "3000"]
