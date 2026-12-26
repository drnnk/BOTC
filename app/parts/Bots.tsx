import {useSession} from '../session'
import {RoleLink, withRoles} from './RoleLink'
// Bêta : à une table complétée par des bots, ce que chacun d'eux annonce. Un bot du Mal ment.
const plain = (t: string) => {
  const s = t.replace(/\.$/, '')
  let m: RegExpMatchArray | null
  if ((m = s.match(/^Voisins.* maléfiques [:·] (\d+)$/))) return m[1] + (+m[1] > 1 ? ' voisins' : ' voisin') + ' du Mal à côté de moi'
  if ((m = s.match(/^Paires maléfiques.* [:·] (\d+)$/))) return m[1] + (+m[1] > 1 ? ' paires' : ' paire') + ' du Mal côte à côte'
  if ((m = s.match(/^(.+) et (.+) · Démon \? (Oui|Non)$/))) return 'Le Démon parmi ' + m[1] + ' et ' + m[2] + ' ? ' + m[3]
  if ((m = s.match(/^(?:Cible :|Choix ·) (.+)$/))) return 'J’ai choisi ' + m[1].replace(' · ', ' : ')
  if ((m = s.match(/^Maître : (.+)$/))) return 'Mon maître : ' + m[1]
  return s.replace(/ · /g, ' : ').replace(/\btes\b/g, 'mes')
}
const split = (z: string) => {
  const m = z.match(/^Nuit (\d+) · ([\s\S]*)$/)
  return {night: m ? m[1] : '', text: plain(m ? m[2] : z).replace(/ ([:;?!»])/g, '\u00a0$1')}
}
export function BotTalk({only}: {only?: string}) {
  const {s} = useSession()
  const list = s.talk.filter(t => !only || s.roster[t.i].name === only)
  if (!list.length) return null
  return (
    <section className="botTalk" aria-label="Ce que disent les bots">
      {!only && <h3>Ce que disent les bots</h3>}
      {list.map(t => {
        const q = s.roster[t.i]
        return (
          <article key={t.i} className={t.quiet ? 'quiet' : ''}>
            <strong>{q.name} (bot)</strong>
            {t.quiet ? (
              <p>réfléchit…</p>
            ) : (
              <>
                <small>Voici ce que dit ce bot :</small>
                <p>
                  {t.role < 0 ? (
                    '« Je garde mon rôle pour moi. »'
                  ) : (
                    <>
                      « Je suis <RoleLink i={t.role} />. »
                    </>
                  )}
                </p>
                {t.clues.length > 0 && (
                  <ul>
                    {t.clues.map(split).map((c, k) => (
                      <li key={k}>
                        <small>Nuit {c.night}</small>
                        <span>{withRoles(c.text)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {t.eye >= 0 && t.eye !== t.i && <p className="eye">« Je soupçonne {s.roster[t.eye].name}. »</p>}
              </>
            )}
          </article>
        )
      })}
      {!only && (
        <small>
          Touche un rôle pour voir sa carte.
          <br />
          Un bot du Mal ment. Un bot du Bien peut avoir un faux indice.
        </small>
      )}
    </section>
  )
}
