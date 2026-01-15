import React from 'react';

type ErrorMessageProps = {
    error: any;
};

const ErrorMessage: React.FC<ErrorMessageProps> = ({ error }) => {
    const getErrorMessage = (err: any): string | null => {
        if (!err) return null;
        if (typeof err === "string") return err;
        if (typeof err.message === "string") return err.message;
        return null;
    };

    const message = getErrorMessage(error);
    return message ? <p className="error-message" style={{ color: 'red', fontSize: '13px', marginTop: '4px' }}>{message}</p> : null;
};

export default ErrorMessage;
