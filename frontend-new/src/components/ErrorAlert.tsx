import React from 'react';
import { Alert, Box } from '@mui/material';

interface ErrorAlertProps {
  error: Error | unknown;
}

const ErrorAlert: React.FC<ErrorAlertProps> = ({ error }) => {
  const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';

  return (
    <Box p={2}>
      <Alert severity="error">{errorMessage}</Alert>
    </Box>
  );
};

export default ErrorAlert;
