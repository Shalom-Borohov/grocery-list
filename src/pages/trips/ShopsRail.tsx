import { useId, useState } from 'react'
import '../../components/cardRail.css'
import { PlusIcon } from '../../components/icons'
import { holdKeyboard } from '../../components/keyboardHold'
import { useNamePrompt } from '../../components/useNamePrompt'
import { COMMON_COPY } from '../../copy/common'
import { createShop } from '../../data/shopsRepo'
import { compareNames } from '../../domain/itemNames'
import type { Shop } from '../../domain/types'
import { TRIPS_COPY } from './copy'
import { ShopSheet } from './ShopSheet'

function ShopCard({ shop, onOpen }: { shop: Shop; onOpen: () => void }) {
  const nameId = useId()
  const noteId = useId()

  return (
    <button
      type="button"
      className="rail-card"
      aria-labelledby={nameId}
      aria-describedby={shop.note && noteId}
      onClick={onOpen}
    >
      <span id={nameId} className="rail-card-name" dir="auto">
        {shop.name}
      </span>
      {shop.note && (
        <span id={noteId} className="rail-card-detail" dir="auto">
          {shop.note}
        </span>
      )}
    </button>
  )
}

export function ShopsRail({ shops }: { shops: Shop[] }) {
  const headingId = useId()
  const askName = useNamePrompt()
  const [openShopId, setOpenShopId] = useState<string>()
  const hasShops = shops.length > 0

  const addShop = () =>
    askName({
      header: TRIPS_COPY.newShop,
      placeholder: TRIPS_COPY.shopName,
      confirmText: COMMON_COPY.add,
      save: async (name) => {
        holdKeyboard()
        setOpenShopId(await createShop(name, Date.now()))
      },
    })

  return (
    <>
      {hasShops && (
        <h2 id={headingId} className="section-heading">
          {TRIPS_COPY.shops}
        </h2>
      )}
      <ul className="card-rail shops-rail" aria-labelledby={hasShops ? headingId : undefined}>
        {shops
          .toSorted((first, second) => compareNames(first.name, second.name))
          .map((shop) => (
            <li key={shop.id}>
              <ShopCard shop={shop} onOpen={() => setOpenShopId(shop.id)} />
            </li>
          ))}
        <li>
          <button type="button" className="rail-card is-add" onClick={addShop}>
            <PlusIcon />
            {TRIPS_COPY.newShop}
          </button>
        </li>
      </ul>
      <ShopSheet shop={shops.find(({ id }) => id === openShopId)} onClose={() => setOpenShopId(undefined)} />
    </>
  )
}
