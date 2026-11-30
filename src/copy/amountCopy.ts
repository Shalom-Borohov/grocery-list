import { allowsFraction, isPlainAmount, QUANTITY_FRACTION_DIGITS } from '../domain/amount'
import {
  type Amount,
  LARGEST_PACK_SIZE,
  LARGEST_QUANTITY,
  type MeasuredUnit,
  SMALLEST_PACK_SIZE,
  type Unit,
} from '../domain/types'
import { SINGLE } from './common'

const LARGEST_QUANTITY_TEXT = LARGEST_QUANTITY.toLocaleString('he-IL')

export const UNIT_LABELS: Record<Unit, string> = {
  unit: 'יח׳',
  pack: 'אריזה',
  kilogram: 'ק״ג',
  gram: 'גרם',
  liter: 'ליטר',
  milliliter: 'מ״ל',
}

export const AMOUNT_COPY = {
  packSize: 'כמה באריזה',
  packUnit: 'יחידה באריזה',
  inPackSpoken: 'באריזה',
  fewerInPack: 'פחות באריזה',
  moreInPack: 'יותר באריזה',
  wholeQuantityError: `מספר שלם מ־1 עד ${LARGEST_QUANTITY_TEXT}`,
  fractionQuantityError: `מספר גדול מ־0 עד ${LARGEST_QUANTITY_TEXT}, עד ${QUANTITY_FRACTION_DIGITS} ספרות אחרי הנקודה`,
  packSizeError: `מספר שלם מ־${SMALLEST_PACK_SIZE} עד ${LARGEST_PACK_SIZE}`,
  packColumn: (packSizeText: string) => `${UNIT_LABELS.pack} ×${packSizeText}`,
  measuredPackColumn: (packSizeText: string) => `×${packSizeText}`,
  packsSpoken: (quantityText: string, quantity: number, packSizeText: string) =>
    `${quantityText} ${quantity === SINGLE ? UNIT_LABELS.pack : 'אריזות'} של ${packSizeText}`,
} as const

export const quantityErrorText = (unit: Unit) =>
  allowsFraction(unit) ? AMOUNT_COPY.fractionQuantityError : AMOUNT_COPY.wholeQuantityError

export const packSizeErrorText = (unit: MeasuredUnit) =>
  unit === 'unit' ? AMOUNT_COPY.packSizeError : quantityErrorText(unit)

const QUANTITY_FORMAT = new Intl.NumberFormat('he-IL', { maximumFractionDigits: QUANTITY_FRACTION_DIGITS })

export const quantityText = (quantity: number) => QUANTITY_FORMAT.format(quantity)

const QUANTITY_INPUT_FORMAT = new Intl.NumberFormat('he-IL', {
  maximumFractionDigits: QUANTITY_FRACTION_DIGITS,
  useGrouping: false,
})

export const quantityInputText = (quantity: number) => QUANTITY_INPUT_FORMAT.format(quantity)

type AmountParts = { numeral: string; unitLabel: string | undefined; spokenUnlikeShown?: string }

const measuredUnitLabel = (unit: MeasuredUnit) => (unit === 'unit' ? undefined : UNIT_LABELS[unit])

export function amountParts(amount: Amount): AmountParts | undefined {
  if (isPlainAmount(amount)) {
    return undefined
  }

  const numeral = quantityText(amount.quantity)

  if (amount.unit === 'pack') {
    const packSizeText = [quantityText(amount.packSize), amount.packUnit && UNIT_LABELS[amount.packUnit]]
      .filter(Boolean)
      .join(' ')

    return {
      numeral,
      unitLabel: amount.packUnit ? AMOUNT_COPY.measuredPackColumn(packSizeText) : AMOUNT_COPY.packColumn(packSizeText),
      spokenUnlikeShown: AMOUNT_COPY.packsSpoken(numeral, amount.quantity, packSizeText),
    }
  }

  return { numeral, unitLabel: measuredUnitLabel(amount.unit) }
}

export function amountText(amount: Amount) {
  const parts = amountParts(amount)

  return parts && (parts.spokenUnlikeShown ?? [parts.numeral, parts.unitLabel].filter(Boolean).join(' '))
}
