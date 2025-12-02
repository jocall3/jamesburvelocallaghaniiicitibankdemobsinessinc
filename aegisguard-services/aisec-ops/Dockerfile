FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install dependencies (only required for production build)
COPY package.json package-lock.json ./
RUN npm install --production

# Copy built application files
COPY dist ./dist
COPY src/config ./src/config

# Copy necessary static assets or files needed at runtime
# (e.g., AI model files, certificates, etc., if any)

# Expose the port the application runs on
# Assuming the microservice listens on port 3004 as per standard practice in this architecture
EXPOSE 3004

# Define the command to run the application
CMD [ "node", "dist/main.js" ]