```typescript
import React from 'react';
import { Typography, Breadcrumbs, Link, Box } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';

interface PageHeaderProps {
  title: string;
  breadcrumbs?: {
    label: string;
    path: string;
  }[];
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, breadcrumbs }) => {
  const location = useLocation();

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        {title}
      </Typography>

      {breadcrumbs && (
        <Breadcrumbs aria-label="breadcrumb">
          <Link component={RouterLink} to="/" color="inherit">
            Dashboard
          </Link>
          {breadcrumbs.map((breadcrumb, index) => (
            <React.Fragment key={index}>
              {index === breadcrumbs.length - 1 ? (
                <Typography color="text.primary">
                  {breadcrumb.label}
                </Typography>
              ) : (
                <Link
                  component={RouterLink}
                  to={breadcrumb.path}
                  color="inherit"
                >
                  {breadcrumb.label}
                </Link>
              )}
            </React.Fragment>
          ))}
        </Breadcrumbs>
      )}
    </Box>
  );
};

export default PageHeader;
```