import "../styles/numeric-keypad.css";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "±", "0", "⌫"];

export default function NumericKeypad({
  value = "",
  onChange,
  onConfirm,
  disabled = false,
  maxDigits = 3,
}) {
  const hasValidAnswer = /^-?\d+$/.test(value);

  function handleKey(key) {
    if (disabled) return;

    if (key === "⌫") {
      onChange(value.slice(0, -1));
      return;
    }

    if (key === "±") {
      if (value.startsWith("-")) {
        onChange(value.slice(1));
      } else {
        onChange(`-${value}`);
      }

      return;
    }

    const negative = value.startsWith("-");
    const digits = negative ? value.slice(1) : value;

    if (digits.length >= maxDigits && digits !== "0") {
      return;
    }

    const nextDigits = digits === "0" ? key : `${digits}${key}`;

    onChange(`${negative ? "-" : ""}${nextDigits}`);
  }

  function handleConfirm() {
    if (!disabled && hasValidAnswer) {
      onConfirm(Number(value));
    }
  }

  return (
    <div className="numeric-keypad">
      <div className="numeric-keypad-display" aria-live="polite">
        <span className="numeric-keypad-label">Il tuo conteggio</span>

        <strong>{value || "?"}</strong>
      </div>

      <div
        className="numeric-keypad-grid"
        role="group"
        aria-label="Tastierino numerico"
      >
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            disabled={disabled}
            className={[
              "numeric-key",
              key === "±" || key === "⌫" ? "numeric-key--special" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-label={
              key === "⌫"
                ? "Cancella ultima cifra"
                : key === "±"
                  ? "Cambia segno"
                  : key
            }
            onClick={() => handleKey(key)}
          >
            {key}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="numeric-keypad-clear"
        disabled={disabled || value === ""}
        onClick={() => onChange("")}
      >
        Cancella tutto
      </button>

      <button
        type="button"
        className="btn btn-success numeric-keypad-confirm"
        disabled={disabled || !hasValidAnswer}
        onClick={handleConfirm}
      >
        Conferma risposta
      </button>
    </div>
  );
}
