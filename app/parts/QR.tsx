'use client'
import {useEffect, useState} from 'react'

export function QR({url}: {url: string}) {
  const [path, set] = useState('')
  useEffect(() => {
    const w = window as any
    function make() {
      const q = new w.PhareQR(6, 1)
      q.addData(url)
      q.make()
      let d = ''
      q.modules.forEach((row: boolean[], y: number) =>
        row.forEach((b, x) => {
          if (b) d += 'M' + x + ' ' + y + 'h1v1h-1z'
        })
      )
      set(d)
    }
    if (w.PhareQR) make()
    else {
      let el = document.createElement('script')
      el.src = '/qr.js'
      el.onload = make
      document.head.appendChild(el)
    }
  }, [url])
  return path ? (
    <svg className="qr" viewBox="-4 -4 49 49" shapeRendering="crispEdges">
      <path d={path} />
    </svg>
  ) : null
}
