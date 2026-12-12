import EmiCalculator from "./EmiCalculator.jsx";

export default function App() {
  return (
    <main className="page">
      <header className="hero">
        <h1>Know your monthly payment before you borrow.</h1>
        <p>Set the amount, rate and tenure. The EMI and total interest update as you type.</p>
      </header>
      <EmiCalculator />
    </main>
  );
}
