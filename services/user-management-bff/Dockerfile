# Stage 1: Build the application
# Use a specific Node.js LTS version on a lightweight Alpine base for smaller image size and better security.
FROM node:20-alpine AS builder

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy package.json and the lock file to leverage Docker layer caching.
# This step is only re-run when these files change.
COPY package*.json ./

# Install production dependencies using 'npm ci' for deterministic builds.
RUN npm ci --only=production

# Copy the rest of the application source code into the container.
COPY . .

# Build the application (e.g., transpile TypeScript to JavaScript).
# The output is typically in a 'dist' directory.
RUN npm run build

# Stage 2: Create the final, optimized production image
# Start from the same lightweight Node.js Alpine image.
FROM node:20-alpine

# Set the working directory for the production stage.
WORKDIR /usr/src/app

# Create a dedicated, non-root user and group for security purposes.
# Running containers as a non-root user is a critical security best practice.
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy only the necessary artifacts from the 'builder' stage.
# This includes production node_modules, the compiled application, and package.json.
# This keeps the final image small and secure, without build tools or source code.
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/package.json ./

# Set the correct ownership for the application files.
RUN chown -R appuser:appgroup /usr/src/app

# Switch to the non-root user.
USER appuser

# Expose the port the application will listen on.
# This is metadata for the container runtime and for developers.
EXPOSE 3000

# Define the command to run the application.
# This uses the 'start' script defined in package.json, e.g., "start": "node dist/main.js".
CMD [ "npm", "start" ]