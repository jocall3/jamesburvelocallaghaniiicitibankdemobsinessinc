FROM node:20-alpine

# Set the working directory in the container
WORKDIR /app

# Copy package.json and package-lock.json (or yarn.lock)
# to leverage Docker cache for dependencies
COPY package*.json ./

# Install application dependencies
# Use npm ci for clean installs in CI/CD environments
RUN npm ci --only=production

# Copy the rest of the application code
COPY . .

# Build the TypeScript application
# Assuming your TypeScript source files are in `src` and output to `dist`
# This step is crucial for compiling the `aegisguard-services/pec` module
RUN npm run build

# Expose the port the microservice listens on
# Adjust if your PEC service listens on a different port
EXPOSE 3004

# Define the command to run the application
# Assuming your compiled entry point is `dist/index.js`
CMD ["node", "dist/index.js"]