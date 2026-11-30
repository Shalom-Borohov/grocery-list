import { useIonRouter } from '@ionic/react'
import { useId } from 'react'
import { ChevronIcon } from '../../components/icons'
import { LabelRow } from '../../components/LabelRow'
import { SecondaryText } from '../../components/SecondaryText'
import { amountForNewEntry } from '../../domain/amount'
import { secondaryLine } from '../../domain/secondaryLine'
import type { Item } from '../../domain/types'
import { itemPath } from '../../navigation/paths'

type ItemLinkListProps = {
  heading: string
  items: Item[]
}

export function ItemLinkList({ heading, items }: ItemLinkListProps) {
  const router = useIonRouter()
  const headingId = useId()

  return (
    <>
      <h2 id={headingId} className="section-heading">
        {heading}
      </h2>
      <ul className="label-list" aria-labelledby={headingId}>
        {items.map((item) => {
          const line = secondaryLine(item)

          return (
            <li key={item.id}>
              <LabelRow
                name={item.name}
                size={item.size}
                amount={amountForNewEntry(item)}
                secondary={line && <SecondaryText line={line} />}
                photoId={item.photoId}
                trailing={
                  <span className="items-chevron">
                    <ChevronIcon />
                  </span>
                }
                onTap={() => router.push(itemPath('items', item.id))}
              />
            </li>
          )
        })}
      </ul>
    </>
  )
}
