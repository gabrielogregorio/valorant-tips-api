// Node 24 lê o .env nativamente; fora do Docker o arquivo pode não existir.
try {
  process.loadEnvFile();
} catch {
  // sem .env: as variáveis vêm do ambiente (Docker, CI, Render)
}
