import Image, { type StaticImageData } from 'next/image'

// Decorative felt pieces. The files are already small, so they skip the image optimizer.
export const Art = ({ src, className, eager = false }: { src: StaticImageData; className?: string; eager?: boolean }) => (
  <Image src={src} alt="" className={className} unoptimized draggable={false} {...(eager ? { preload: true } : {})} />
)
