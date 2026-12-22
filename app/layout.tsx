/// <reference types="vite/client" />
import baseCSS from './globals.css?raw'
import palaceCSS from './palace.css?raw'
import {hotel} from './Salon'
export const metadata={title:hotel+' · Séance de spiritisme',description:'Veillée de déduction et de bluff pour 5 à 15 joueurs.'}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="fr"><head><style id="mystique-theme" dangerouslySetInnerHTML={{__html:baseCSS+"\n"+palaceCSS}}/><link rel="icon" href="/favicon.svg" type="image/svg+xml"/><link rel="manifest" href="/manifest.webmanifest"/><link rel="apple-touch-icon" href="/arcane-180.png"/><meta name="theme-color" content="#160e2b"/><meta name="apple-mobile-web-app-capable" content="yes"/></head><body>{children}</body></html>}
