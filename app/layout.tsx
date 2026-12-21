import './globals.css'
export const metadata={title:'Blood on the Clocktower · Conteur privé',description:'Veillée de déduction et de bluff pour 5 à 15 joueurs.'}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="fr"><head><link rel="manifest" href="/manifest.webmanifest"/><link rel="apple-touch-icon" href="/clock-180.png"/><meta name="theme-color" content="#200c20"/><meta name="apple-mobile-web-app-capable" content="yes"/></head><body>{children}</body></html>}
