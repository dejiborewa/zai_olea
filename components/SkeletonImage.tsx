'use client'

import { useState } from 'react'
import Image, { type ImageProps } from 'next/image'

type Props = Omit<ImageProps, 'fill'> & {
  /** Extra classes for the skeleton overlay */
  skeletonClassName?: string
}

/**
 * next/image (always `fill`) with a pulsing skeleton underneath it.
 * The parent must be positioned and sized (e.g. `relative aspect-square`),
 * so the skeleton occupies exactly the same box as the final image.
 */
export default function SkeletonImage({
  alt,
  className = '',
  skeletonClassName = '',
  onLoad,
  onError,
  ...props
}: Props) {
  const [loaded, setLoaded] = useState(false)

  return (
    <>
      <div
        aria-hidden
        className={`absolute inset-0 bg-secondary transition-opacity duration-500 ${
          loaded ? 'opacity-0' : 'animate-pulse opacity-100'
        } ${skeletonClassName}`}
      />
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <Image
          {...props}
          alt={alt}
          fill
          className={className}
          onLoad={(e) => {
            setLoaded(true)
            onLoad?.(e)
          }}
          onError={(e) => {
            setLoaded(true)
            onError?.(e)
          }}
        />
      </div>
    </>
  )
}
