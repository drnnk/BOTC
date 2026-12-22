const books=[
 ['Main','Livret de règles',48],
 ['TB','Le Grand Salon',20],
 ['BMR','Le Bal des ombres',24],
 ['SV','La Suite des miroirs',24],
 ['TAF','Voyageurs et personnages légendaires',28],
 ['Carousel','Carrousel et Loric',48]
] as const
export function Rulebooks(){
 return <details className="rulebooks"><summary>PDF des règles</summary>
 <p>Documents sources en anglais, avec leurs titres et illustrations d’origine. Chaque PDF s’ouvre dans un nouvel onglet.</p>
 {books.map(([key,title,pages])=><a key={key} href={bookUrl(key)} target="_blank" rel="noopener noreferrer">
 <span>{title}<small>PDF · {pages} pages</small></span><span aria-hidden="true">↗</span></a>)}
 </details>
}
export function bookUrl(key:string){
 return 'https://dernier-phare-veillees.lovablefig128.chatgpt.site/regles/'+key+'.pdf'
}
