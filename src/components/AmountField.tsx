import { UNIT_LABELS, quantityErrorText, quantityInputText } from '../copy/amountCopy'
import { COMMON_COPY } from '../copy/common'
import { allowsFraction, canStepDown, canStepUp, parseQuantityText, stepAmount, withUnit } from '../domain/amount'
import { type Amount, UNITS } from '../domain/types'
import './AmountField.css'
import { ChoiceGroup } from './ChoiceGroup'
import { PackSizeField } from './PackSizeField'
import { Stepper } from './Stepper'

type AmountFieldProps = {
  label: string
  amount: Amount
  onChange: (amount: Amount) => void
}

export function AmountField({ label, amount, onChange }: AmountFieldProps) {
  return (
    <fieldset className="amount-field">
      <legend className="amount-field-label">{label}</legend>
      <Stepper
        key={amount.unit}
        label={label}
        valueText={quantityInputText(amount.quantity)}
        inputMode={allowsFraction(amount.unit) ? 'decimal' : 'numeric'}
        errorText={quantityErrorText(amount.unit)}
        lessLabel={COMMON_COPY.less}
        moreLabel={COMMON_COPY.more}
        canStepDown={canStepDown(amount)}
        canStepUp={canStepUp(amount)}
        parse={(text) => parseQuantityText(text, amount.unit)}
        onStep={(direction) => onChange(stepAmount(amount, direction))}
        onType={(quantity) => onChange({ ...amount, quantity })}
      />
      <ChoiceGroup
        className="segmented"
        label={COMMON_COPY.unit}
        choices={UNITS}
        chosen={amount.unit}
        labelOf={(unit) => UNIT_LABELS[unit]}
        onChoose={(unit) => onChange(withUnit(amount, unit))}
      />
      {amount.unit === 'pack' && <PackSizeField pack={amount} onChange={onChange} />}
    </fieldset>
  )
}
