import { useIonActionSheet, useIonRouter } from '@ionic/react'
import { useMessageToast } from '../../components/useMessageToast'
import { useNamePrompt } from '../../components/useNamePrompt'
import { COMMON_COPY } from '../../copy/common'
import { createItem } from '../../data/itemsRepo'
import { createSetFromEntries } from '../../data/setsRepo'
import { findItemByName } from '../../domain/itemNames'
import { setEntriesFromList } from '../../domain/setEntries'
import type { Item, ListEntry, Records } from '../../domain/types'
import { itemPath, setPath } from '../../navigation/paths'
import { ITEMS_COPY } from './copy'

export function useAddMenu() {
  const [presentActionSheet] = useIonActionSheet()
  const router = useIonRouter()
  const askName = useNamePrompt()
  const toast = useMessageToast()

  async function openItemNamed(items: Item[], name: string) {
    const existing = findItemByName(items, name)

    router.push(itemPath('items', existing?.id ?? (await createItem(name, Date.now()))))

    if (existing) {
      await toast(COMMON_COPY.duplicateName)
    }
  }

  const askItemName = (items: Item[]) =>
    askName({
      header: COMMON_COPY.newItem,
      placeholder: COMMON_COPY.itemName,
      confirmText: COMMON_COPY.add,
      save: (name) => openItemNamed(items, name),
    })

  const askSetName = (header: string, entries: ListEntry[]) =>
    askName({
      header,
      placeholder: COMMON_COPY.setName,
      confirmText: COMMON_COPY.add,
      save: async (name) => router.push(setPath(await createSetFromEntries(name, setEntriesFromList(entries), Date.now()))),
    })

  const fromListButtons = (onList: ListEntry[]) =>
    onList.length > 0 ? [{ text: ITEMS_COPY.setFromList, handler: () => askSetName(ITEMS_COPY.setFromList, onList) }] : []

  return ({ items, entries }: Records) =>
    void presentActionSheet({
      buttons: [
        { text: COMMON_COPY.newItem, handler: () => askItemName(items) },
        { text: ITEMS_COPY.emptySet, handler: () => askSetName(ITEMS_COPY.emptySet, []) },
        ...fromListButtons(entries),
        { text: COMMON_COPY.cancel, role: 'cancel' },
      ],
    })
}
