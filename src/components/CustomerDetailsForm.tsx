import type { FormErrors } from '../types/booking';
import { MAX_NAME_LENGTH, MAX_PHONE_INPUT_LENGTH } from '../utils/validation';

interface CustomerDetailsFormProps {
  name: string;
  phone: string;
  errors: FormErrors;
  onNameChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
  phoneInputRef: React.RefObject<HTMLInputElement | null>;
}

export function CustomerDetailsForm({
  name,
  phone,
  errors,
  onNameChange,
  onPhoneChange,
  nameInputRef,
  phoneInputRef,
}: CustomerDetailsFormProps) {
  return (
    <section className="form-section" aria-labelledby="details-heading">
      <div className="section-head">
        <h2 id="details-heading" className="section-title">
          Your details
        </h2>
        <p className="section-hint">
          Used only for this visit confirmation. Do not enter real sensitive data in
          this practice demo.
        </p>
      </div>

      <div className="fields-stack">
        <div className="field">
          <label className="field__label" htmlFor="customer-name">
            Full name
          </label>
          <input
            ref={nameInputRef}
            id="customer-name"
            name="customerName"
            type="text"
            autoComplete="name"
            enterKeyHint="next"
            maxLength={MAX_NAME_LENGTH}
            className={`field__input${errors.name ? ' is-invalid' : ''}`}
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'customer-name-error' : undefined}
          />
          {errors.name ? (
            <p id="customer-name-error" className="field-error" role="alert">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="customer-phone">
            Mobile number
          </label>
          <input
            ref={phoneInputRef}
            id="customer-phone"
            name="customerPhone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            enterKeyHint="done"
            maxLength={MAX_PHONE_INPUT_LENGTH}
            className={`field__input tabular${errors.phone ? ' is-invalid' : ''}`}
            value={phone}
            onChange={(event) => onPhoneChange(event.target.value)}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={
              errors.phone
                ? 'customer-phone-hint customer-phone-error'
                : 'customer-phone-hint'
            }
          />
          <p id="customer-phone-hint" className="field__hint">
            10-digit Indian mobile number (for example, 9 followed by 9 digits).
          </p>
          {errors.phone ? (
            <p id="customer-phone-error" className="field-error" role="alert">
              {errors.phone}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
