import type { ChangeEvent } from 'react'

interface NumberFieldProps {
  id: string
  label: string
  value: number
  onChange: (value: number) => void
  prefix?: string
  suffix?: string
  min?: number
  max?: number
  step?: number
  helperText?: string
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  max,
  step = 1,
  helperText,
}: NumberFieldProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const parsed = Number(event.target.value)
    onChange(Number.isFinite(parsed) ? parsed : 0)
  }

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__input-wrap">
        {prefix ? <span className="field__affix">{prefix}</span> : null}
        <input
          id={id}
          type="number"
          className="field__input"
          value={value}
          onChange={handleChange}
          min={min}
          max={max}
          step={step}
        />
        {suffix ? <span className="field__affix">{suffix}</span> : null}
      </div>
      {helperText ? <span className="field__helper">{helperText}</span> : null}
    </div>
  )
}
