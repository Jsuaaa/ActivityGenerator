FROM node:24-slim

# Habilita pnpm mediante corepack (incluido en Node).
RUN corepack enable

WORKDIR /app

# Instala dependencias primero para aprovechar la caché de capas.
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

EXPOSE 5173

# Servidor de desarrollo de Vite accesible desde fuera del contenedor.
CMD ["pnpm", "dev", "--host"]
