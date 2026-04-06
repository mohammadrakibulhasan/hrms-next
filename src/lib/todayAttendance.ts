export type AttendanceLogLike = {
    start_time: string;
    end_time?: string | null;
};

export function sortLogsByStart(logs: AttendanceLogLike[] | null | undefined): AttendanceLogLike[] {
    if (!logs?.length) return [];
    return [...logs].sort(
        (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime(),
    );
}

/** True if there is a log segment with no end_time (currently clocked in). */
export function getOpenLog(logs: AttendanceLogLike[] | null | undefined): AttendanceLogLike | undefined {
    return sortLogsByStart(logs).find((l) => !l.end_time);
}

export function isCheckedInFromDayRow(
    dayRow: { attendance?: { logs?: AttendanceLogLike[]; start_datetime?: string | null } } | null | undefined,
): boolean {
    const open = getOpenLog(dayRow?.attendance?.logs);
    if (open) {
        return true;
    }
    const att = dayRow?.attendance;
    const logs = att?.logs;
    // Biometric / legacy rows may have start_datetime but no log segments; treat as still in for the day.
    if (att?.start_datetime && (!logs || logs.length === 0)) {
        return true;
    }
    return false;
}

export function formatAttendanceClock(iso: string | undefined | null): string {
    if (!iso) return "";
    return new Date(iso).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    });
}

export function getLastCompletedCheckout(logs: AttendanceLogLike[] | null | undefined): string | null {
    const sorted = sortLogsByStart(logs);
    for (let i = sorted.length - 1; i >= 0; i--) {
        const end = sorted[i].end_time;
        if (end) return end;
    }
    return null;
}

export function getFirstCheckInOfDay(attendance: { start_datetime?: string } | null | undefined): string | null {
    return attendance?.start_datetime ?? null;
}

/** First clock-in of the day may require a late reason; later same-day sessions do not. */
export function hasPriorCheckInToday(
    attendance: { start_datetime?: string | null; logs?: unknown[] | null } | null | undefined,
): boolean {
    if (!attendance) return false;
    if (attendance.start_datetime) return true;
    return Array.isArray(attendance.logs) && attendance.logs.length > 0;
}

const SAME_CHECKIN_WINDOW_MS = 120_000; // 2 min — treat as same punch if log vs start_datetime close

/**
 * Session rows for UI: calendar / API `checkin_time` use `attendance.start_datetime`, while blocks
 * are stored in `logs`. If the first log starts noticeably later than `start_datetime`, prepend an
 * implied block so the first check-in matches the official day start (same as the grid tooltip).
 */
export function buildAttendanceSessionsForDisplay(
    attendance: { start_datetime?: string | null; logs?: AttendanceLogLike[] | null } | null | undefined,
): AttendanceLogLike[] {
    if (!attendance?.start_datetime) {
        return sortLogsByStart(attendance?.logs);
    }

    const startDt = attendance.start_datetime;
    const sorted = sortLogsByStart(attendance.logs);

    if (sorted.length === 0) {
        return [{ start_time: startDt, end_time: null }];
    }

    const t0 = new Date(startDt).getTime();
    const tFirst = new Date(sorted[0].start_time).getTime();
    if (Number.isNaN(t0) || Number.isNaN(tFirst)) {
        return sorted;
    }

    if (tFirst <= t0) {
        return sorted;
    }
    if (tFirst - t0 <= SAME_CHECKIN_WINDOW_MS) {
        return sorted;
    }

    const impliedFirst: AttendanceLogLike = {
        start_time: startDt,
        end_time: sorted[0].start_time,
    };
    return [impliedFirst, ...sorted];
}
