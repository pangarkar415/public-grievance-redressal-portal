import React from 'react';

const AuthFormInput = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  required = false,
}) => {
  return (
    <div className="form-group" style={{ marginBottom: '1rem' }}>
      <label htmlFor={name} style={{ display: 'block', marginBottom: '0.5rem', color: '#f9f9f9' }}>
        {label}
      </label>
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        style={{
          width: '100%',
          padding: '0.8rem',
          borderRadius: '8px',
          border: '1px solid #ccc',
          backgroundColor: '#1a1a1a',
          color: '#f9f9f9',
        }}
      />
    </div>
  );
};

export default AuthFormInput;
