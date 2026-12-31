# 8.2 (presa pelo digest: atualizar o digest junto com a versão)
FROM mongo@sha256:e0ce8c35124d4a9f9785532d1f268f39e9728ffa1cb38f46fa482436424c4bd3

# Seed só para o Mongo local de desenvolvimento. Roda uma única vez, quando o volume é criado.
COPY ./database/dev/seed-dev-only.js /docker-entrypoint-initdb.d/

# A imagem já cria o usuário mongodb e o /data/db dele; não roda como root.
USER mongodb

CMD ["mongod"]
