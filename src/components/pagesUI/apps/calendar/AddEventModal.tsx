import InputField from '@/components/elements/SharedInputs/InputField';
import { statePropsType } from '@/interface/common.interface';
import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import { useForm } from 'react-hook-form';
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import { FormControlLabel, Switch } from '@mui/material';
import { toast } from 'sonner';
import { apiService } from '@/services/apiService';

interface AddEventModalProps extends statePropsType {
  onEventCreated?: () => void;
  selectedDate?: Date | null;
}

type EventType = 'holiday' | 'announcement';

interface HolidayFormData {
  title: string;
  type: string;
  description?: string;
  telegram_message: string;
}

interface AnnouncementFormData {
  title: string;
  description: string;
  telegram_message: string;
  starts_at: string;
  expires_at?: string;
  is_featured?: boolean;
  feature_order?: number;
}

const AddEventModal = ({ open, setOpen, onEventCreated, selectedDate }: AddEventModalProps) => {
  const [eventType, setEventType] = useState<EventType>('holiday');
  const [startDate, setStartDate] = useState<Date>(selectedDate || new Date());
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);
  
  const handleToggle = () => setOpen(!open);

  useEffect(() => {
    if (selectedDate) {
      setStartDate(selectedDate);
      setEndDate(null);
    }
  }, [selectedDate]);

  const {
    register: registerHoliday,
    handleSubmit: handleHolidaySubmit,
    formState: { errors: holidayErrors },
    reset: resetHoliday,
  } = useForm<HolidayFormData>();

  const {
    register: registerAnnouncement,
    handleSubmit: handleAnnouncementSubmit,
    formState: { errors: announcementErrors },
    reset: resetAnnouncement,
    watch,
    setValue,
  } = useForm<AnnouncementFormData>();

  const isFeatured = watch("is_featured", false);

  const holidayTypes = [
    { value: 'government', label: 'Government' },
    { value: 'company', label: 'Company' },
    { value: 'religious', label: 'Religious' },
    { value: 'national', label: 'National' },
  ];

  const onHolidaySubmit = async (data: HolidayFormData) => {
    setLoading(true);
    try {
      // Helper function to format date in Asia/Dhaka timezone
      const formatDateInDhaka = (date: Date) => {
        return new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Dhaka',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).format(date);
      };

      const dateToUse = selectedDate || new Date();
      const formattedDate = formatDateInDhaka(dateToUse);

      const payload = {
        title: data.title,
        description: data.description,
        start_date: formattedDate,
        end_date: formattedDate,
        type: data.type,
        telegram_message: data.telegram_message,
      };

      await apiService.post('/tenant/holidays', payload);
      toast.success('Holiday created successfully! 🎉');
      resetHoliday();
      onEventCreated?.();
      handleToggle();
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 'Failed to create holiday';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const onAnnouncementSubmit = async (data: AnnouncementFormData) => {
    setLoading(true);
    try {
      // Simple date formatting function
      const formatDateTime = (date: Date) => {
        const pad = (num: number) => num.toString().padStart(2, '0');
        const year = date.getFullYear();
        const month = pad(date.getMonth() + 1);
        const day = pad(date.getDate());
        const hours = pad(date.getHours());
        const minutes = pad(date.getMinutes());
        const seconds = pad(date.getSeconds());
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      };

      const payload = {
        title: data.title,
        content: data.description,
        telegram_message: data.telegram_message,
        priority: 'low',
        is_active: true,
        is_featured: Boolean(data.is_featured),
        feature_order: data.is_featured ? (data.feature_order || 1) : null,
        target_audience: 'all',
        target_ids: [],
      };

      await apiService.post('/tenant/announcements', payload);
      toast.success('Announcement created successfully! 🎉');
      resetAnnouncement();
      handleToggle();
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 'Failed to create announcement';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleToggle} 
      maxWidth="md"
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: '12px',
        },
      }}
    >
      <DialogTitle className="border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center">
          <h5 className="text-xl font-semibold text-gray-900 dark:text-white">
            Add New Event
          </h5>
          <button
            onClick={handleToggle}
            type="button"
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1"
          >
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>
        
        {/* Event Type Selector */}
        <div className="flex gap-4 mt-4">
          <button
            type="button"
            onClick={() => setEventType('holiday')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              eventType === 'holiday'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
            }`}
          >
            <i className="fa-solid fa-calendar-days mr-2"></i>
            Holiday
          </button>
          <button
            type="button"
            onClick={() => setEventType('announcement')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              eventType === 'announcement'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
            }`}
          >
            <i className="fa-solid fa-bullhorn mr-2"></i>
            Announcement
          </button>
        </div>
      </DialogTitle>

      <DialogContent className="p-6">
        {eventType === 'holiday' ? (
          <form onSubmit={handleHolidaySubmit(onHolidaySubmit)} className="space-y-6 pt-6">
            <div className="grid grid-cols-1 gap-6">
              <div>
                <InputField
                  label="Holiday Title"
                  id="title"
                  type="text"
                  register={registerHoliday("title", {
                    required: "Holiday title is required",
                  })}
                  error={holidayErrors.title}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Holiday Type
                </label>
                <select
                  {...registerHoliday("type", { required: "Holiday type is required" })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  {holidayTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                {holidayErrors.type && (
                  <p className="text-red-500 text-sm mt-1">{holidayErrors.type.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  {...registerHoliday("description")}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Add holiday description..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Telegram group message
                </label>
                <textarea
                  {...registerHoliday("telegram_message", {
                    maxLength: { value: 4096, message: "Max 4096 characters" },
                  })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Optional — sent to the Telegram group if provided"
                />
                {holidayErrors.telegram_message && (
                  <p className="text-red-500 text-sm mt-1">{holidayErrors.telegram_message.message}</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={handleToggle}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Holiday'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleAnnouncementSubmit(onAnnouncementSubmit)} className="space-y-6 pt-6">
            <div className="grid grid-cols-1 gap-6">
              <div>
                <InputField
                  label="Title"
                  id="announcement_title"
                  type="text"
                  register={registerAnnouncement("title", {
                    required: "Title is required",
                  })}
                  error={announcementErrors.title}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ">
                  Content
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <textarea
                  {...registerAnnouncement("description", {
                    required: "Content is required",
                  })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Write your announcement content..."
                />
                {announcementErrors.description && (
                  <p className="text-red-500 text-sm mt-1">{announcementErrors.description.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Telegram group message
                </label>
                <textarea
                  {...registerAnnouncement("telegram_message", {
                    maxLength: { value: 4096, message: "Max 4096 characters" },
                  })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Optional — sent to the Telegram group if provided"
                />
                {announcementErrors.telegram_message && (
                  <p className="text-red-500 text-sm mt-1">{announcementErrors.telegram_message.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-lg border border-gray-200 bg-white p-3 dark:border-white/10 dark:bg-gray-800">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={isFeatured}
                        onChange={(e, checked) => {
                          setValue("is_featured", checked);
                          if (!checked) {
                            setValue("feature_order", 0);
                          }
                        }}
                      />
                    }
                    label="Featured"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Feature Order
                  </label>
                  <input
                    type="number"
                    {...registerAnnouncement("feature_order")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Enter order number"
                    min="0"
                    disabled={!isFeatured}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={handleToggle}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Announcement'}
              </button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AddEventModal;
