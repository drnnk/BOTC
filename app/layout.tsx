import './globals.css'
import './palace.css'
import {hotel} from './Salon'
export const metadata={title:hotel+' · Le salon des secrets',description:'Veillée de déduction et de bluff pour 5 à 15 joueurs.'}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="fr"><head><link rel="icon" href="/favicon.svg" type="image/svg+xml"/><link rel="manifest" href="/manifest.webmanifest"/><link rel="apple-touch-icon" href="/arcane-180.png"/><meta name="theme-color" content="#160e2b"/><meta name="apple-mobile-web-app-capable" content="yes"/></head><body>{children}</body></html>}
