export default {
  async fetch(request, env) {
    if (!env.JEU) return new Response('Relais : liaison JEU absente. Liaisons vues : ' + Object.keys(env).join(', '), { status: 503 })
    try {
      return await env.JEU.fetch(request)
    } catch (e) {
      return new Response('Relais : ' + e, { status: 502 })
    }
  },
}
