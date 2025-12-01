```tsx
import React from 'react';
import styled from 'styled-components';

const CapitalAllocationView = () => {
  return (
    <StyledCapitalAllocationView>
      <h1>Capital Allocation Dashboard</h1>
      <p>Welcome to the unified command center for Sovereign Wealth and Venture Capital desks.</p>

      <Section>
        <h2>Sovereign Wealth Desk</h2>
        {/* Add Sovereign Wealth specific components here */}
        <p>Manage sovereign wealth fund allocations and performance.</p>
      </Section>

      <Section>
        <h2>Venture Capital Desk</h2>
        {/* Add Venture Capital specific components here */}
        <p>Track venture capital investments and portfolio companies.</p>
      </Section>
    </StyledCapitalAllocationView>
  );
};

export default CapitalAllocationView;

const StyledCapitalAllocationView = styled.div`
  padding: 20px;
  font-family: sans-serif;
`;

const Section = styled.div`
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 5px;
`;
```