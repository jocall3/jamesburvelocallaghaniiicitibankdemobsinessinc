# --- Stage 1: Build ---
# Use the official Golang image as a builder.
# Using the alpine variant for a smaller build image.
FROM golang:1.22-alpine AS builder

# Set necessary environment variables
ENV CGO_ENABLED=0
ENV GOOS=linux
ENV GOARCH=amd64

# Set the working directory inside the container
WORKDIR /app

# Copy go.mod and go.sum files to leverage Docker cache
COPY go.mod go.sum ./

# Download dependencies. This step is cached if go.mod and go.sum don't change.
RUN go mod download
RUN go mod verify

# Copy the rest of the application source code
COPY . .

# Build the Go application.
# -ldflags="-w -s" strips debug information and symbols, reducing the binary size.
# -a installs all packages that are dependencies of the build.
# -installsuffix cgo ensures that the build is not cached with cgo-enabled packages.
RUN go build -a -installsuffix cgo -ldflags="-w -s" -o /app/main .

# --- Stage 2: Production ---
# Use a distroless static image for the final stage.
# It contains only our application and its runtime dependencies, and nothing else,
# making it a very small and secure base.
FROM gcr.io/distroless/static-debian12

# Set the working directory
WORKDIR /app

# Copy the compiled binary from the builder stage.
# The --chown flag is not needed as distroless images run as a non-root user by default.
COPY --from=builder /app/main .

# Copy any other required assets like configuration files or static content if needed.
# For example:
# COPY --from=builder /app/configs/ /app/configs/

# Expose the port the application will listen on.
# It's a good practice to make the port configurable via environment variables.
EXPOSE 8080

# Set the user. Distroless images use a non-root user 'nonroot' (uid 65532) by default.
# USER nonroot:nonroot

# Define the entrypoint for the container.
# This is the command that will be executed when the container starts.
ENTRYPOINT ["/app/main"]