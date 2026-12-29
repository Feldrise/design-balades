'use client'
import { useEffect, useRef, useState } from 'react'

/** A page drawn at its real width, then reduced to the place it has. It is a picture here: the link opens the real one. */
export function Frame({ address, title, width, height }: { address: string; title: string; width: number; height: number }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  useEffect(() => {
    if (!box.current) return
    const observer = new ResizeObserver(([entry]) => entry && setScale(entry.contentRect.width / width))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [width])
  return (
    <div ref={box} className="modele__cadre" style={{ aspectRatio: `${width} / ${height}`, maxWidth: width }} inert>
      {scale > 0 && <iframe src={address} title={title} width={width} height={height} style={{ scale: String(scale) }} loading="lazy" tabIndex={-1} />}
    </div>
  )
}
