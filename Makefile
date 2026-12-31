.PHONY: dev build down stop reset-db dev-db build-db build-test tests test-only

d: dev
test: tests
log: logs
log-api: logs
la: logs

dev: start-setup
	@docker compose -f ./docker-compose.dev.yaml up -d --build --renew-anon-volumes

# Rebuild sem cache só da API; o Mongo segue de pé e o banco de dev é preservado.
build: start-setup
	@docker compose -f ./docker-compose.dev.yaml build --no-cache --progress=plain vavatips-api
	@docker compose -f ./docker-compose.dev.yaml up -d --force-recreate --renew-anon-volumes vavatips-api

down:
	@docker compose -f ./docker-compose.dev.yaml down --remove-orphans
	@docker compose -f ./docker-compose.test.yaml down --remove-orphans --volumes

status:
	@docker stats

stop:
	@docker compose -f ./docker-compose.dev.yaml stop
	@docker compose -f ./docker-compose.test.yaml stop

# Apaga o banco de dev e sobe de novo com o seed (database/dev/seed-dev-only.js).
reset-db: start-setup
	@docker compose -f ./docker-compose.dev.yaml down --remove-orphans --volumes
	@docker compose -f ./docker-compose.dev.yaml up -d --build --renew-anon-volumes

dev-db: start-setup
	@docker compose -f ./docker-compose.dev.yaml up -d vavatips-api-mongodb

build-db: start-setup
	@docker compose -f ./docker-compose.dev.yaml up --build --force-recreate -d vavatips-api-mongodb

build-test: start-setup
	@docker compose -f ./docker-compose.test.yaml down --remove-orphans --volumes
	@docker compose -f ./docker-compose.test.yaml build

tests: start-setup
	@make build-test
	@docker compose -f ./docker-compose.test.yaml run --rm vavatips-api-test pnpm test:watch
	@docker compose -f ./docker-compose.test.yaml rm -f -s -v vavatips-db-test vavatips-api-test

test-only: start-setup
	@make build-test
	@docker compose -f ./docker-compose.test.yaml run --rm vavatips-api-test pnpm test
	@docker compose -f ./docker-compose.test.yaml rm -f -s -v vavatips-db-test vavatips-api-test

bash:
	@docker exec -it vavatips-api /bin/sh

bash-mongo:
	@docker exec -it vavatips-api-mongodb /bin/bash

logs:
	@docker compose -f ./docker-compose.dev.yaml logs -f vavatips-api

logs-db:
	@docker compose -f ./docker-compose.dev.yaml logs -f vavatips-api-mongodb

start-setup:
	@if [ ! -f .env ]; then cp .env.example .env; fi


