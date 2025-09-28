import React from 'react';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  variant?: 'danger' | 'warning' | 'info';
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ 
  message, 
  onRetry, 
  variant = 'danger' 
}) => {
  return (
    <div className={`alert alert-${variant} alert-dismissible fade show`} role="alert">
      <strong>Error:</strong> {message}
      {onRetry && (
        <div className="mt-2">
          <button 
            type="button" 
            className="btn btn-outline-danger btn-sm"
            onClick={onRetry}
          >
            Retry
          </button>
        </div>
      )}
      <button 
        type="button" 
        className="btn-close" 
        data-bs-dismiss="alert" 
        aria-label="Close"
      ></button>
    </div>
  );
};

export default ErrorMessage;
