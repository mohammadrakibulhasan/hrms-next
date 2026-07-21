"use client";

import React from "react";
import { Controller, Control, FieldError } from "react-hook-form";
import Select, { type SingleValue, type StylesConfig } from "react-select";
import ErrorMessage from "@/components/error-message/ErrorMessage";

export type SearchableSelectOption = {
  value: string | number;
  label: string | number;
};

interface SearchableSelectBoxProps {
  id: string;
  label: string;
  options: SearchableSelectOption[];
  control: Control<any>;
  error?: FieldError;
  isRequired?: boolean;
  rules?: Record<string, unknown>;
  disabled?: boolean;
  isClearable?: boolean;
  placeholder?: string;
}

const selectStyles: StylesConfig<SearchableSelectOption, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: 42,
    borderColor: state.isFocused ? "#86b7fe" : "#dee2e6",
    boxShadow: state.isFocused ? "0 0 0 0.25rem rgba(13, 110, 253, 0.25)" : "none",
    "&:hover": { borderColor: state.isFocused ? "#86b7fe" : "#dee2e6" },
  }),
  singleValue: (base) => ({ ...base, color: "#000" }),
  input: (base) => ({ ...base, color: "#000" }),
  placeholder: (base) => ({ ...base, color: "rgba(0,0,0,0.55)" }),
  menu: (base) => ({ ...base, zIndex: 9999 }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  option: (base, state) => ({
    ...base,
    color: state.isSelected ? "#fff" : "#000",
    backgroundColor: state.isSelected ? "#0d6efd" : state.isFocused ? "#e9ecef" : "white",
  }),
};

const SearchableSelectBox: React.FC<SearchableSelectBoxProps> = ({
  id,
  label,
  options,
  control,
  error,
  isRequired = false,
  rules = {},
  disabled = false,
  isClearable = false,
  placeholder,
}) => {
  const defaultPlaceholder = placeholder ?? `Select ${label}`;

  return (
    <div className="from__input-box select-wrapper">
      <div className="form__input-title">
        <label htmlFor={id} className="form-label">
          {label}
          {isRequired && <span>*</span>}
        </label>
      </div>
      <div className="mz-default-select">
        <Controller
          name={id}
          control={control}
          rules={rules}
          render={({ field }) => {
            const fieldValue =
              field.value === null || field.value === undefined ? "" : field.value;
            const selected =
              options.find((option) => String(option.value) === String(fieldValue)) ?? null;

            return (
              <Select<SearchableSelectOption, false>
                inputId={id}
                options={options}
                value={selected}
                isSearchable
                isClearable={isClearable}
                isDisabled={disabled}
                placeholder={defaultPlaceholder}
                classNamePrefix="searchable-select"
                menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                menuPosition="fixed"
                styles={selectStyles}
                onChange={(option: SingleValue<SearchableSelectOption>) => {
                  field.onChange(option?.value ?? "");
                }}
                onBlur={field.onBlur}
                noOptionsMessage={() => "No matches found"}
              />
            );
          }}
        />
        {error && <ErrorMessage error={error} />}
      </div>
    </div>
  );
};

export default SearchableSelectBox;
