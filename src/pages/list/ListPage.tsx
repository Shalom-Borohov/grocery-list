import { IonContent, IonPage } from '@ionic/react'
import { useState } from 'react'
import { holdKeyboard } from '../../components/keyboardHold'
import { useRecords } from '../../data/hooks'
import { filesATrip } from '../../domain/finishTrip'
import { entryCounts } from '../../domain/listOrder'
import { isInPlace, placesOf } from '../../domain/places'
import type { Records } from '../../domain/types'
import { BackupReminderRow } from './BackupReminderRow'
import { LIST_COPY } from './copy'
import { EntryRow } from './EntryRow'
import { FinishSheet } from './FinishSheet'
import { HomeHeader, ShopHeader } from './ListHeaders'
import './list.css'
import { listRows } from './listRows'
import { AddPicker } from './picker/AddPicker'
import { PlaceChips } from './PlaceChips'
import { RowSheet } from './RowSheet'
import { useChosenPlace } from './useChosenPlace'
import { useRowSheet } from './useRowSheet'

function ListBody({ records }: { records: Records }) {
  const [isPickerOpen, setPickerOpen] = useState(false)
  const rowSheet = useRowSheet()
  const [isFinishOpen, setFinishOpen] = useState(false)
  const places = placesOf(records.items)
  const [place, choosePlace] = useChosenPlace(places)
  const allRows = listRows(records.items, records.entries)
  const rows = allRows.filter(({ item }) => isInPlace(item, place))
  const entries = rows.map(({ entry }) => entry)
  const counts = entryCounts(entries)
  const hasSomethingToFile = filesATrip(entries)

  const openPicker = () => {
    holdKeyboard()
    setPickerOpen(true)
  }

  return (
    <>
      <div className="page-body list-body">
        {hasSomethingToFile ? (
          <ShopHeader counts={counts} onFinish={() => setFinishOpen(true)} onAdd={openPicker} />
        ) : (
          <HomeHeader count={rows.length} onAdd={openPicker} />
        )}
        {!hasSomethingToFile && <BackupReminderRow items={records.items} />}
        {places.length > 0 && <PlaceChips places={places} shown={place} onChoose={choosePlace} />}
        {rows.length === 0 ? (
          <p className="empty-note">{allRows.length === 0 ? LIST_COPY.empty : LIST_COPY.emptyPlace}</p>
        ) : (
          <ul className="label-list">
            {rows.map((row) => (
              <li key={row.entry.id}>
                <EntryRow row={row} onOpenSheet={() => rowSheet.open(row.entry.id)} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <RowSheet
        row={allRows.find(({ entry }) => entry.id === rowSheet.entryId)}
        trips={records.trips}
        places={places}
        modalProps={rowSheet.modalProps}
        onClose={rowSheet.close}
      />
      <FinishSheet
        isOpen={isFinishOpen}
        counts={counts}
        entries={entries}
        place={place}
        onClose={() => setFinishOpen(false)}
      />
      <AddPicker isOpen={isPickerOpen} place={place} onDismiss={() => setPickerOpen(false)} />
    </>
  )
}

export function ListPage() {
  const records = useRecords()

  return (
    <IonPage>
      <IonContent fullscreen>{records && <ListBody records={records} />}</IonContent>
    </IonPage>
  )
}
