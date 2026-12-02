import { COMMON_COPY } from '../copy/common'
import type { Item } from '../domain/types'

export function ItemName({ name, size }: Pick<Item, 'name' | 'size'>) {
  return (
    <>
      <span dir="auto">{name}</span>
      {size && (
        <>
          {COMMON_COPY.separator}
          {size}
        </>
      )}
    </>
  )
}
