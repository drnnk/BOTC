// Les cartes de tarot : quel arcane pour quel rôle, et son image.
const majors = [
  'Le Mat',
  'Le Bateleur',
  'La Papesse',
  'L’Impératrice',
  'L’Empereur',
  'Le Pape',
  'L’Amoureux',
  'Le Chariot',
  'La Force',
  'L’Hermite',
  'La Roue de Fortune',
  'La Justice',
  'Le Pendu',
  'L’Arcane sans nom',
  'Tempérance',
  'Le Diable',
  'La Maison Dieu',
  'L’Étoile',
  'La Lune',
  'Le Soleil',
  'Le Seuil',
  'Le Monde'
]

const binding = [17, 2, 11, 6, 19, 18, 13, 9, 20, 3, 7, 8, 4, 12, 0, 16, 5, 14, 1, 21, 10, 15]

export const arcana = (i: number) => (i < 22 ? binding[i] : 22 + ((i - 22) % 4) * 14 + Math.floor((i - 22) / 4))

export function cardName(i: number) {
  const n = arcana(i)
  return n < 22
    ? majors[n]
    : ['As', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Valet', 'Cavalier', 'Reine', 'Roi'][(n - 22) % 14] +
        [' de Coupe', ' d’Épée', ' de Denier', ' de Bâton'][Math.floor((n - 22) / 14)]
}

export function Arcane({i}: {i: number}) {
  return (
    <svg className="arcane" viewBox="0 0 100 165" role="img" aria-label={cardName(i)}>
      <use href={'/tirage.svg#t' + arcana(i)} />
    </svg>
  )
}
