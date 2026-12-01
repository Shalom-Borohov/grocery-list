import { parse } from 'valibot'
import { type Shop, shopSchema } from '../domain/types'
import { db } from './db'
import { existing } from './errors'

type ShopChanges = Partial<Pick<Shop, 'name' | 'note'>>

export async function createShop(name: string, now: number) {
  const shop = parse(shopSchema, { id: crypto.randomUUID(), name, createdAt: now })

  await db.shops.add(shop)

  return shop.id
}

export const updateShop = (shopId: string, changes: ShopChanges) =>
  db.transaction('rw', db.shops, async () => {
    await db.shops.put(parse(shopSchema, { ...existing(await db.shops.get(shopId), 'shop', shopId), ...changes }))
  })

export const deleteShop = (shopId: string) => db.shops.delete(shopId)
