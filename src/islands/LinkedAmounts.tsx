import { useId, useState } from "react";
import "../styles/linked-amounts.css";

const prices = { buy: 1234567, sell: 1201234 };
const wallet = 250000;
const holding = 4321;
const credits = (value: number) =>
  `${new Intl.NumberFormat("en-US").format(value)} credits`;
const quantity = (units: number) => (units / 10000).toFixed(4);

export default function LinkedAmounts() {
  const id = useId();
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const [source, setSource] = useState<"credits" | "quantity">("credits");
  const [raw, setRaw] = useState("100000");
  const price = prices[mode];
  const normalized = raw.replace(",", ".");
  const valid =
    source === "credits"
      ? /^\d{1,9}$/.test(raw)
      : /^\d{1,5}([.,]\d{0,4})?$/.test(raw);
  // Integer ten-thousandths keep the displayed quantity and quote consistent.
  const units = valid
    ? source === "quantity"
      ? Math.round(Number(normalized) * 10000)
      : Math.floor((Number(raw) * 10000) / price)
    : 0;
  const amount =
    mode === "buy"
      ? Math.ceil((units * price) / 10000)
      : Math.floor((units * price) / 10000);
  const maxUnits =
    mode === "buy" ? Math.floor((wallet * 10000) / price) : holding;
  const error = !raw
    ? "Enter an amount in either field."
    : !valid
      ? "Use whole credits or up to four decimal places for units."
      : units < 1
        ? "The minimum quantity is 0.0001 units."
        : units > maxUnits ||
            (source === "credits" && mode === "buy" && Number(raw) > wallet)
          ? mode === "buy"
            ? "This amount exceeds the sample wallet balance."
            : "This amount exceeds the sample unit balance."
          : "";

  function edit(field: "credits" | "quantity", value: string) {
    setSource(field);
    setRaw(value);
  }

  return (
    <div className="demo-layout linked-amounts">
      <p className="field-help">
        Fictional prices and balances. Edit either amount to see the conversion.
      </p>
      <div
        className="amount-actions"
        role="group"
        aria-label="Transaction type"
      >
        {(["buy", "sell"] as const).map((value) => (
          <button
            key={value}
            className={`btn ${mode === value ? "primary" : "ghost"}`}
            aria-pressed={mode === value}
            onClick={() => setMode(value)}
          >
            {value === "buy" ? "Buy units" : "Sell units"}
          </button>
        ))}
      </div>
      <dl className="amount-facts">
        <div>
          <dt>Sample price / unit</dt>
          <dd>{credits(price)}</dd>
        </div>
        <div>
          <dt>{mode === "buy" ? "Sample wallet" : "Sample unit balance"}</dt>
          <dd>
            {mode === "buy" ? credits(wallet) : `${quantity(holding)} units`}
          </dd>
        </div>
      </dl>
      <div className="amount-fields">
        <label htmlFor={`${id}-credits`}>
          Credits
          <input
            id={`${id}-credits`}
            inputMode="numeric"
            autoComplete="off"
            maxLength={12}
            value={
              source === "credits" ? raw : valid && raw ? String(amount) : ""
            }
            onChange={(event) => edit("credits", event.target.value)}
            aria-invalid={!!error}
            aria-describedby={`${id}-help ${id}-status`}
          />
        </label>
        <label htmlFor={`${id}-quantity`}>
          Units
          <input
            id={`${id}-quantity`}
            inputMode="decimal"
            autoComplete="off"
            maxLength={12}
            value={
              source === "quantity" ? raw : valid && raw ? quantity(units) : ""
            }
            onChange={(event) => edit("quantity", event.target.value)}
            aria-invalid={!!error}
            aria-describedby={`${id}-help ${id}-status`}
          />
        </label>
      </div>
      <p id={`${id}-help`} className="field-help">
        Use whole credits and up to four decimal places for units (comma or
        dot). Minimum: 0.0001 units.
      </p>
      <div className="amount-actions">
        <button
          className="btn ghost"
          onClick={() => edit("quantity", quantity(maxUnits))}
        >
          {mode === "buy" ? "Use maximum" : "Sell all"}
        </button>
        <button
          className="btn ghost"
          onClick={() => {
            setMode("buy");
            edit("credits", "100000");
          }}
        >
          Reset
        </button>
      </div>
      <div className="amount-result" role="status" id={`${id}-status`}>
        {error ? (
          <p>{error}</p>
        ) : (
          <>
            <p>
              {mode === "buy" ? "You would pay" : "You would receive"}{" "}
              <strong>{credits(amount)}</strong>{" "}
              {mode === "buy" ? "for" : "from"}{" "}
              <strong>{quantity(units)} units</strong>.
            </p>
            <p className="field-help">
              {mode === "buy" ? "Payment rounds up" : "Proceeds round down"} to
              whole credits.{" "}
              {source === "credits"
                ? "Units round down to four decimal places; the quote uses that quantity."
                : "The quote uses the unit quantity you entered."}
            </p>
            {source === "credits" && (
              <p className="field-help">
                Difference from entered credits: {credits(Number(raw) - amount)}
                .
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
