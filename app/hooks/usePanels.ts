import {useState} from 'react'
// Tout ce qui peut être ouvert ou sélectionné par-dessus l'écran de jeu.
// Les numéros sont ceux d'une étape (s.step) : dès que la partie avance, le panneau se referme de lui-même.
export function usePanels() {
  const [choosing, setChoosing] = useState(false),
    [drawer, setDrawer] = useState(false),
    [leaving, setLeaving] = useState(false)
  const [readStep, setReadStep] = useState(-1),
    [tableStep, setTableStep] = useState(-1),
    [rumorStep, setRumorStep] = useState(-1)
  const [intent, setIntent] = useState(''),
    [chosen, setChosen] = useState<number[]>([])
  const clear = () => {
    setIntent('')
    setChosen([])
  }
  return {
    choosing,
    setChoosing, // les choix privés
    drawer,
    setDrawer, // le menu
    leaving,
    setLeaving, // « Quitter la table ? »
    readStep,
    setReadStep, // la carte a été lue
    tableStep,
    setTableStep, // la grande table est dépliée
    rumorStep,
    setRumorStep, // « Qui est le Démon ? », avant les nominations
    intent,
    chosen,
    clear, // les noms touchés, et pour quoi faire
    choose: (op: string, list: number[]) => {
      setIntent(op)
      setChosen(list)
    },
    closeChoices() {
      setChoosing(false)
      clear()
    },
    // L'écran de jeu vient de changer.
    reset() {
      setChoosing(false)
      setDrawer(false)
      setReadStep(-1)
      clear()
    }
  }
}
