# Official Apify base image with Node.js 18 preinstalled.
FROM apify/actor-node:18

# Copy only package files first so Docker can cache the npm install layer.
COPY package*.json ./

# Install production dependencies.
RUN npm --quiet set progress=false \
    && npm install --omit=dev --omit=optional \
    && echo "Installed NPM packages:" \
    && (npm list --omit=dev --all || true) \
    && echo "Node.js version:" \
    && node --version \
    && echo "NPM version:" \
    && npm --version

# Copy the rest of the source code.
COPY . ./

# Start the actor.
CMD npm start --silent
