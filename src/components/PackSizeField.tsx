import { AMOUNT_COPY, UNIT_LABELS, packSizeErrorText, quantityInputText } from '../copy/amountCopy'
import {
  allowsFraction,
  canStepPackSize,
  packSizeUnit,
  parsePackSizeText,
  stepPackSize,
  withPackUnit,
} from '../domain/amount'
import { type Amount, MEASURED_UNITS, type PackAmount } from '../domain/types'
import { ChoiceGroup } from './ChoiceGroup'
import { Stepper } from './Stepper'

type PackSizeFieldProps = {
  pack: PackAmount
  onChange: (amount: Amount) => void
}

export function PackSizeField({ pack, onChange }: PackSizeFieldProps) {
  const unit = packSizeUnit(pack)

  return (
    <fieldset className="amount-field">
      <legend className="amount-field-label">{AMOUNT_COPY.packSize}</legend>
      <Stepper
        key={unit}
        label={AMOUNT_COPY.packSize}
        valueText={quantityInputText(pack.packSize)}
        inputMode={allowsFraction(unit) ? 'decimal' : 'numeric'}
        errorText={packSizeErrorText(unit)}
        lessLabel={AMOUNT_COPY.fewerInPack}
        moreLabel={AMOUNT_COPY.moreInPack}
        canStepDown={canStepPackSize(pack, -1)}
        canStepUp={canStepPackSize(pack, 1)}
        parse={(text) => parsePackSizeText(text, unit)}
        onStep={(direction) => onChange(stepPackSize(pack, direction))}
        onType={(packSize) => onChange({ ...pack, packSize })}
      />
      <ChoiceGroup
        className="segmented"
        label={AMOUNT_COPY.packUnit}
        choices={MEASURED_UNITS}
        chosen={unit}
        labelOf={(choice) => (
          <>
            {UNIT_LABELS[choice]}{' '}
            <span className="visually-hidden">{AMOUNT_COPY.inPackSpoken}</span>
          </>
        )}
        onChoose={(choice) => onChange(withPackUnit(pack, choice))}
      />
    </fieldset>
  )
}
