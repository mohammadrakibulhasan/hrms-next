"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { statePropsType } from "@/interface/common.interface";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

type ImportHolidaysCsvModalProps = statePropsType & {
  onImported?: () => void;
};

const ImportHolidaysCsvModal = ({ open, setOpen, onImported }: ImportHolidaysCsvModalProps) => {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [telegramMessage, setTelegramMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleToggle = () => {
    if (!loading) setOpen(!open);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) {
      toast.error("Please select a CSV file.");
      return;
    }

    const formData = new FormData();
    formData.append("csv_file", csvFile);
    if (telegramMessage.trim()) {
      formData.append("telegram_message", telegramMessage.trim());
    }

    setLoading(true);
    try {
      const response = await apiService.post("/tenant/holidays", formData);
      if (response?.success) {
        toast.success(response?.message || "Holidays imported successfully.");
        setCsvFile(null);
        setTelegramMessage("");
        onImported?.();
        setTimeout(() => setOpen(false), 400);
      } else {
        toast.error(response?.message || "Import failed.");
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err?.message || "Failed to import holidays.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm">
      <DialogTitle>
        <div className="flex justify-between">
          <h5 className="modal-title">Import holidays (CSV)</h5>
          <button type="button" className="bd-btn-close" onClick={handleToggle} disabled={loading}>
            <i className="fa-solid fa-xmark-large" aria-hidden />
          </button>
        </div>
      </DialogTitle>
      <DialogContent>
        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div>
            <label htmlFor="holiday-csv-file" className="mb-2 block text-sm font-medium">
              CSV file
            </label>
            <input
              id="holiday-csv-file"
              type="file"
              accept=".csv,.txt"
              className="w-full text-sm"
              onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)}
            />
            <p className="mt-1 text-xs text-muted">Required columns: title, date</p>
          </div>
          <div>
            <label htmlFor="holiday-csv-telegram" className="mb-2 block text-sm font-medium">
              Telegram group message (optional)
            </label>
            <textarea
              id="holiday-csv-telegram"
              rows={4}
              className="w-full rounded-md border border-borderLightest px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5"
              placeholder="Message sent once after import. Leave empty to skip Telegram."
              value={telegramMessage}
              onChange={(e) => setTelegramMessage(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn btn-danger" onClick={handleToggle} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Importing…" : "Import"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ImportHolidaysCsvModal;
