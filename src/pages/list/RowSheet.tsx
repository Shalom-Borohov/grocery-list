import { IonContent, useIonRouter } from '@ionic/react'
import { AddableNote } from '../../components/AddableNote'
import { AmountField } from '../../components/AmountField'
import { ItemName } from '../../components/ItemName'
import { PhotoSection } from '../../components/PhotoSection'
import { PlaceField } from '../../components/PlaceField'
import { PriceField } from '../../components/PriceField'
import { SheetHeader } from '../../components/SheetHeader'
import { SheetModal } from '../../components/SheetModal'
import { SheetPhoto } from '../../components/SheetPhoto'
import { useAction } from '../../components/useAction'
import { useMessageToast } from '../../components/useMessageToast'
import { VerdictSwitch } from '../../components/VerdictSwitch'
import { COMMON_COPY } from '../../copy/common'
import { itemLabel } from '../../copy/itemLabel'
import { updateItem } from '../../data/itemsRepo'
import { moveToLater, removeEntry, toggleMissing, updateEntry } from '../../data/listRepo'
import { lastPrice } from '../../domain/itemHistory'
import type { Trip } from '../../domain/types'
import { itemPath } from '../../navigation/paths'
import { LIST_COPY } from './copy'
import type { ListRow } from './listRows'
import { useEditRowName } from './useEditRowName'
import type { SheetModalProps } from './useRowSheet'

type RowSheetProps = {
  row: ListRow | undefined
  trips: Trip[]
  places: string[]
  modalProps: SheetModalProps
  onClose: () => void
}

type RowSheetContentProps = Pick<RowSheetProps, 'trips' | 'places' | 'onClose'> & { row: ListRow }

function RowSheetContent({ row: { entry, item }, trips, places, onClose }: RowSheetContentProps) {
  const router = useIonRouter()
  const run = useAction()
  const editName = useEditRowName()
  const toast = useMessageToast()

  function goToItem() {
    onClose()
    router.push(itemPath('list', item.id))
  }

  const moveRowToLater = () =>
    run(
      () => moveToLater(entry.id, Date.now()),
      () => {
        onClose()
        void toast(LIST_COPY.movedToLater)
      },
    )

  return (
    <>
      <SheetHeader
        title={<ItemName name={item.name} size={item.size} />}
        titleEdit={{ label: LIST_COPY.editNameOf(itemLabel(item)), onTap: () => editName({ entry, item }) }}
        end={{ text: COMMON_COPY.close, onTap: onClose }}
      />
      <IonContent>
        <div className="sheet-body">
          <SheetPhoto item={item} />
          <AmountField
            label={COMMON_COPY.amount}
            amount={entry.amount}
            onChange={(amount) => run(() => updateEntry(entry.id, { amount }))}
          />
          <PriceField
            label={COMMON_COPY.price}
            price={entry.price}
            hint={lastPrice(item.id, trips)}
            onChange={(price) => run(() => updateEntry(entry.id, { price }))}
          />
          <section className="list-verdict">
            <span className="field-label" aria-hidden="true">
              {COMMON_COPY.nextTime}
            </span>
            <VerdictSwitch item={item} label={COMMON_COPY.nextTime} />
          </section>
          <AddableNote
            key={item.id}
            note={item.note}
            addButtonClassName="list-add-note"
            onSave={(note) => run(() => updateItem(item.id, { note }))}
          />
          <PlaceField places={places} place={item.place} onChange={(place) => run(() => updateItem(item.id, { place }))} />
          <PhotoSection item={item} />
          <div className="list-sheet-actions">
            <button type="button" className="quiet-button" onClick={() => run(() => toggleMissing(entry.id))}>
              {LIST_COPY.missingToggle(entry.state === 'missing')}
            </button>
            {entry.state !== 'taken' && (
              <button type="button" className="quiet-button" onClick={moveRowToLater}>
                {COMMON_COPY.buyLater}
              </button>
            )}
            <button type="button" className="quiet-button" onClick={goToItem}>
              {COMMON_COPY.itemPage}
            </button>
            <button type="button" className="danger-button" onClick={() => run(() => removeEntry(entry.id), onClose)}>
              {LIST_COPY.removeFromList}
            </button>
          </div>
        </div>
      </IonContent>
    </>
  )
}

const CLOSED_BREAKPOINT = 0

const SHEET_HEIGHT = 0.9

const SHEET_BREAKPOINTS = [CLOSED_BREAKPOINT, SHEET_HEIGHT]

export function RowSheet({ row, trips, places, modalProps, onClose }: RowSheetProps) {
  return (
    <SheetModal
      {...modalProps}
      name={row && itemLabel(row.item)}
      isOpen={modalProps.isOpen && row !== undefined}
      breakpoints={SHEET_BREAKPOINTS}
      initialBreakpoint={SHEET_HEIGHT}
      expandToScroll={false}
    >
      {row && <RowSheetContent row={row} trips={trips} places={places} onClose={onClose} />}
    </SheetModal>
  )
}
