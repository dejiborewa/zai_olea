'use client'

import { useState, useRef } from 'react'
import SkeletonImage from '@/components/SkeletonImage'

interface Props {
  images: string[]
  alt: string
  sizes: string
  priority?: boolean
}

export default function ImageSlider({ images, alt, sizes, priority }: Props) {
  const [current, setCurrent] = useState(0)
  const [loaded, setLoaded] = useState(() => new Set([0]))
  const touchStartX = useRef<number | null>(null)
  const multiple = images.length > 1

  function goTo(index: number) {
    setCurrent(index)
    setLoaded(prev => new Set(prev).add(index))
  }

  function stop(e: React.MouseEvent | React.TouchEvent) {
    e.preventDefault()
    e.stopPropagation()
  }

  function prev(e: React.MouseEvent) {
    stop(e)
    goTo((current - 1 + images.length) % images.length)
  }

  function next(e: React.MouseEvent) {
    stop(e)
    goTo((current + 1) % images.length)
  }

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) < 30) return
    if (delta < 0) {
      goTo((current + 1) % images.length)
    } else {
      goTo((current - 1 + images.length) % images.length)
    }
  }

  return (
    <>
      {images.map((src, i) => (
        <div
          key={src}
          className={`absolute inset-0 transition-opacity duration-300 ${
            i === current ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <SkeletonImage
            src={src}
            alt={alt}
            className={`object-cover${!multiple ? ' group-hover:scale-105 transition-transform duration-500' : ''}`}
            sizes={sizes}
            priority={priority && i === 0}
          />
        </div>
      ))}

      {multiple && (
        <>
          {/* Touch target: left half = prev, right half = next */}
          <div
            className="absolute inset-0 z-10 flex"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <button
              onClick={prev}
              aria-label="Previous image"
              className="h-full w-1/2 cursor-w-resize focus:outline-none"
            />
            <button
              onClick={next}
              aria-label="Next image"
              className="h-full w-1/2 cursor-e-resize focus:outline-none"
            />
          </div>

          {/* Dot indicators */}
          <div className="absolute bottom-2.5 inset-x-0 flex justify-center gap-1.5 z-20">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { stop(e); setCurrent(i) }}
                aria-label={`Image ${i + 1}`}
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-200 focus:outline-none ${
                  i === current ? 'bg-white' : 'bg-white/40'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </>
  )
}
