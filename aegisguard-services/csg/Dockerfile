# --- AegisGuard™ Pro - Cryptographic Services Gateway Dockerfile ---
# Copyright James Burvel O’Callaghan III
# President Citibank Demo Business Inc.

#
# @license
# SPDX-License-Identifier: Apache-2.0
#

# --- Stage 1: Build Stage ---
# Use a specific, lightweight Node.js Alpine image as the base for our build environment.
# Alpine is chosen for its minimal footprint. A specific version ensures reproducibility.
FROM node:20.12.2-alpine3.19 AS builder

# Set the working directory within the container. All subsequent commands run from here.
WORKDIR /usr/src/app

# Copy package.json and package-lock.json to leverage Docker's layer caching.
# This layer is only rebuilt if these files change.
COPY package*.json ./

# Install all dependencies, including devDependencies needed for the TypeScript build.
# 'npm ci' provides faster, more reliable, and reproducible builds.
RUN npm ci

# Copy the rest of the application's source code into the container.
COPY . .

# Execute the build script defined in package.json (e.g., 'tsc').
# This transpiles TypeScript to JavaScript, typically into a 'dist' directory.
RUN npm run build


# --- Stage 2: Production Stage ---
# Start from the same minimal Node.js Alpine base image for the final production image.
FROM node:20.12.2-alpine3.19

# Set the environment to 'production'. This is a standard practice that can
# optimize Node.js and library performance and disable debugging features.
ENV NODE_ENV=production

# Set the working directory for the production container.
WORKDIR /usr/src/app

# Copy package files to install only production dependencies.
COPY package*.json ./

# Install only production dependencies. The --omit=dev flag is crucial
# to keep the final image small and secure by excluding build tools like TypeScript.
RUN npm ci --omit=dev

# Copy the compiled JavaScript application from the 'builder' stage.
# This is the core of the multi-stage build, ensuring no source code or
# dev dependencies are in the final image.
COPY --from=builder /usr/src/app/dist ./dist

# Create a dedicated, non-root user and group for security.
# Running applications as a non-privileged user is a critical security best practice.
# The user is named 'aegisguard' to align with the project.
RUN addgroup -S aegisguard && adduser -S aegisguard -G aegisguard

# Switch to the newly created non-root user.
USER aegisguard

# Expose the port that the Cryptographic Services Gateway will listen on.
# This must match the port configured within the application code.
EXPOSE 8080

# Define the command to start the microservice.
# This runs the main entry point of the compiled application using Node.js.
CMD [ "node", "dist/index.js" ]

# For optimal build performance and a smaller context, create a .dockerignore file
# in the same directory as this Dockerfile with the following content:
#
# .dockerignore
# ------------
# node_modules
# npm-debug.log
# Dockerfile
# .dockerignore
# .git
# .gitignore
# dist
# build
# *.md
# tsconfig.json