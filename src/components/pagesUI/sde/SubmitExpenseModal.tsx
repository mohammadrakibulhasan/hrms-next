"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { todayYmdAsiaDhaka, ymdInDhakaFromStored } from "@/lib/asiaDhakaDate";
import { apiService } from "@/services/apiService";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
  categories: Array<{ id: number; name: string }>;
  editExpense?: {
    id: number;
    date: string;
    category_id?: number | null;
    reason?: string | null;
    other_expense_type?: string | null;
    particulars?: string | null;
    number_of_people?: number | null;
    companion?: string | null;
    travel_mode?: string | null;
    client_name?: string | null;
    amount: string;
    receipt_explanation?: string | null;
  } | null;
};

const SubmitExpenseModal = ({ open, onClose, onSaved, categories, editExpense = null }: Props) => {
  const [date, setDate] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [otherCategoryNote, setOtherCategoryNote] = useState("");
  const [reason, setReason] = useState("");
  const [particulars, setParticulars] = useState("");
  const [numberOfPeople, setNumberOfPeople] = useState("1");
  const [companion, setCompanion] = useState("");
  const [travelMode, setTravelMode] = useState("");
  const [clientName, setClientName] = useState("");
  const [amount, setAmount] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [receiptExplanation, setReceiptExplanation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const selectedCategory = categories.find((c) => String(c.id) === categoryId);
  const isOtherCategory = /other/i.test(selectedCategory?.name || "");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const max = todayYmdAsiaDhaka();
    if (editExpense) {
      const raw = ymdInDhakaFromStored(editExpense.date || "");
      const safeDate = raw && raw > max ? max : raw;
      setDate(safeDate);
      setCategoryId(editExpense.category_id ? String(editExpense.category_id) : "");
      setReason(editExpense.reason || "");
      setOtherCategoryNote(editExpense.other_expense_type || "");
      setParticulars(editExpense.particulars || "");
      setNumberOfPeople(String(editExpense.number_of_people || 1));
      setCompanion(editExpense.companion || "");
      setTravelMode(editExpense.travel_mode || "");
      setClientName(editExpense.client_name || "");
      setAmount(editExpense.amount || "");
      setReceipt(null);
      setReceiptExplanation(editExpense.receipt_explanation || "");
      return;
    }

    setDate("");
    setCategoryId("");
    setReason("");
    setParticulars("");
    setNumberOfPeople("1");
    setCompanion("");
    setTravelMode("");
    setClientName("");
    setAmount("");
    setOtherCategoryNote("");
    setReceipt(null);
    setReceiptExplanation("");
  }, [open, editExpense]);

  if (!open) return null;

  const maxDate = todayYmdAsiaDhaka();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (isOtherCategory && !otherCategoryNote.trim()) {
        toast.error("Please specify the other expense type.");
        return;
      }

      if (!date.trim()) {
        toast.error("Please select the expense date.");
        return;
      }
      if (date > maxDate) {
        toast.error("Expense date cannot be in the future.");
        return;
      }

      const fd = new FormData();
      const peopleCount = Math.max(1, Number(numberOfPeople || "1"));
      fd.append("date", date);
      if (categoryId) fd.append("category_id", categoryId);
      fd.append("reason", reason);
      fd.append("other_expense_type", isOtherCategory ? otherCategoryNote : "");
      fd.append("particulars", particulars);
      fd.append("number_of_people", String(peopleCount));
      if (peopleCount > 1) {
        fd.append("companion", companion);
      } else {
        fd.append("companion", "");
      }
      fd.append("travel_mode", travelMode);
      fd.append("client_name", clientName);
      fd.append("amount", amount);
      if (receipt) {
        fd.append("receipt", receipt);
      } else {
        fd.append("receipt_explanation", receiptExplanation);
      }
      if (editExpense?.id) {
        fd.append("_method", "PUT");
        await apiService.post(`/tenant/sde/expenses/${editExpense.id}`, fd);
        toast.success("Expense updated");
      } else {
        await apiService.post("/tenant/sde/expenses", fd);
        toast.success("Expense submitted");
      }
      onClose();
      await onSaved();
      setDate("");
      setCategoryId("");
      setReason("");
      setParticulars("");
      setNumberOfPeople("1");
      setCompanion("");
      setTravelMode("");
      setClientName("");
      setAmount("");
      setOtherCategoryNote("");
      setReceipt(null);
      setReceiptExplanation("");
    } catch (error: any) {
      toast.error(error?.message || "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-3xl overflow-hidden rounded-xl border border-gray-200 bg-white text-black shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h5 className="mb-1 text-lg font-semibold !text-black">{editExpense ? "Edit SDE" : "Submit SDE"}</h5>
            <p className="text-xs !text-black">Receipt is required; if unavailable, provide a brief explanation.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 !text-black transition hover:bg-gray-100"
            aria-label="Close"
          >
            <i className="fa-regular fa-xmark text-base"></i>
          </button>
        </div>
        <form className="grid grid-cols-12 gap-4 px-5 py-5 text-black !opacity-100" onSubmit={submit}>
          <div className="col-span-12 md:col-span-6">
            <div className="form__input-title"><label className="!text-black !opacity-100">Date <span>*</span></label></div>
            <input
              type="date"
              className="form-control !text-black !opacity-100"
              value={date}
              max={maxDate}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div className="col-span-12 md:col-span-6">
            <div className="form__input-title"><label className="!text-black !opacity-100">Category</label></div>
            <select className="form-control !text-black !opacity-100" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          {isOtherCategory && (
            <div className="col-span-12">
              <div className="form__input-title"><label className="!text-black !opacity-100">Other expense type <span>*</span></label></div>
              <input
                className="form-control !text-black placeholder:!text-black/70 !opacity-100"
                placeholder="Specify expense type (e.g., courier, visa fees)"
                value={otherCategoryNote}
                onChange={(e) => setOtherCategoryNote(e.target.value)}
                required
              />
            </div>
          )}
          <div className="col-span-12">
            <div className="form__input-title"><label className="!text-black !opacity-100">Reason</label></div>
            <input className="form-control !text-black placeholder:!text-black/70 !opacity-100" placeholder="Short reason" value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
          <div className="col-span-12">
            <div className="form__input-title"><label className="!text-black !opacity-100">Particulars</label></div>
            <textarea className="form-control !text-black placeholder:!text-black/70 !opacity-100" placeholder="Add details of this expense" value={particulars} onChange={(e) => setParticulars(e.target.value)} />
          </div>
          <div className="col-span-12 md:col-span-4">
            <div className="form__input-title"><label className="!text-black !opacity-100">Number of People <span>*</span></label></div>
            <input
              className="form-control !text-black placeholder:!text-black/70 !opacity-100"
              type="number"
              min={1}
              step={1}
              value={numberOfPeople}
              onChange={(e) => setNumberOfPeople(e.target.value)}
              required
            />
          </div>
          {Number(numberOfPeople || "1") > 1 ? (
            <div className="col-span-12 md:col-span-4">
              <div className="form__input-title"><label className="!text-black !opacity-100">Companion <span>*</span></label></div>
              <input
                className="form-control !text-black placeholder:!text-black/70 !opacity-100"
                placeholder="Companion name"
                value={companion}
                onChange={(e) => setCompanion(e.target.value)}
                required
              />
            </div>
          ) : null}
          <div className="col-span-12 md:col-span-4">
            <div className="form__input-title"><label className="!text-black !opacity-100">Travel mode</label></div>
            <input className="form-control !text-black placeholder:!text-black/70 !opacity-100" placeholder="Bus, Car, Flight..." value={travelMode} onChange={(e) => setTravelMode(e.target.value)} />
          </div>
          <div className="col-span-12 md:col-span-4">
            <div className="form__input-title"><label className="!text-black !opacity-100">Client name</label></div>
            <input className="form-control !text-black placeholder:!text-black/70 !opacity-100" placeholder="Client/Partner (optional)" value={clientName} onChange={(e) => setClientName(e.target.value)} />
          </div>
          <div className="col-span-12 md:col-span-6">
            <div className="form__input-title"><label className="!text-black !opacity-100">Amount <span>*</span></label></div>
            <input className="form-control !text-black placeholder:!text-black/70 !opacity-100" type="number" step="0.01" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </div>
          <div className="col-span-12">
            <div className="form__input-title"><label className="!text-black !opacity-100">Attachment</label></div>
            <div className="form__input">
              <label
                htmlFor="sde-receipt"
                className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-dashed border-gray-300 bg-gradient-to-br from-white to-gray-50 px-4 py-3.5 shadow-sm transition hover:-translate-y-[1px] hover:border-primary/60 hover:shadow-md"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                  <i className="fa-regular fa-cloud-arrow-up text-base"></i>
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-sm font-semibold !text-black">
                    {receipt ? receipt.name : "Upload receipt"}
                  </span>
                  <span className="block text-xs !text-black">PDF, JPG, PNG up to 512KB</span>
                </span>
                <span className="rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary transition group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                  Browse
                </span>
              </label>
              <input
                id="sde-receipt"
                className="hidden"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  if (!file) {
                    setReceipt(null);
                    return;
                  }
                  if (file.size > 512 * 1024) {
                    toast.error("Attachment must be 512KB or less.");
                    e.currentTarget.value = "";
                    return;
                  }
                  setReceipt(file);
                }}
              />
            </div>
            {receipt && (
              <div className="mt-2 flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-3 py-2.5">
                <p className="min-w-0 flex-1 break-all text-xs text-black">
                  Selected: {receipt.name} ({Math.max(1, Math.round(receipt.size / 1024))} KB)
                </p>
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="ml-3 rounded-md border border-danger/30 bg-danger/10 px-2 py-1 text-xs font-semibold text-danger transition hover:bg-danger hover:text-white"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
          {!receipt && (
            <div className="col-span-12">
              <div className="form__input-title"><label className="!text-black !opacity-100">Missing receipt explanation</label></div>
              <textarea
                className="form-control !text-black placeholder:!text-black/70 !opacity-100"
                placeholder="If receipt is missing, provide explanation"
                value={receiptExplanation}
                onChange={(e) => setReceiptExplanation(e.target.value)}
              />
            </div>
          )}
          <div className="col-span-12 flex justify-end gap-2 border-t border-gray-100 pt-3">
            <button className="btn btn-outline-secondary" type="button" onClick={onClose} disabled={submitting}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? (editExpense ? "Updating..." : "Submitting...") : (editExpense ? "Update Expense" : "Submit Expense")}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitExpenseModal;
