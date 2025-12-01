```tsx
import React from 'react';

interface PaymentRailSelectorProps {
  recommendedRail: string;
  isOverrideAllowed: boolean;
  onRailChange?: (rail: string) => void;
}

const PaymentRailSelector: React.FC<PaymentRailSelectorProps> = ({
  recommendedRail,
  isOverrideAllowed,
  onRailChange,
}) => {
  const handleRailChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    if (onRailChange) {
      onRailChange(event.target.value);
    }
  };

  return (
    <div>
      <label htmlFor="paymentRail">Payment Rail:</label>
      {isOverrideAllowed ? (
        <select id="paymentRail" value={recommendedRail} onChange={handleRailChange}>
          <option value="SEPA">SEPA</option>
          <option value="Fedwire">Fedwire</option>
          <option value="ACH">ACH</option>
          <option value="FasterPayments">Faster Payments</option>
          {/* Add more payment rails as needed */}
        </select>
      ) : (
        <span>{recommendedRail} (Recommended)</span>
      )}
    </div>
  );
};

export default PaymentRailSelector;
```