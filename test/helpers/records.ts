import type {
  Amount,
  Item,
  ListEntry,
  MeasuredUnit,
  PackAmount,
  PackMeasure,
  SavedSet,
  Shop,
  Trip,
  TripLine,
} from '../../src/domain/types'

export const CREATED_AT = 1_700_000_000_000

export const ONE_UNIT: Amount = { quantity: 1, unit: 'unit' }

export const amount = (quantity: number, unit: MeasuredUnit = 'unit'): Amount => ({ quantity, unit })

export const packOf = (quantity: number, packSize: number): PackAmount => ({ quantity, unit: 'pack', packSize })

export const measuredPackOf = (quantity: number, packSize: number, packUnit: PackMeasure): PackAmount => ({
  quantity,
  unit: 'pack',
  packSize,
  packUnit,
})

export const item = (fields: Partial<Item> & Pick<Item, 'id' | 'name'>): Item => ({
  createdAt: CREATED_AT,
  ...fields,
})

export const entry = (fields: Partial<ListEntry> & Pick<ListEntry, 'id' | 'itemId'>): ListEntry => ({
  amount: ONE_UNIT,
  state: 'waiting',
  addedAt: CREATED_AT,
  ...fields,
})

export const line = (fields: Partial<TripLine> & Pick<TripLine, 'itemId' | 'name'>): TripLine => ({
  amount: ONE_UNIT,
  state: 'taken',
  ...fields,
})

export const trip = (fields: Partial<Trip> & Pick<Trip, 'id' | 'finishedAt'>): Trip => ({
  startedAt: fields.finishedAt,
  receiptPhotoIds: [],
  lines: [],
  ...fields,
})

export const savedSet = (fields: Partial<SavedSet> & Pick<SavedSet, 'id' | 'name'>): SavedSet => ({
  entries: [],
  createdAt: CREATED_AT,
  ...fields,
})

export const shop = (fields: Partial<Shop> & Pick<Shop, 'id' | 'name'>): Shop => ({
  createdAt: CREATED_AT,
  ...fields,
})
