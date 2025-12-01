```tsx
import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { TextField, Select, MenuItem, Button, Typography, Container, Box, Grid } from '@mui/material';
import { iso20022 } from './iso20022'; // Assuming the JSON schema is in this file
import { JSONEditor } from 'react-json-editor-viewer'; // Assuming this library is used for JSON display
import { ThemeProvider, createTheme } from '@mui/material/styles';

// Define a type for the form data
interface FormData {
  [key: string]: any;
}

// Create a theme for the Material UI components
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#90caf9', // Light blue
    },
    secondary: {
      main: '#f48fb1', // Pink
    },
  },
});

const MessageBuilderUI: React.FC = () => {
  const { register, control, handleSubmit, formState: { errors }, setValue } = useForm<FormData>({
    defaultValues: {} // Initialize with empty default values
  });
  const [jsonOutput, setJsonOutput] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<any>({});

  const handleBuildMessage = async (data: FormData) => {
    try {
      // Simple validation based on JSON schema (basic example)
      const errors: any = {};
      for (const key in iso20022.properties) {
        const property = iso20022.properties[key];
        const value = data[key];

        if (property && property.type === 'string' && property.minLength && value && value.length < property.minLength) {
          errors[key] = { message: `Must be at least ${property.minLength} characters` };
        }

        if (property && property.type === 'string' && property.maxLength && value && value.length > property.maxLength) {
          errors[key] = { message: `Must be at most ${property.maxLength} characters` };
        }

        if (property && property.enum && value && !property.enum.includes(value)) {
          errors[key] = { message: `Invalid value. Must be one of: ${property.enum.join(', ')}` };
        }
      }

      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        setJsonOutput(null);
        return;
      }

      // Convert form data to JSON string with indentation
      const jsonString = JSON.stringify(data, null, 2);
      setJsonOutput(jsonString);
      setValidationErrors({});


    } catch (error) {
      console.error("Error building the message:", error);
      setJsonOutput(null);
      setValidationErrors({ general: "An error occurred while building the message." });
    }
  };

  // Function to render a single field based on the schema
  const renderField = (key: string) => {
    const property = iso20022.properties[key];
    if (!property) {
      return null; // Or handle the missing property case
    }

    if (property.type === 'string') {
      if (property.enum) {
        return (
          <Controller
            key={key}
            name={key}
            control={control}
            defaultValue={property.default || ''}
            render={({ field }) => (
              <Select {...field} label={key} fullWidth error={!!validationErrors[key]} helperText={validationErrors[key]?.message}>
                {property.enum.map((option: string) => (
                  <MenuItem key={option} value={option}>{option}</MenuItem>
                ))}
              </Select>
            )}
          />
        );
      } else {
        return (
          <TextField
            key={key}
            label={key}
            {...register(key)}
            fullWidth
            error={!!validationErrors[key]}
            helperText={validationErrors[key]?.message}
          />
        );
      }
    }

    return null; // Handle other data types as needed
  };

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          ISO 20022 Message Builder
        </Typography>

        <form onSubmit={handleSubmit(handleBuildMessage)}>
          <Grid container spacing={2}>
            {Object.keys(iso20022.properties).map((key) => (
              <Grid item xs={12} sm={6} md={4} key={key}>
                {renderField(key)}
              </Grid>
            ))}
            {validationErrors.general && (
              <Grid item xs={12}>
                <Typography color="error">{validationErrors.general}</Typography>
              </Grid>
            )}
            <Grid item xs={12}>
              <Button type="submit" variant="contained" color="primary" fullWidth>
                Build Message
              </Button>
            </Grid>
          </Grid>
        </form>

        {jsonOutput && (
          <Box sx={{ mt: 4, border: '1px solid #ccc', borderRadius: 1, p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Generated JSON:
            </Typography>
            <JSONEditor data={JSON.parse(jsonOutput)} expanded={true} />
          </Box>
        )}
      </Container>
    </ThemeProvider>
  );
};

export default MessageBuilderUI;
```