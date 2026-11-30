# LogiTrack Express · Recepción de paquetes

Actividad 2 de **Desarrollo de Interfaces (0488)** — 2º DAM, Universidad Nebrija.
Interfaz híbrida móvil/tablet con **Ionic 9 + Angular 22 (Standalone + Signals)** para la recepción,
inspección y clasificación de paquetes, con accesibilidad **WCAG 2.1 AA (Lighthouse 100/100)**.

## Ejecutar en local

```bash
npm ci
npx ionic serve          # http://localhost:8100
npm run lint && npm run test:unit
```

## Deploy local con Docker + AWS emulado (LocalStack)

```bash
docker compose up -d --build
```

| Servicio                       | URL                                                              |
| ------------------------------ | ---------------------------------------------------------------- |
| Contenedor nginx               | http://localhost:8088                                            |
| S3 static website (LocalStack) | http://logitrack-web.s3-website.localhost.localstack.cloud:4566/ |

## CI/CD

`.github/workflows/ci-cd.yml`: lint + tests + build → imagen Docker + despliegue a S3 en LocalStack con
smoke tests → deploy a Vercel en `main`.

## Estructura

```
src/app/
├─ models/            package.model.ts (dominio) · package-ui.ts (metadatos de vista)
├─ services/          package.service.ts (estado con Signals)
├─ components/        package-card/ (componente reutilizable input()/@Output())
└─ home/              página contenedora (searchbar, filtro, ion-item-sliding)
docs/                 evidencias (Lighthouse, logs), prompt y respuesta de la IA, memoria
```

Autor: Yoel Carretero
