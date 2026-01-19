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
    return message ? (
        <div className="error-message-container" style={{ display: 'flex', alignItems: 'center', marginTop: '2px' }}>
            <p className="error-message" style={{
                color: '#d32f2f',
                fontSize: '11px',
                fontWeight: 500,
                backgroundColor: 'rgba(211, 47, 47, 0.05)',
                padding: '1px 8px',
                borderRadius: '4px',
                borderLeft: '2px solid #d32f2f',
                width: '100%',
                margin: 0
            }}>
                {message}
            </p>
        </div>
    ) : null;
};

export default ErrorMessage;
