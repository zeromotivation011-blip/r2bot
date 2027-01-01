import Link from 'next/link'
import { Art, type ArtName } from './Art'

/** A picture card that takes you somewhere. */
export function Door({ art, name, sub, href }: { art: ArtName; name: string; sub: string; href: string }) {
  return (
    <Link href={href} className="r2-door">
      <span className="r2-door__art"><Art name={art} /></span>
      <span className="r2-door__text">
        <span className="r2-h3">{name}</span>
        <span className="r2-meta">{sub}</span>
      </span>
    </Link>
  )
}
