// Icônes seules : le nom reste donné aux lecteurs d'écran par aria-label sur le bouton.
export const Icon=({name}:{name:'close'|'menu'})=><svg className="icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d={name==='close'?'M6 6L18 18M18 6L6 18':'M4 7H20M4 12H20M4 17H20'}/></svg>
