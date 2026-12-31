FROM mongo:8.2@sha256:e0ce8c35124d4a9f9785532d1f268f39e9728ffa1cb38f46fa482436424c4bd3

# Seed só para o Mongo local de desenvolvimento. Roda uma única vez, quando o volume é criado.
COPY ./database/dev/seed-dev-only.js /docker-entrypoint-initdb.d/

CMD ["mongod"]
