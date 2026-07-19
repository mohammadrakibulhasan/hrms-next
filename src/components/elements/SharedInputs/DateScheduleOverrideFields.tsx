"use client";

import React from "react";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import DatePicker from "react-datepicker";
import InputField from "@/components/elements/SharedInputs/InputField";
import type { ScheduleDateOverride } from "@/lib/utils/weeklySchedule";

const emptyOverride = (): ScheduleDateOverride => ({
  work_date: "",
  in_time: "",
  out_time: "",
});

const DateScheduleOverrideFields = () => {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "schedule_date_overrides",
  });

  return (
    <div className="col-span-12">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="form__input-title">
            <label>Date-Specific Schedule</label>
          </div>
          <p className="text-xs text-body mt-1">
            Override check-in/out for particular dates (holidays, special shifts, etc.).
          </p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={() => append(emptyOverride())}
        >
          Add Date
        </button>
      </div>

      {fields.length === 0 ? (
        <p className="text-xs text-body italic">No date overrides added.</p>
      ) : (
        <div className="space-y-3">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="grid grid-cols-12 gap-3 items-end border border-gray-200 rounded-md p-3"
            >
              <div className="col-span-12 md:col-span-4">
                <div className="form__input-box w-full">
                  <div className="form__input-title">
                    <label htmlFor={`override_date_${index}`}>Date</label>
                  </div>
                  <Controller
                    control={control}
                    name={`schedule_date_overrides.${index}.work_date`}
                    render={({ field: dateField }) => (
                      <DatePicker
                        id={`override_date_${index}`}
                        selected={dateField.value ? new Date(dateField.value) : null}
                        onChange={(date: Date | null) => {
                          if (!date) {
                            dateField.onChange("");
                            return;
                          }
                          const y = date.getFullYear();
                          const m = String(date.getMonth() + 1).padStart(2, "0");
                          const d = String(date.getDate()).padStart(2, "0");
                          dateField.onChange(`${y}-${m}-${d}`);
                        }}
                        dateFormat="yyyy-MM-dd"
                        className="form-control w-full"
                        placeholderText="Select date"
                      />
                    )}
                  />
                  {(errors.schedule_date_overrides as any)?.[index]?.work_date && (
                    <p className="text-danger text-xs mt-1">
                      {(errors.schedule_date_overrides as any)[index]?.work_date?.message}
                    </p>
                  )}
                </div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <InputField
                  label="Check In"
                  id={`override_in_${index}`}
                  type="time"
                  register={register(`schedule_date_overrides.${index}.in_time`)}
                  error={(errors.schedule_date_overrides as any)?.[index]?.in_time}
                  required={false}
                />
              </div>
              <div className="col-span-12 md:col-span-3">
                <InputField
                  label="Check Out"
                  id={`override_out_${index}`}
                  type="time"
                  register={register(`schedule_date_overrides.${index}.out_time`)}
                  error={(errors.schedule_date_overrides as any)?.[index]?.out_time}
                  required={false}
                />
              </div>
              <div className="col-span-12 md:col-span-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger w-full"
                  onClick={() => remove(index)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DateScheduleOverrideFields;
