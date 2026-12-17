// Proxy de la API de carburantes del Ministerio.
// El host energia.serviciosmin.gob.es no acepta conexiones desde GitHub Actions (EE. UU.), así que
// scripts/fetch-data.ts pide los datos a este Worker, que se ejecuta en Madrid (placement en wrangler.jsonc).
// Solo deja pasar las dos rutas que usamos, para que no sirva de proxy abierto.
const API = 'https://energia.serviciosmin.gob.es/ServiciosRESTCarburantes/PreciosCarburantes';

export default {
  async fetch(req: Request): Promise<Response> {
    const { pathname } = new URL(req.url);
    let destino: string | null = null;
    if (pathname === '/vivo') destino = `${API}/EstacionesTerrestres/`;
    const m = pathname.match(/^\/hist\/(\d{2}-\d{2}-\d{4})$/);
    if (m) destino = `${API}/EstacionesTerrestresHist/${m[1]}`;
    if (!destino || req.method !== 'GET') return new Response('No encontrado', { status: 404 });

    const res = await fetch(destino, { headers: { Accept: 'application/json' } });
    return new Response(res.body, {
      status: res.status,
      headers: { 'Content-Type': res.headers.get('Content-Type') ?? 'application/json', 'Cache-Control': 'no-store' },
    });
  },
};
