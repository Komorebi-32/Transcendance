# Shortcuts for the Docker stack. Everything works with plain `docker compose` too.
COMPOSE := docker compose

.PHONY: all up down logs ps db seed dev clean re

all: up

# First run: create .env from the example so the stack can start
.env:
	cp .env.example .env
	@echo "Created .env from .env.example: change the passwords before sharing anything."

# --force-recreate: podman-compose keeps the old container when only the code changed
up: .env ## Build and start everything in the background
	$(COMPOSE) up --build --detach --force-recreate
	@echo "Ready: https://localhost:8443 (or the HTTPS_PORT set in .env)"

down: ## Stop and remove the containers (data is kept)
	$(COMPOSE) down

logs: ## Follow the logs of every service
	$(COMPOSE) logs --follow

ps: ## Show the services and their health
	$(COMPOSE) ps

db: .env ## Start only the database and apply the migrations (for local development)
	@command -v pnpm >/dev/null || { echo "pnpm is not installed: see documentation/platform/getting-started.md (No pnpm?)"; exit 1; }
	$(COMPOSE) up --detach db
	@echo "Waiting for the database, then applying migrations…"
	@for i in $$(seq 15); do \
		if pnpm --silent db migrate deploy >/dev/null 2>&1; then echo "Database ready, migrations applied."; exit 0; fi; \
		sleep 2; \
	done; \
	pnpm db migrate deploy

seed: db ## Fill the database with demo data (safe to run twice)
	pnpm db generate
	pnpm db db seed

dev: db ## Local development: the database in Docker, the apps with reload
	pnpm dev

clean: ## Stop everything and delete the volumes: database data, certificate and uploaded files
	$(COMPOSE) down --volumes --remove-orphans

re: clean up