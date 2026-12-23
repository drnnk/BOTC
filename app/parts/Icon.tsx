// Icônes seules : le nom reste donné aux lecteurs d'écran par aria-label sur le bouton.
export const Icon = ({name}: {name: 'close' | 'menu' | 'copy' | 'music'}) => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path
      d={
        name === 'close'
          ? 'M6 6L18 18M18 6L6 18'
          : name === 'music'
            ? 'M9 18V6L19 4V16M9 18A2.5 2.5 0 1 1 4 18A2.5 2.5 0 0 1 9 18ZM19 16A2.5 2.5 0 1 1 14 16A2.5 2.5 0 0 1 19 16Z'
            : name === 'copy'
              ? 'M9 9H20V20H9ZM5 15H4V4H15V5'
              : 'M4 7H20M4 12H20M4 17H20'
      }
    />
  </svg>
)

export const skull =
  'M12 1.5C6.3 1.5 2.5 5.4 2.5 10.5c0 3 1.5 5.1 3.6 6.4.5.3.7.7.7 1.2v1.7c0 1 .8 1.8 1.8 1.8h1V19h1.5v2.6h1.8V19h1.5v2.6h1c1 0 1.8-.8 1.8-1.8v-1.7c0-.5.2-.9.7-1.2 2.1-1.3 3.6-3.4 3.6-6.4 0-5.1-3.8-9-9.5-9ZM8.2 8.4a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Zm7.6 0a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM12 13.6l1.4 2.7h-2.8L12 13.6Z'
export const Skull = () => (
  <svg className="skull" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" fillRule="evenodd" aria-hidden="true">
    <path d={skull} />
  </svg>
)
// À côté d'un prénom : impossible de rater qui a rejoint les morts.
export const Dead = () => (
  <span className="deadMark" role="img" aria-label="parmi les morts">
    <Skull />
  </span>
)
