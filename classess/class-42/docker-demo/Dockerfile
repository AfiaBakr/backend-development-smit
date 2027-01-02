# Use an official Node.js base image
FROM node:20-alpine

# Set the working directory inside the image
WORKDIR /app

# Copy package files first for better build caching
COPY package*.json ./

# Install dependencies from package-lock.json
RUN npm ci

# Copy the remaining application files
COPY . .

# Document the port used by the application
EXPOSE 3000

# Start the application
CMD ["node", "server.js"]
