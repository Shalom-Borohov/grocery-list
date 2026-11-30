const PRICE_TEXT_PATTERN = /^\d+([.,]\d{1,2})?$/

const PRICE_AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/

const PRICE_BEING_TYPED_PATTERN = /^\d+[.,]$/

const DECIMAL_COMMA = ','

const DECIMAL_POINT = '.'

const MAXIMUM_PRICE = 100_000

const AGOROT_IN_SHEKEL = 100

export const toAgorot = (amount: number) => Math.round(amount * AGOROT_IN_SHEKEL) / AGOROT_IN_SHEKEL

const NO_CHANGE = 0

export function priceChange(price: number | undefined, lastPrice: number | undefined) {
  if (price === undefined || lastPrice === undefined) {
    return undefined
  }

  const change = toAgorot(price - lastPrice)

  return change === NO_CHANGE ? undefined : change
}

export const INVALID_PRICE = 'invalid'

type ParsedPrice = number | undefined | typeof INVALID_PRICE

export const isPriceBeingTyped = (text: string) => PRICE_BEING_TYPED_PATTERN.test(text.trim())

export const isPriceAmount =(price: number) => price <= MAXIMUM_PRICE && PRICE_AMOUNT_PATTERN.test(String(price))

export function parsePriceText(text: string): ParsedPrice {
  const trimmed = text.trim()

  if (!trimmed) {
    return undefined
  }

  if (!PRICE_TEXT_PATTERN.test(trimmed)) {
    return INVALID_PRICE
  }

  const price = Number(trimmed.replace(DECIMAL_COMMA, DECIMAL_POINT))

  return price <= MAXIMUM_PRICE ? price : INVALID_PRICE
}
