import { statePropsType } from '@/interface/common.interface';
import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import React from 'react';
import { formatYmdLocal, parseCalendarDay } from '@/lib/calendarHolidayRange';

interface ViewEventModalProps extends statePropsType {
    event: any;
}

const ViewEventModal = ({ open, setOpen, event }: ViewEventModalProps) => {
    const handleToggle = () => setOpen(!open);

    if (!event) return null;

    const toLocalDate = (value: unknown): Date | null => {
        if (value == null) return null;
        if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
        if (typeof value === 'string') {
            return parseCalendarDay(value.split('T')[0]);
        }
        return null;
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString(undefined, {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    /** All-day events use exclusive `end`; show last inclusive day for ranges. */
    const formatEventDateLine = () => {
        const start = toLocalDate(event.start);
        if (!start) return '';
        const endExclusive = toLocalDate(event.end);
        if (!endExclusive) return formatDate(start);
        const lastInclusive = new Date(
            endExclusive.getFullYear(),
            endExclusive.getMonth(),
            endExclusive.getDate() - 1,
        );
        if (Number.isNaN(lastInclusive.getTime())) return formatDate(start);
        if (formatYmdLocal(start) === formatYmdLocal(lastInclusive)) {
            return formatDate(start);
        }
        return `${formatDate(start)} – ${formatDate(lastInclusive)}`;
    };

    return (
        <Dialog 
            open={open} 
            onClose={handleToggle} 
            maxWidth="sm"
            fullWidth
            sx={{
                '& .MuiDialog-paper': {
                    width: '100%',
                    maxWidth: '500px',
                    borderRadius: '10px',
                    overflow: 'visible' // Allow close button to overlap if needed, though we position inside
                },
            }}
        >
            <div className="relative border-b border-gray-200 dark:border-gray-700 p-5 pb-3 bg-white dark:bg-gray-800">
                <div className="flex justify-between items-start">
                    <h5 className="text-xl font-bold text-gray-900 dark:text-white break-all pr-10 leading-tight">
                        {event.title}
                    </h5>
                    <button
                        onClick={handleToggle}
                        type="button"
                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1"
                        aria-label="Close"
                    >
                         <i className="fa-solid fa-xmark text-xl"></i>
                    </button>
                </div>
            </div>

            <DialogContent className="common-scrollbar overflow-y-auto p-6 pt-4 bg-white dark:bg-gray-800" style={{ maxHeight: '80vh' }}>
                <div className="space-y-6">
                    <div className="flex items-start gap-4">
                         <div className="w-6 flex-shrink-0 text-center text-gray-400 mt-1">
                            <i className="fa-regular fa-calendar text-lg"></i>
                        </div>
                        <div>
                            <h6 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Date</h6>
                            <p className="text-gray-800 dark:text-gray-200 font-medium">
                                {formatEventDateLine()}
                            </p>
                        </div>
                    </div>

                    {event.extendedProps?.kind === 'attendance' ? (
                        <>
                            <div className="flex items-start gap-4">
                                <div className="w-6 flex-shrink-0 text-center text-gray-400 mt-1">
                                    <i className="fa-solid fa-user-check text-lg"></i>
                                </div>
                                <div>
                                    <h6 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Status</h6>
                                    <p className="text-gray-800 dark:text-gray-200 font-medium">
                                        {event.extendedProps?.statusLabel ?? event.title}
                                    </p>
                                </div>
                            </div>
                            {(event.extendedProps?.checkIn as string | null | undefined) ? (
                                <div className="flex items-start gap-4">
                                    <div className="w-6 flex-shrink-0 text-center text-gray-400 mt-1">
                                        <i className="fa-regular fa-clock text-lg"></i>
                                    </div>
                                    <div>
                                        <h6 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Check-in</h6>
                                        <p className="text-gray-800 dark:text-gray-200 font-medium">
                                            {String(event.extendedProps.checkIn)}
                                        </p>
                                    </div>
                                </div>
                            ) : null}
                            {(event.extendedProps?.checkOut as string | null | undefined) ? (
                                <div className="flex items-start gap-4">
                                    <div className="w-6 flex-shrink-0 text-center text-gray-400 mt-1">
                                        <i className="fa-regular fa-clock text-lg"></i>
                                    </div>
                                    <div>
                                        <h6 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Check-out</h6>
                                        <p className="text-gray-800 dark:text-gray-200 font-medium">
                                            {String(event.extendedProps.checkOut)}
                                        </p>
                                    </div>
                                </div>
                            ) : null}
                            {(() => {
                                const loc = event.extendedProps?.location as string | null | undefined;
                                if (!loc) return null;
                                const label = loc.toLowerCase() === "office" ? "Office" : loc.toLowerCase() === "remote" ? "Remote" : loc;
                                return (
                                    <div className="flex items-start gap-4">
                                        <div className="w-6 flex-shrink-0 text-center text-gray-400 mt-1">
                                            <i className="fa-solid fa-location-dot text-lg"></i>
                                        </div>
                                        <div>
                                            <h6 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Location</h6>
                                            <p className="text-gray-800 dark:text-gray-200 font-medium capitalize">{label}</p>
                                        </div>
                                    </div>
                                );
                            })()}
                            {(() => {
                                const rec = event.extendedProps?.record as Record<string, unknown> | undefined;
                                const leave = rec?.leave as Record<string, unknown> | undefined;
                                const wfh = rec?.work_from_home as Record<string, unknown> | undefined;
                                const leaveCat = leave?.leave_category as Record<string, unknown> | undefined
                                    ?? leave?.leaveCategory as Record<string, unknown> | undefined;
                                const wfhCat = wfh?.leave_category as Record<string, unknown> | undefined
                                    ?? wfh?.leaveCategory as Record<string, unknown> | undefined;
                                const leaveName = leaveCat?.name ?? leaveCat?.title;
                                const wfhName = wfhCat?.name ?? wfhCat?.title;
                                if (!leaveName && !wfhName) return null;
                                return (
                                    <div className="flex items-start gap-4">
                                        <div className="w-6 flex-shrink-0 text-center text-gray-400 mt-1">
                                            <i className="fa-regular fa-calendar-xmark text-lg"></i>
                                        </div>
                                        <div>
                                            <h6 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Leave</h6>
                                            <p className="text-gray-800 dark:text-gray-200 font-medium">
                                                {leaveName ? String(leaveName) : wfhName ? `WFH — ${String(wfhName)}` : ''}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })()}
                        </>
                    ) : null}

                    {event.extendedProps?.description && (
                        <div className="flex items-start gap-4">
                            <div className="w-6 flex-shrink-0 text-center text-gray-400 mt-1">
                                <i className="fa-regular fa-file-lines text-lg"></i>
                            </div>
                            <div>
                                <h6 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Description</h6>
                                <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap leading-relaxed break-words">
                                    {event.extendedProps.description}
                                </p>
                            </div>
                        </div>
                    )}

                    {event.extendedProps?.type && (
                         <div className="flex items-start gap-4">
                            <div className="w-6 flex-shrink-0 text-center text-gray-400 mt-1">
                                <i className="fa-solid fa-tag text-lg"></i>
                            </div>
                            <div>
                                <h6 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Type</h6>
                                <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-md capitalize ${
                                    event.extendedProps.type === 'announcement' 
                                        ? 'bg-green-50 text-green-600' 
                                        : 'bg-blue-50 text-blue-600'
                                }`}>
                                    {event.extendedProps.type}
                                </span>
                            </div>
                        </div>
                    )}

                    {event.extendedProps?.type === 'announcement' && event.extendedProps?.priority && (
                        <div className="flex items-start gap-4">
                            <div className="w-6 flex-shrink-0 text-center text-gray-400 mt-1">
                                <i className="fa-solid fa-flag text-lg"></i>
                            </div>
                            <div>
                                <h6 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Priority</h6>
                                <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-md capitalize ${
                                    event.extendedProps.priority === 'urgent' 
                                        ? 'bg-red-50 text-red-600'
                                        : event.extendedProps.priority === 'high'
                                        ? 'bg-orange-50 text-orange-600'
                                        : event.extendedProps.priority === 'medium'
                                        ? 'bg-yellow-50 text-yellow-600'
                                        : 'bg-gray-50 text-gray-600'
                                }`}>
                                    {event.extendedProps.priority}
                                </span>
                            </div>
                        </div>
                    )}

                    {event.extendedProps?.type === 'announcement' && event.extendedProps?.target_audience && (
                        <div className="flex items-start gap-4">
                            <div className="w-6 flex-shrink-0 text-center text-gray-400 mt-1">
                                <i className="fa-solid fa-users text-lg"></i>
                            </div>
                            <div>
                                <h6 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Target Audience</h6>
                                <span className="inline-block px-3 py-1 text-xs font-semibold bg-purple-50 text-purple-600 rounded-md capitalize">
                                    {event.extendedProps.target_audience}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-8 text-end pt-4 border-t border-gray-100 dark:border-gray-700">
                    <button onClick={handleToggle} className="btn btn-primary">Close</button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ViewEventModal;
