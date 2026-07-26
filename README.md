# Global Chat (Cloudflare Workers)

Este es un chat global minimalista en tiempo real optimizado para la latencia ultra baja a nivel mundial de **Cloudflare Workers** mediante el uso de **Durable Objects**.

## Requisitos
- Una cuenta de [Cloudflare](https://dash.cloudflare.com/).
- El plan **Workers Paid** (necesario para usar Durable Objects).
- Instalar Node.js en tu computadora.

## Cómo desplegar
1. Abre una terminal en esta carpeta.
2. Instala Wrangler (la herramienta oficial de Cloudflare):
   ```bash
   npm install -g wrangler
   ```
3. Inicia sesión en tu cuenta de Cloudflare desde la terminal:
   ```bash
   wrangler login
   ```
4. Despliega el proyecto:
   ```bash
   wrangler deploy
   ```
5. ¡Listo! La terminal te dará un enlace (ej: `https://global-chat-worker.tunombre.workers.dev`) desde el cual todo el mundo podrá acceder al chat de inmediato.
