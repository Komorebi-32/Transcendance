#!/bin/sh
# Runs when the API container starts: apply pending migrations, then start the API.
set -eu

# First as root, only to give the uploads folder back to node: a volume can change owner
# between two starts. Then the script starts again as node, for everything below.
if [ "$(id -u)" = 0 ]; then
  chown -R node:node /app/uploads
  exec su-exec node sh "$0"
fi

./node_modules/.bin/prisma migrate deploy

# exec: Node replaces this shell, so it receives Docker's stop signal directly
exec node dist/main.js