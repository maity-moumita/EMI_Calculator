// EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
// P = principal, r = monthly rate (annual % / 12 / 100), n = number of months

export function calculateEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);

  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

// Allowed ranges. Change them here and the UI follows.
export const LIMITS = {
  amount: { min: 10000, max: 100000000, step: 10000, label: "Loan amount" },
  rate: { min: 1, max: 30, step: 0.1, label: "Interest rate" },
  tenure: { min: 1, max: 30, step: 1, label: "Tenure" },
};

// Returns an error message, or "" when the value is valid.
export function validate(field, raw, unit = "years") {
  if (raw === "" || raw === null) return "Enter a value.";
  const value = Number(raw);
  if (Number.isNaN(value)) return "Enter a number.";

  let { min, max } = LIMITS[field];
  if (field === "tenure" && unit === "months") {
    min = 1;
    max = 360;
  }
  if (value < min) return `Must be at least ${format(min, field, unit)}.`;
  if (value > max) return `Must be at most ${format(max, field, unit)}.`;
  if (field === "tenure" && !Number.isInteger(value)) return "Use a whole number.";
  return "";
}

function format(n, field, unit) {
  if (field === "amount") return inr(n);
  if (field === "rate") return `${n}%`;
  return `${n} ${unit}`;
}

export const inr = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
