#!/bin/sh

echo "Entrypoint: Waiting for database to be ready (15 seconds)..."
sleep 15

echo "Entrypoint: Running create-root-user script, waiting for DB..."

exec npm run create-root

echo "Entrypoint: Root user script finished. Starting backend server..."

exec npm run start