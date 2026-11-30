# syntax=docker/dockerfile:1
# ---------------------------------------------------------------------------
# LogiTrack Express — imagen multi-stage
#   build      → compila Ionic/Angular en modo producción (www/)
#   web        → sirve www/ con nginx (deploy local en contenedor)
#   s3-deploy  → sube www/ a un bucket S3 emulado por LocalStack (AWS emulator)
# ---------------------------------------------------------------------------

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx ng build --configuration production

# ---------------------------------------------------------------------------
FROM nginx:1.27-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/www /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

# ---------------------------------------------------------------------------
FROM amazon/aws-cli:2.27.0 AS s3-deploy
ENV AWS_ACCESS_KEY_ID=test \
    AWS_SECRET_ACCESS_KEY=test \
    AWS_DEFAULT_REGION=eu-west-1 \
    AWS_ENDPOINT_URL=http://localstack:4566 \
    BUCKET=logitrack-web
COPY --from=build /app/www /site
COPY docker/deploy-s3.sh /usr/local/bin/deploy-s3.sh
RUN chmod +x /usr/local/bin/deploy-s3.sh
ENTRYPOINT ["/usr/local/bin/deploy-s3.sh"]
