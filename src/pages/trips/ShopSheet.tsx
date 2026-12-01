import { IonContent } from '@ionic/react'
import { AddableNote } from '../../components/AddableNote'
import { handKeyboardTo } from '../../components/keyboardHold'
import { SheetHeader } from '../../components/SheetHeader'
import { SheetModal } from '../../components/SheetModal'
import { useAction } from '../../components/useAction'
import { useConfirmDelete } from '../../components/useConfirmDelete'
import { useNamePrompt } from '../../components/useNamePrompt'
import { COMMON_COPY } from '../../copy/common'
import { deleteShop, updateShop } from '../../data/shopsRepo'
import type { Shop } from '../../domain/types'
import { TRIPS_COPY } from './copy'

type ShopSheetProps = {
  shop: Shop | undefined
  onClose: () => void
}

const CLOSED_BREAKPOINT = 0

const SHEET_HEIGHT = 0.6

const SHEET_BREAKPOINTS = [CLOSED_BREAKPOINT, SHEET_HEIGHT]

const NOTE_FIELD_SELECTOR = 'textarea'

const noteFieldIn = (sheet: EventTarget | null) =>
  sheet instanceof HTMLElement ? sheet.querySelector(NOTE_FIELD_SELECTOR) : null

function ShopForm({ shop, onClose }: { shop: Shop; onClose: () => void }) {
  const run = useAction()
  const askName = useNamePrompt()
  const confirmDelete = useConfirmDelete()

  const rename = () =>
    askName({
      header: TRIPS_COPY.editName,
      placeholder: TRIPS_COPY.shopName,
      confirmText: COMMON_COPY.save,
      currentName: shop.name,
      save: (name) => updateShop(shop.id, { name }),
    })

  const askToDelete = () =>
    confirmDelete({
      header: COMMON_COPY.deleteQuestion(shop.name),
      message: TRIPS_COPY.deleteShopMessage,
      remove: () => deleteShop(shop.id),
      onDeleted: onClose,
    })

  return (
    <>
      <SheetHeader
        title={shop.name}
        titleEdit={{ label: TRIPS_COPY.editShopName(shop.name), onTap: rename }}
        end={{ text: COMMON_COPY.close, onTap: onClose }}
      />
      <IonContent>
        <div className="sheet-body">
          <AddableNote isAlwaysOpen note={shop.note} onSave={(note) => run(() => updateShop(shop.id, { note }))} />
          <button type="button" className="danger-button" onClick={askToDelete}>
            {TRIPS_COPY.deleteShop}
          </button>
        </div>
      </IonContent>
    </>
  )
}

export function ShopSheet({ shop, onClose }: ShopSheetProps) {
  return (
    <SheetModal
      name={shop?.name}
      isOpen={shop !== undefined}
      breakpoints={SHEET_BREAKPOINTS}
      initialBreakpoint={SHEET_HEIGHT}
      onDidPresent={({ target }) => handKeyboardTo(noteFieldIn(target))}
      onDidDismiss={onClose}
    >
      {shop && <ShopForm key={shop.id} shop={shop} onClose={onClose} />}
    </SheetModal>
  )
}
