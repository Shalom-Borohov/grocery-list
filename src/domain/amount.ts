import {
  type Amount,
  isPackSize,
  isPackSizeOf,
  isQuantity,
  type Item,
  type MeasuredUnit,
  type PackAmount,
  SMALLEST_PACK_SIZE,
  type Unit,
} from './types'

const PLAIN_QUANTITY = 1

const UNIT_STEPS: Record<Unit, number> = { unit: 1, pack: 1, kilogram: 0.5, gram: 100, liter: 1, milliliter: 100 }

const UNIT_STARTS: Record<Unit, Amount> = {
  unit: { quantity: 1, unit: 'unit' },
  pack: { quantity: 1, unit: 'pack', packSize: SMALLEST_PACK_SIZE },
  kilogram: { quantity: 1, unit: 'kilogram' },
  gram: { quantity: 100, unit: 'gram' },
  liter: { quantity: 1, unit: 'liter' },
  milliliter: { quantity: 100, unit: 'milliliter' },
}

export const QUANTITY_FRACTION_DIGITS = 3

const QUANTITY_PRECISION = 10 ** QUANTITY_FRACTION_DIGITS

const FRACTION_UNITS: ReadonlySet<Unit> = new Set(['kilogram', 'liter'])

const WHOLE_TEXT_PATTERN = /^\d+$/

const FRACTION_TEXT_PATTERN = new RegExp(
  `^(\\d+([.,]\\d{0,${QUANTITY_FRACTION_DIGITS}})?|[.,]\\d{1,${QUANTITY_FRACTION_DIGITS}})$`,
)

const DECIMAL_COMMA = ','

const DECIMAL_POINT = '.'

export const INVALID_AMOUNT = 'invalid'

export type ParsedNumber = number | undefined | typeof INVALID_AMOUNT

const roundQuantity = (quantity: number) => Math.round(quantity * QUANTITY_PRECISION) / QUANTITY_PRECISION

export type StepDirection = 1 | -1

const steppedQuantity = ({ quantity, unit }: Amount, direction: StepDirection) =>
  roundQuantity(quantity + direction * UNIT_STEPS[unit])

const canStep = (amount: Amount, direction: StepDirection) => isQuantity(steppedQuantity(amount, direction))

export function stepAmount(amount: Amount, direction: StepDirection): Amount {
  return canStep(amount, direction) ? { ...amount, quantity: steppedQuantity(amount, direction) } : amount
}

export const canStepDown = (amount: Amount) => canStep(amount, -1)

export const canStepUp = (amount: Amount) => canStep(amount, 1)

const PIECES = 'unit'

export const packSizeUnit = ({ packUnit }: PackAmount): MeasuredUnit => packUnit ?? PIECES

const steppedPack = (pack: PackAmount, direction: StepDirection): PackAmount => ({
  ...pack,
  packSize: roundQuantity(pack.packSize + direction * UNIT_STEPS[packSizeUnit(pack)]),
})

export const canStepPackSize = (pack: PackAmount, direction: StepDirection) => isPackSizeOf(steppedPack(pack, direction))

export function stepPackSize(pack: PackAmount, direction: StepDirection): PackAmount {
  return canStepPackSize(pack, direction) ? steppedPack(pack, direction) : pack
}

export function withPackUnit(pack: PackAmount, unit: MeasuredUnit): PackAmount {
  if (packSizeUnit(pack) === unit) {
    return pack
  }

  const { quantity } = pack

  return unit === PIECES
    ? { quantity, unit: 'pack', packSize: SMALLEST_PACK_SIZE }
    : { quantity, unit: 'pack', packSize: UNIT_STARTS[unit].quantity, packUnit: unit }
}

export const allowsFraction = (unit: Unit) => FRACTION_UNITS.has(unit)

function parseNumberText(text: string, pattern: RegExp, isAllowed: (parsed: number) => boolean): ParsedNumber {
  const trimmed = text.trim()

  if (!trimmed) {
    return undefined
  }

  if (!pattern.test(trimmed)) {
    return INVALID_AMOUNT
  }

  const parsed = Number(trimmed.replace(DECIMAL_COMMA, DECIMAL_POINT))

  return isAllowed(parsed) ? parsed : INVALID_AMOUNT
}

export const parseQuantityText = (text: string, unit: Unit) =>
  parseNumberText(text, allowsFraction(unit) ? FRACTION_TEXT_PATTERN : WHOLE_TEXT_PATTERN, isQuantity)

export const parsePackSizeText = (text: string, unit: MeasuredUnit) =>
  unit === PIECES ? parseNumberText(text, WHOLE_TEXT_PATTERN, isPackSize) : parseQuantityText(text, unit)

export const withUnit = (amount: Amount, unit: Unit): Amount => (amount.unit === unit ? amount : UNIT_STARTS[unit])

export const DEFAULT_AMOUNT: Amount = { quantity: PLAIN_QUANTITY, unit: 'unit' }

export const amountForNewEntry = (item: Item) => item.usualAmount ?? DEFAULT_AMOUNT

export const isPlainAmount = ({ quantity, unit }: Amount) => quantity === PLAIN_QUANTITY && unit === 'unit'
