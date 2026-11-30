import { IonFooter } from '@ionic/react'
import { TickIcon } from '../../components/icons'
import { useAction } from '../../components/useAction'
import { useMessageToast } from '../../components/useMessageToast'
import { COMMON_COPY } from '../../copy/common'
import { toggleLater } from '../../data/itemsRepo'
import { addToList } from '../../data/listRepo'
import type { Item } from '../../domain/types'
import { ITEM_COPY } from './copy'

const LISTED_TICK_SIZE = 18

const LATER_TICK_SIZE = 16

type AddToListFooterProps = {
  item: Item
  isListed: boolean
}

export function AddToListFooter({ item, isListed }: AddToListFooterProps) {
  const run = useAction()
  const toast = useMessageToast()
  const isLater = item.laterAt !== undefined

  const add = () => run(() => addToList(item.id, Date.now()), () => void toast(ITEM_COPY.addedToList))

  const toggleItemLater = () => run(() => toggleLater(item.id, Date.now()))

  return (
    <IonFooter className="ion-no-border item-footer">
      {isListed ? (
        <p className="item-listed" role="status">
          <TickIcon size={LISTED_TICK_SIZE} />
          {COMMON_COPY.alreadyListed}
        </p>
      ) : (
        <div className="item-footer-actions">
          <button type="button" className="primary-button item-add-button" onClick={add}>
            {COMMON_COPY.addToList}
          </button>
          <button type="button" className="outline-button item-later-button" aria-pressed={isLater} onClick={toggleItemLater}>
            {isLater && <TickIcon size={LATER_TICK_SIZE} />}
            {COMMON_COPY.buyLater}
          </button>
        </div>
      )}
    </IonFooter>
  )
}
