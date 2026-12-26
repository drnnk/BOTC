import {env} from 'cloudflare:workers'
import {build} from '../../../lib/build'
import {game, run} from '../../../lib/game'
import {modern} from '../../../lib/names'
// Seule la version en ligne est donnée ici, pour que l'appli sache si elle est à jour.
export const dynamic = 'force-dynamic'
export function GET() {
  return Response.json({build}, {headers: {'Cache-Control': 'no-store'}})
}
// La gazette de l'hôtel est gardée de côté : passer à true la remet dans les nouvelles parties.
const GAZETTE = false
export async function POST(req: Request) {
  try {
    const {key, op, value, step, room, demo, mask, places} = (await req.json()) as {
      key: string
      op: string
      value: string
      step: number
      room: string
      demo: boolean
      mask?: number
      places?: number
    }
    if (!/^[a-f0-9-]{36}$/.test(key) || typeof key !== 'string' || typeof value !== 'string') throw Error('Session invalide.')
    const db = env.DB!
    if (!room && op === 'join') {
      // Base neuve : la première table ouverte crée son rangement.
      await db
        .prepare(
          'CREATE TABLE IF NOT EXISTS rooms (code text PRIMARY KEY NOT NULL, body text NOT NULL, rev integer NOT NULL, expires integer NOT NULL)'
        )
        .run()
      await db
        .prepare(
          "DELETE FROM rooms WHERE expires < ? AND json_valid(body) AND (json_extract(body,'$.phase')='Épilogue' OR json_array_length(body,'$.players')=0)"
        )
        .bind(Date.now())
        .run()
      const code = crypto.randomUUID().slice(0, 7).toUpperCase()
      const g = game(demo === true, mask, demo === true ? 0 : Number.isInteger(places) && places! >= 5 && places! <= 15 ? places : 5)
      g.masked = true
      g.paper = GAZETTE
      const data = run(g, key, op, value, step)
      await db.prepare('INSERT INTO rooms VALUES(?,?,0,?)').bind(code, JSON.stringify(g), Number.MAX_SAFE_INTEGER).run()
      return Response.json({...data, room: code, build})
    }
    if (!/^[A-F0-9]{7}$/.test(room)) throw Error('Vérifie le code de la table.')
    for (let i = 0; i < 30; i++) {
      // Quinze téléphones qui répondent ensemble : chacun retente après une courte pause décalée.
      if (i) await new Promise(done => setTimeout(done, Math.random() * Math.min(40 * i, 250)))
      const row = await db.prepare('SELECT * FROM rooms WHERE code=?').bind(room).first<{body: string; rev: number}>()
      if (!row || !row.body.includes('"cursor"')) throw Error('Table introuvable.')
      const g = JSON.parse(modern(row.body))
      const data = run(g, key, op, value, step)
      const body = JSON.stringify(g)
      if (body !== row.body) {
        const r = await db
          .prepare('UPDATE rooms SET body=?,rev=rev+1,expires=? WHERE code=? AND rev=?')
          .bind(body, g.phase === 'Épilogue' ? Date.now() + 21600000 : g.players.length ? Number.MAX_SAFE_INTEGER : 0, room, row.rev)
          .run()
        if (!r.meta.changes) continue
      }
      return Response.json({...data, room, build})
    }
    throw Error('Table occupée. Réessaie.')
  } catch (e) {
    return Response.json({error: e instanceof Error && !e.message.includes('D1') ? e.message : 'Connexion à la table impossible.'})
  }
}
