# ==============================================================================
# Estágio 1: Build da SPA (Node.js)
# ==============================================================================
FROM node:24-alpine AS builder

WORKDIR /app

# Copia manifestos primeiro para otimizar cache de camadas
COPY package.json package-lock.json ./
RUN npm ci

# Copia o código-fonte e gera o bundle de produção servido na raiz (/)
COPY . .
ENV VITE_BASE_PATH=/
RUN npm run build

# ==============================================================================
# Estágio 2: Runtime leve e não-root (Nginx Unprivileged)
# ==============================================================================
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime

# Configuração customizada para SPA + headers de segurança + /healthz
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

# Copia apenas o artefato estático compilado (sem Node, sem node_modules, sem src)
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
