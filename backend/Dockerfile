# Backend image: builds the C++ OS core on Linux, then runs the Express API next to it.
# Build from the repository root (it needs both os-core/ and backend/):
#   docker build -f backend/Dockerfile -t memlab-backend .

# ---- Stage 1: compile the OS core with make ----
FROM node:24-slim AS core
RUN apt-get update \
    && apt-get install -y --no-install-recommends g++ make \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /build/os-core
COPY os-core/ .
RUN make clean && make && ./memlab ping

# ---- Stage 2: the API server ----
FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app/backend

COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY backend/ .
COPY --from=core /build/os-core/memlab /app/os-core/memlab

USER node
EXPOSE 5000

# Create the tables and demo data if they are missing, then start the API.
CMD ["sh", "-c", "node db/setup.js && node server.js"]
