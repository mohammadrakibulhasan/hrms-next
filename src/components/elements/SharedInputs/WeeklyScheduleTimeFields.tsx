"use client";

import React from "react";
import { useFormContext } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import { WEEKDAY_LABELS, WEEKDAYS } from "@/lib/utils/weeklySchedule";

const WeeklyScheduleTimeFields = () => {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  return (
    <div className="col-span-12">
      <div className="form__input-title mb-2">
        <label>Weekly Schedule</label>
      </div>
      <p className="text-xs text-body mb-3">
        Set check-in and check-out for each day. Leave blank to fall back to default times below.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border border-gray-200 rounded-md">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left p-2 font-medium">Day</th>
              <th className="text-left p-2 font-medium">Check In</th>
              <th className="text-left p-2 font-medium">Check Out</th>
            </tr>
          </thead>
          <tbody>
            {WEEKDAYS.map((day) => (
              <tr key={day} className="border-t border-gray-200">
                <td className="p-2 align-top whitespace-nowrap">{WEEKDAY_LABELS[day]}</td>
                <td className="p-2 align-top">
                  <InputField
                    label=""
                    id={`weekly_schedule_${day}_in`}
                    type="time"
                    register={register(`weekly_schedule.${day}.in_time`)}
                    error={(errors.weekly_schedule as any)?.[day]?.in_time}
                    required={false}
                  />
                </td>
                <td className="p-2 align-top">
                  <InputField
                    label=""
                    id={`weekly_schedule_${day}_out`}
                    type="time"
                    register={register(`weekly_schedule.${day}.out_time`)}
                    error={(errors.weekly_schedule as any)?.[day]?.out_time}
                    required={false}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WeeklyScheduleTimeFields;
