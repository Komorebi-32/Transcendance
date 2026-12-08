#!/bin/sh
# Runs when the API container starts: apply pending migrations, then start the API.
set -eu

./node_modules/.bin/prisma migrate deploy

# exec: Node replaces this shell, so it receives Docker's stop signal directly
exec node dist/main.js