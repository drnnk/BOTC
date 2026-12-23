// Une phrase, une information, une ligne.
export const sentences = (t: string) => t.replace(/([.!?])\s+(?=[«A-ZÀ-ÖØ-ÞŒ])/g, '$1\n').split('\n')
export const Lines = ({text, className = ''}: {text: string; className?: string}) => (
  <span className={('lines ' + className).trim()}>
    {sentences(text).map((x, i) => (
      <span key={i}>{x.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')} </span>
    ))}
  </span>
)
