```tsx
import React, { ReactNode } from 'react';
import styled from 'styled-components';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

const StyledCard = styled.div<Pick<CardProps, 'onClick' | 'hoverable'>>`
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24);
  padding: 16px;
  transition: all 0.3s cubic-bezier(.25,.8,.25,1);
  
  ${(props) =>
    props.onClick &&
    `
    cursor: pointer;
  `}

  ${(props) =>
    props.hoverable &&
    `
      &:hover {
        box-shadow: 0 14px 28px rgba(0,0,0,0.25), 0 10px 10px rgba(0,0,0,0.22);
      }
    `}
`;

const Card: React.FC<CardProps> = ({ children, className, onClick, hoverable }) => {
  return (
    <StyledCard className={className} onClick={onClick} hoverable={hoverable}>
      {children}
    </StyledCard>
  );
};

export default Card;
```