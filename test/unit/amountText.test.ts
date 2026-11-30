import { describe, expect, it } from 'vitest'
import { INVALID_AMOUNT, parsePackSizeText, parseQuantityText } from '../../src/domain/amount'

describe('typed quantity', () => {
  it('reads whole numbers in יח׳, גרם and אריזה', () => {
    expect(parseQuantityText('250', 'gram')).toBe(250)
    expect(parseQuantityText(' 3 ', 'unit')).toBe(3)
    expect(parseQuantityText('2', 'pack')).toBe(2)
  })

  it('reads whole numbers in מ״ל, and calls a fraction there invalid', () => {
    expect(parseQuantityText('750', 'milliliter')).toBe(750)
    expect(parseQuantityText('0.5', 'milliliter')).toBe(INVALID_AMOUNT)
  })

  it('calls a fraction invalid where only whole numbers go', () => {
    expect(parseQuantityText('1.5', 'unit')).toBe(INVALID_AMOUNT)
    expect(parseQuantityText('250,5', 'gram')).toBe(INVALID_AMOUNT)
    expect(parseQuantityText('1.', 'pack')).toBe(INVALID_AMOUNT)
  })

  it('reads up to three decimals in ק״ג and ליטר, with a point or a comma', () => {
    expect(parseQuantityText('1.2', 'kilogram')).toBe(1.2)
    expect(parseQuantityText('1,2', 'kilogram')).toBe(1.2)
    expect(parseQuantityText('0.75', 'liter')).toBe(0.75)
    expect(parseQuantityText('0.125', 'kilogram')).toBe(0.125)
    expect(parseQuantityText('1.2345', 'kilogram')).toBe(INVALID_AMOUNT)
  })

  it('reads a number still being typed, with its point at the end', () => {
    expect(parseQuantityText('1.', 'liter')).toBe(1)
    expect(parseQuantityText('1,', 'kilogram')).toBe(1)
  })

  it('reads blank text as nothing typed yet', () => {
    expect(parseQuantityText('', 'gram')).toBeUndefined()
    expect(parseQuantityText('  ', 'kilogram')).toBeUndefined()
  })

  it('calls zero, letters, signs and more than ten thousand invalid', () => {
    expect(parseQuantityText('0', 'unit')).toBe(INVALID_AMOUNT)
    expect(parseQuantityText('0.000', 'kilogram')).toBe(INVALID_AMOUNT)
    expect(parseQuantityText('abc', 'unit')).toBe(INVALID_AMOUNT)
    expect(parseQuantityText('-2', 'unit')).toBe(INVALID_AMOUNT)
    expect(parseQuantityText('.', 'liter')).toBe(INVALID_AMOUNT)
    expect(parseQuantityText('10000', 'gram')).toBe(10_000)
    expect(parseQuantityText('10001', 'gram')).toBe(INVALID_AMOUNT)
  })
})

describe('typed pack size', () => {
  it('reads a whole number from 2 to 99', () => {
    expect(parsePackSizeText('2', 'unit')).toBe(2)
    expect(parsePackSizeText(' 24 ', 'unit')).toBe(24)
    expect(parsePackSizeText('99', 'unit')).toBe(99)
  })

  it('reads blank text as nothing typed yet', () => {
    expect(parsePackSizeText('', 'unit')).toBeUndefined()
    expect(parsePackSizeText('', 'gram')).toBeUndefined()
  })

  it('calls anything outside 2 to 99, or not whole, invalid', () => {
    expect(parsePackSizeText('1', 'unit')).toBe(INVALID_AMOUNT)
    expect(parsePackSizeText('100', 'unit')).toBe(INVALID_AMOUNT)
    expect(parsePackSizeText('2.5', 'unit')).toBe(INVALID_AMOUNT)
    expect(parsePackSizeText('12,', 'unit')).toBe(INVALID_AMOUNT)
  })

  it('reads a pack in grams or מ״ל as a whole number up to ten thousand', () => {
    expect(parsePackSizeText('500', 'gram')).toBe(500)
    expect(parsePackSizeText('1', 'milliliter')).toBe(1)
    expect(parsePackSizeText('10000', 'gram')).toBe(10_000)
    expect(parsePackSizeText('10001', 'gram')).toBe(INVALID_AMOUNT)
    expect(parsePackSizeText('0.5', 'milliliter')).toBe(INVALID_AMOUNT)
  })

  it('reads a pack in ק״ג or ליטר with up to three decimals', () => {
    expect(parsePackSizeText('1,5', 'liter')).toBe(1.5)
    expect(parsePackSizeText('0.25', 'kilogram')).toBe(0.25)
    expect(parsePackSizeText('0', 'kilogram')).toBe(INVALID_AMOUNT)
  })
})
