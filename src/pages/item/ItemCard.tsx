import { ItemName } from '../../components/ItemName'
import { DECORATIVE_IMAGE, ItemThumbnail } from '../../components/ItemThumbnail'
import { AmountColumn } from '../../components/LabelRow'
import { VerdictSwitch } from '../../components/VerdictSwitch'
import { ViewablePhoto } from '../../components/ViewablePhoto'
import { amountParts } from '../../copy/amountCopy'
import type { ItemHistory } from '../../domain/itemHistory'
import type { Item } from '../../domain/types'
import { AddPhotoTile } from './AddPhotoTile'
import { ITEM_COPY } from './copy'
import { itemFacts } from './itemFacts'
import { NoteBox } from './NoteBox'

type ItemCardProps = {
  item: Item
  history: ItemHistory
  today: string
  onEdit: () => void
}

function UsualAmount({ item }: { item: Item }) {
  const parts = item.usualAmount && amountParts(item.usualAmount)

  return (
    <div className="item-amount">
      {parts && (
        <>
          <span className="visually-hidden">{ITEM_COPY.usualAmount}</span>
          <AmountColumn numeral={parts.numeral} unitLabel={parts.unitLabel} spoken={parts.spokenUnlikeShown} size="large" />
        </>
      )}
    </div>
  )
}

export function ItemCard({ item, history, today, onEdit }: ItemCardProps) {
  return (
    <section className="item-card panel">
      <div className="item-top-row">
        <UsualAmount item={item} />
        <div className="item-heading">
          <h1 className="item-name">
            <ItemName name={item.name} size={item.size} />
          </h1>
          <p className="item-facts">{itemFacts(history, today)}</p>
        </div>
        {item.photoId ? (
          <ViewablePhoto photoId={item.photoId} item={item} className="item-photo-button">
            <ItemThumbnail photoId={item.photoId} alt={DECORATIVE_IMAGE} className="photo-tile" />
          </ViewablePhoto>
        ) : (
          <AddPhotoTile itemId={item.id} />
        )}
      </div>
      <VerdictSwitch item={item} label={ITEM_COPY.verdict} />
      <NoteBox note={item.note} onOpen={onEdit} />
    </section>
  )
}
