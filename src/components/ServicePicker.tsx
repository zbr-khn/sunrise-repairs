import { AirVent, Flame, Refrigerator, WashingMachine, Check } from 'lucide-react';
import type { Service } from '../types/booking';
import { formatCurrency } from '../utils/formatters';

interface ServicePickerProps {
  services: Service[];
  currency: string;
  selectedServiceId: string | null;
  isLoadingInitial: boolean;
  error?: string;
  onSelect: (serviceId: string) => void;
  firstInputRef?: React.RefObject<HTMLInputElement | null>;
}

function renderServiceIcon(serviceId: string) {
  switch (serviceId) {
    case 'ac':
      return <AirVent size={20} strokeWidth={1.75} aria-hidden="true" />;
    case 'fridge':
      return <Refrigerator size={20} strokeWidth={1.75} aria-hidden="true" />;
    case 'wm':
      return <WashingMachine size={20} strokeWidth={1.75} aria-hidden="true" />;
    case 'geyser':
      return <Flame size={20} strokeWidth={1.75} aria-hidden="true" />;
    default:
      return <AirVent size={20} strokeWidth={1.75} aria-hidden="true" />;
  }
}

export function ServicePicker({
  services,
  currency,
  selectedServiceId,
  isLoadingInitial,
  error,
  onSelect,
  firstInputRef,
}: ServicePickerProps) {
  return (
    <section className="form-section" aria-labelledby="service-heading">
      <div className="section-head">
        <h2 id="service-heading" className="section-title">
          Choose a service
        </h2>
        <p className="section-hint">Standard repair rate shown; visit fee added once.</p>
      </div>

      {isLoadingInitial ? (
        <div
          className="service-grid"
          aria-busy="true"
          aria-label="Loading repair services"
        >
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="skeleton-card skeleton-card--service" aria-hidden="true" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="inline-notice inline-notice--muted">
          <p>Service prices will appear once the slot schedule finishes loading.</p>
        </div>
      ) : (
        <fieldset
          aria-describedby={error ? 'service-error' : undefined}
          aria-invalid={error ? true : undefined}
        >
          <legend className="sr-only">Appliance repair service</legend>
          <div className="service-grid">
            {services.map((service, index) => {
              const checked = selectedServiceId === service.id;
              return (
                <div key={service.id} className="choice-wrap">
                  <input
                    ref={index === 0 ? firstInputRef : undefined}
                    className="choice-input sr-only"
                    type="radio"
                    id={`service-${service.id}`}
                    name="repair-service"
                    value={service.id}
                    checked={checked}
                    onChange={() => onSelect(service.id)}
                  />
                  <label
                    htmlFor={`service-${service.id}`}
                    className={`service-card${checked ? ' is-selected' : ''}`}
                  >
                    <span className="service-card__icon">
                      {renderServiceIcon(service.id)}
                    </span>
                    <span className="service-card__body">
                      <span className="service-card__name">{service.name}</span>
                      <span className="service-card__price tabular">
                        {formatCurrency(service.price, currency)}
                      </span>
                    </span>
                    <span className="service-card__check" aria-hidden="true">
                      {checked ? <Check size={14} strokeWidth={2.5} /> : null}
                    </span>
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>
      )}

      {error ? (
        <p id="service-error" className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
