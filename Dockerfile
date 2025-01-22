# Use the official Node.js image as a base
FROM node:20-slim

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm i --save --legacy-peer-deps

# Copy the rest of the application code
COPY . .

# Build the Next.js application
# RUN npm run build

# Expose the port the app runs on
EXPOSE 2601

RUN ["npm", "run", "build", "--no-cache"]

# Start the Next.js application
CMD ["npm", "run","start"]
