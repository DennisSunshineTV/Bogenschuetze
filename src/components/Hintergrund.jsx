import { useEffect, useImperativeHandle, useRef } from 'react'
import { Buehne } from '../three/buehne.js'

/** Verbindet React mit der Three.js-Bühne. */
export default function Hintergrund({ einstellung, steuerung }) {
  const container = useRef(null)
  const buehne = useRef(null)

  useImperativeHandle(steuerung, () => ({ drehe: (betrag) => buehne.current?.drehe(betrag) }), [])

  useEffect(() => {
    try {
      buehne.current = new Buehne(container.current)
    } catch (fehler) {
      // Ohne WebGL bleibt der Hintergrund dunkel, die Geschichte ist trotzdem lesbar.
      console.error('3D-Hintergrund konnte nicht gestartet werden:', fehler)
    }
    return () => {
      buehne.current?.ende()
      buehne.current = null
    }
  }, [])

  useEffect(() => {
    buehne.current?.zeige(einstellung)
  }, [einstellung])

  return <div className="hintergrund" ref={container} aria-hidden="true" />
}
