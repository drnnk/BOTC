import {withRoles} from './RoleLink'
// Une phrase, une information, une ligne. Chaque nom de rôle s'y touche.
export const sentences = (t: string) => t.replace(/([.!?])\s+(?=[«A-ZÀ-ÖØ-ÞŒ])/g, '$1\n').split('\n')
export const Lines = ({text, className = ''}: {text: string; className?: string}) => (
  <span className={('lines ' + className).trim()}>
    {sentences(text).map((x, i) => (
      <span key={i}>{withRoles(x.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'))} </span>
    ))}
  </span>
)
