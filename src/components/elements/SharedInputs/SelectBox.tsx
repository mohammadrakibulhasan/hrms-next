import React from "react";
import { Controller, FieldError } from "react-hook-form";
import { FormControl, Select, MenuItem } from "@mui/material";
import ErrorMessage from "@/components/error-message/ErrorMessage";

interface SelectBoxProps {
  id: string;
  label: string;
  isRequired?: boolean;
  options: { value: string | number; label: string | number }[];
  control: any; // React Hook Form control
  error?: FieldError; // Validation error feedback
  className?: string;
  defaultValue?: string | number; // Default selected value
  rules?: any; // Validation rules
  disabled?: boolean;
}

const SelectBox: React.FC<SelectBoxProps> = ({
  id,
  label,
  isRequired = true,
  options,
  control,
  error,
  className = "form-select",
  defaultValue = "", // Default to an empty string
  rules = {},
  disabled = false,
}) => {
  return (
    <div className="from__input-box select-wrapper">
      <div className="form__input-title">
        <label htmlFor={id} className="form-label">
          {label}
          {isRequired && <span>*</span>}
        </label>
      </div>
      <div className="mz-default-select">
        <FormControl fullWidth error={!!error}>
          <Controller
            name={id}
            control={control}
            defaultValue={defaultValue}
            rules={rules}
            render={({ field }) => {
              const value = (field.value === null || field.value === undefined) ? "" : field.value;
              return (
                <Select
                  {...field}
                  value={value}
                  displayEmpty
                  disabled={disabled}
                  className={`${className} ${error ? "is-invalid" : ""}`}
                  sx={{
                    "&.Mui-disabled .MuiSelect-select": {
                      WebkitTextFillColor: "rgb(226 232 240)", // keep value readable when disabled
                      color: "rgb(226 232 240)",
                      opacity: 1,
                    },
                    "&.Mui-disabled .MuiSvgIcon-root": {
                      color: "rgb(148 163 184)",
                      opacity: 1,
                    },
                  }}
                  MenuProps={{
                    disableScrollLock: true,
                  }}
                  renderValue={(selected) => {
                    const selectedOption = options.find(option => option.value == selected);
                    return selected === "" ? `Select ${label}` : selectedOption?.label || selected;
                  }}
                >
                  {options.map((option, index) => (
                    <MenuItem key={index} value={option.value} className="menu-item" >
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              );
            }}
          />
          {error && <ErrorMessage error={error} />}
        </FormControl>
      </div>
    </div>
  );
};

export default SelectBox;
