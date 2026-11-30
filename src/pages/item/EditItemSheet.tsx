import { IonContent } from '@ionic/react'
import { useState } from 'react'
import { AmountField } from '../../components/AmountField'
import { NoteField } from '../../components/NoteField'
import { PhotoSection } from '../../components/PhotoSection'
import { PlaceField } from '../../components/PlaceField'
import { SheetHeader } from '../../components/SheetHeader'
import { SheetModal } from '../../components/SheetModal'
import { SheetPhoto } from '../../components/SheetPhoto'
import { TextField } from '../../components/TextField'
import { useAction } from '../../components/useAction'
import { COMMON_COPY } from '../../copy/common'
import { updateItemUnlessNameTaken } from '../../data/itemsRepo'
import { DEFAULT_AMOUNT } from '../../domain/amount'
import { isName, type Item } from '../../domain/types'
import { ITEM_COPY } from './copy'

type EditItemSheetProps = {
  item: Item
  places: string[]
  isOpen: boolean
  onClose: () => void
}

function EditItemForm({ item, places, onClose }: Omit<EditItemSheetProps, 'isOpen'>) {
  const [name, setName] = useState(item.name)
  const [size, setSize] = useState(item.size)
  const [note, setNote] = useState(item.note)
  const [place, setPlace] = useState(item.place)
  const [usualAmount, setUsualAmount] = useState(item.usualAmount ?? DEFAULT_AMOUNT)
  const [isNameTaken, setNameTaken] = useState(false)
  const run = useAction()
  const isSized = size !== undefined && size.trim() !== ''

  function save() {
    run(
      () => updateItemUnlessNameTaken(item.id, { name: isName(name) ? name : item.name, size, note, place, usualAmount }),
      (outcome) => (outcome === 'saved' ? onClose() : setNameTaken(true)),
    )
  }

  function changeName(typed: string) {
    setName(typed)
    setNameTaken(false)
  }

  function changeSize(typed: string) {
    setSize(typed)
    setNameTaken(false)
  }

  return (
    <>
      <SheetHeader
        title={COMMON_COPY.edit}
        start={{ text: COMMON_COPY.cancel, onTap: onClose }}
        end={{ text: COMMON_COPY.save, onTap: save }}
      />
      <IonContent>
        <div className="sheet-body">
          <SheetPhoto item={item} />
          <TextField
            label={ITEM_COPY.name}
            defaultValue={item.name}
            error={isNameTaken && !isSized ? COMMON_COPY.duplicateName : undefined}
            onTextChange={changeName}
          />
          <TextField
            label={ITEM_COPY.size}
            defaultValue={item.size}
            error={isNameTaken && isSized ? ITEM_COPY.duplicateNameAndSize : undefined}
            onTextChange={changeSize}
          />
          <AmountField label={ITEM_COPY.usualAmount} amount={usualAmount} onChange={setUsualAmount} />
          <NoteField label={COMMON_COPY.note} defaultValue={item.note} onChange={(event) => setNote(event.target.value)} />
          <PlaceField places={places} place={place} onChange={setPlace} />
          <PhotoSection item={item} />
        </div>
      </IonContent>
    </>
  )
}

export function EditItemSheet({ item, places, isOpen, onClose }: EditItemSheetProps) {
  return (
    <SheetModal name={COMMON_COPY.edit} isOpen={isOpen} onDidDismiss={onClose}>
      <EditItemForm item={item} places={places} onClose={onClose} />
    </SheetModal>
  )
}
