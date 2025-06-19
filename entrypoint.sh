#!/bin/sh


echo "Entrypoint: Running create-root-user script, waiting for DB..."

npm run create-root

echo "Entrypoint: Root user script finished. Starting backend server..."

exec npm run start