# GeoControl project Dockerfile - GROUP 54
FROM node:22.14.0-slim

#Set working dir
WORKDIR /app

#this is done because some packages require python, make, and g++ to compile native addons
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++

#copy dependency files
COPY package.json ./
COPY package-lock.json ./

#install all dependencies
RUN npm install

#copy the rest of the application code
COPY . .

#expose the port the app runs on
EXPOSE 5000

# Impostiamo l'entrypoint come comando di avvio
ENTRYPOINT ["/app/entrypoint.sh"]