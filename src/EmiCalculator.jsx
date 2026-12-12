import { useState } from "react";
import { calculateEmi, validate, LIMITS, inr } from "./emi.js";

// One input = number box + slider, sharing the same value and error message.
function Field({ id, label, suffix, value, onChange, error, slider }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className={`box ${error ? "has-error" : ""}`}>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
        />
        <span>{suffix}</span>
      </div>
      <input
        className="slider"
        type="range"
        aria-label={`${label} slider`}
        {...slider}
        value={error ? slider.min : value}
        onChange={(e) => onChange(e.target.value)}
      />
      <p id={`${id}-err`} className="error" role="alert">
        {error}
      </p>
    </div>
  );
}

export default function EmiCalculator() {
  const [amount, setAmount] = useState("500000");
  const [rate, setRate] = useState("9.5");
  const [tenure, setTenure] = useState("5");
  const [unit, setUnit] = useState("years");

  const errors = {
    amount: validate("amount", amount),
    rate: validate("rate", rate),
    tenure: validate("tenure", tenure, unit),
  };
  const isValid = !errors.amount && !errors.rate && !errors.tenure;

  const months = unit === "years" ? Number(tenure) * 12 : Number(tenure);
  const result = isValid ? calculateEmi(Number(amount), Number(rate), months) : null;

  const interestShare = result ? (result.totalInterest / result.totalPayment) * 100 : 0;

  // Switching unit converts the number so the loan itself doesn't change.
  function switchUnit(next) {
    if (next === unit) return;
    const n = Number(tenure);
    if (!Number.isNaN(n)) {
      setTenure(String(next === "months" ? n * 12 : Math.max(1, Math.round(n / 12))));
    }
    setUnit(next);
  }

  const tenureSlider =
    unit === "years"
      ? { min: 1, max: 30, step: 1 }
      : { min: 1, max: 360, step: 1 };

  return (
    <section className="calc">
      <div className="card inputs">
        <Field
          id="amount"
          label="Loan amount"
          suffix="₹"
          value={amount}
          onChange={setAmount}
          error={errors.amount}
          slider={{ min: LIMITS.amount.min, max: 20000000, step: LIMITS.amount.step }}
        />
        <Field
          id="rate"
          label="Interest rate (per year)"
          suffix="%"
          value={rate}
          onChange={setRate}
          error={errors.rate}
          slider={{ min: LIMITS.rate.min, max: LIMITS.rate.max, step: LIMITS.rate.step }}
        />
        <Field
          id="tenure"
          label="Tenure"
          suffix={unit}
          value={tenure}
          onChange={setTenure}
          error={errors.tenure}
          slider={tenureSlider}
        />
        <div className="toggle" role="group" aria-label="Tenure unit">
          {["years", "months"].map((u) => (
            <button
              key={u}
              type="button"
              className={unit === u ? "on" : ""}
              aria-pressed={unit === u}
              onClick={() => switchUnit(u)}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <div className="card result" aria-live="polite">
        {result ? (
          <>
            <p className="label">Monthly EMI</p>
            <p className="emi">{inr(result.emi)}</p>

            <div
              className="split"
              role="img"
              aria-label={`${interestShare.toFixed(0)}% of what you repay is interest`}
            >
              <span style={{ width: `${100 - interestShare}%` }} />
              <span style={{ width: `${interestShare}%` }} />
            </div>

            <dl>
              <div>
                <dt><i className="dot principal" /> Principal</dt>
                <dd>{inr(Number(amount))}</dd>
              </div>
              <div>
                <dt><i className="dot interest" /> Total interest</dt>
                <dd>{inr(result.totalInterest)}</dd>
              </div>
              <div className="total">
                <dt>Total payment</dt>
                <dd>{inr(result.totalPayment)}</dd>
              </div>
            </dl>
          </>
        ) : (
          <div className="empty">
            <p className="label">Monthly EMI</p>
            <p className="emi dim">—</p>
            <p>Fix the highlighted fields to see your EMI.</p>
          </div>
        )}
      </div>
    </section>
  );
}
