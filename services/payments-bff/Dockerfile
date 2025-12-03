FROM node:20-alpine

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json (or yarn.lock) first to leverage Docker cache
# Assuming a standard Node.js project structure where dependencies are managed via npm
COPY package*.json ./

# Install dependencies
# Use --production flag if only runtime dependencies are needed, but for a BFF, build tools might be needed during build time if using TypeScript/Babel
RUN npm install --production

# Copy the rest of the application source code
COPY . .

# Build the application if necessary (e.g., if using TypeScript)
# If the service is already compiled (e.g., into a 'dist' folder), this step might be skipped or replaced by copying the compiled output.
# Assuming a standard setup where 'npm run build' compiles source files.
# If the service is pure JavaScript, this step can be removed.
# RUN npm run build

# Expose the port the application runs on (e.g., 3000 for a typical Node.js server)
EXPOSE 3000

# Define the command to run the application
# Assuming the entry point is defined in package.json under 'start' script
CMD [ "npm", "start" ]