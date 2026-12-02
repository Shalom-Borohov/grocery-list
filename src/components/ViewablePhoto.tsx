import { type ReactNode, useState } from 'react'
import { COMMON_COPY } from '../copy/common'
import { itemLabel } from '../copy/itemLabel'
import type { Item } from '../domain/types'
import { ItemName } from './ItemName'
import { PhotoViewer } from './PhotoViewer'

type ViewablePhotoProps = {
  photoId: string
  item: Pick<Item, 'name' | 'size'>
  className: string
  children: ReactNode
}

export function ViewablePhoto({ photoId, item, className, children }: ViewablePhotoProps) {
  const [isOpen, setOpen] = useState(false)
  const label = itemLabel(item)

  return (
    <>
      <button type="button" className={className} aria-label={COMMON_COPY.showPhoto} onClick={() => setOpen(true)}>
        {children}
      </button>
      <PhotoViewer
        photo={
          isOpen
            ? {
                photoId,
                title: label,
                heading: <ItemName name={item.name} size={item.size} />,
                alt: COMMON_COPY.photoOf(label),
              }
            : undefined
        }
        onClose={() => setOpen(false)}
      />
    </>
  )
}
