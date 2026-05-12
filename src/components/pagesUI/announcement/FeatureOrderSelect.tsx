"use client";

import React from "react";
import ErrorMessage from "@/components/error-message/ErrorMessage";
import {
  FEATURE_ORDER_MAX,
  FEATURE_ORDER_MIN,
  getSelectableFeatureOrders,
  type FeatureRow,
} from "@/lib/announcementFeatureOrder";
import { FieldError, UseFormRegister } from "react-hook-form";

type Props = {
  id: string;
  label: string;
  disabled: boolean;
  /** Rows used to disable slots taken by other announcements. */
  rows: FeatureRow[];
  excludeId?: number | string;
  currentOrder?: number | null;
  register: ReturnType<UseFormRegister<any>>;
  error?: FieldError;
};

/**
 * Single select for dashboard feature position (slots 1–3 only; duplicates disabled).
 */
export default function FeatureOrderSelect({
  id,
  label,
  disabled,
  rows,
  excludeId,
  currentOrder,
  register,
  error,
}: Props) {
  const selectable = getSelectableFeatureOrders(rows, excludeId, currentOrder);

  return (
    <div className="form__input-box">
      <div className="form__input-title">
        <label htmlFor={id}>
          {label} {!disabled && <span className="text-muted-foreground text-xs font-normal">(1–3)</span>}
        </label>
      </div>
      <div className="form__input">
        <select
          id={id}
          className={`form-control ${error ? "is-invalid" : ""}`}
          disabled={disabled}
          {...register}
        >
          <option value="">Select position…</option>
          {Array.from({ length: FEATURE_ORDER_MAX - FEATURE_ORDER_MIN + 1 }, (_, i) => i + FEATURE_ORDER_MIN).map(
            (n) => (
              <option key={n} value={n} disabled={disabled ? true : !selectable.includes(n)}>
                {n}
                {!selectable.includes(n) && !disabled ? " (in use)" : ""}
              </option>
            ),
          )}
        </select>
      </div>
      {error && <ErrorMessage error={error.message} />}
      {!disabled ? (
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Three slots only; lower numbers appear first. Each position can be used once.
        </p>
      ) : null}
    </div>
  );
}
