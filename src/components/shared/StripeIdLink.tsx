```typescript
import React from 'react';
import { UniversalObjectInspector } from './UniversalObjectInspector'; // Assuming this component exists

interface StripeIdLinkProps {
  id: string;
  type: string;
  children?: React.ReactNode;
}

export const StripeIdLink: React.FC<StripeIdLinkProps> = ({ id, type, children }) => {
  const onClick = (event: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
    event.preventDefault(); // Prevent default link behavior
    UniversalObjectInspector.openInspector({ id, type });
  };

  return (
    <a href={`#`} onClick={onClick}>
      {children ? children : id}
    </a>
  );
};
```