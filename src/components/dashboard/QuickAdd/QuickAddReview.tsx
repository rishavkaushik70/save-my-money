"use client";

import React, { useState, useRef, useId } from "react";
import {
  TrendingDown,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ExternalLink,
  RotateCcw,
  Tag,
  Trash2,
  Plus,
  Coins,
} from "lucide-react";
import { toast } from "sonner";

import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  isCategoryAllowedForType,
  TransactionType,
} from "@/lib/constants/transaction";
import {
  transactionSchema,
  MAX_TRANSACTION_AMOUNT,
  TransactionOutput,
} from "@/lib/validators/transactions";
import { createManyTransactions } from "@/actions/transactions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function getCurrentTimestamp(): number {
  return Date.now();
}

export type QuickAddReviewDraft = {
  id?: string;
  title: string;
  amount: string;
  type: "INCOME" | "EXPENSE" | "";
  category: string;
  date: string;
  description: string;
  rawInput?: string;
  needsReview: boolean;
  reasoning?: string;
};

export interface QuickAddReviewProps {
  draft?: QuickAddReviewDraft;
  drafts?: QuickAddReviewDraft[];
  onChange?: (updated: Partial<QuickAddReviewDraft>) => void;
  onDraftChange?: (id: string, updated: Partial<QuickAddReviewDraft>) => void;
  onRemoveDraft?: (id: string) => void;
  onAddDraft?: () => void;
  onSaveSuccess: () => void;
  onClear: () => void;
  onOpenInDialog?: (draft?: QuickAddReviewDraft) => void;
}

export function QuickAddReview({
  draft,
  drafts: multiDrafts,
  onChange,
  onDraftChange,
  onRemoveDraft,
  onAddDraft,
  onSaveSuccess,
  onClear,
  onOpenInDialog,
}: QuickAddReviewProps) {
  const [isSaving, setIsSaving] = useState(false);
  const isSubmittingRef = useRef(false);
  const fallbackId = useId();

  // Normalize single-draft vs multi-draft props for backward compatibility
  const activeDrafts: QuickAddReviewDraft[] = React.useMemo(() => {
    if (multiDrafts && multiDrafts.length > 0) {
      return multiDrafts.map((d, index) => ({
        ...d,
        id: d.id || `draft-${index}-${fallbackId}`,
      }));
    }
    if (draft) {
      return [
        {
          ...draft,
          id: draft.id || `draft-0-${fallbackId}`,
        },
      ];
    }
    return [];
  }, [multiDrafts, draft, fallbackId]);

  // Handle updates to an individual draft item
  const handleItemChange = (
    id: string,
    updated: Partial<QuickAddReviewDraft>
  ) => {
    if (onDraftChange) {
      onDraftChange(id, updated);
    } else if (onChange && activeDrafts[0]?.id === id) {
      onChange(updated);
    }
  };

  // Handle type change with category compatibility reset
  const handleItemTypeChange = (
    item: QuickAddReviewDraft,
    newType: "INCOME" | "EXPENSE"
  ) => {
    if (item.type === newType) return;
    const isCurrentAllowed = isCategoryAllowedForType(item.category, newType);
    handleItemChange(item.id!, {
      type: newType,
      category: isCurrentAllowed ? item.category : "",
    });
  };

  // Financial preview math (derived strictly from client-editable drafts, not unverified AI totals)
  const totalIncome = activeDrafts.reduce((sum, d) => {
    const amt = Number(d.amount);
    return d.type === "INCOME" && !isNaN(amt) && amt > 0 ? sum + amt : sum;
  }, 0);

  const totalExpense = activeDrafts.reduce((sum, d) => {
    const amt = Number(d.amount);
    return d.type === "EXPENSE" && !isNaN(amt) && amt > 0 ? sum + amt : sum;
  }, 0);

  const netChange = totalIncome - totalExpense;

  // Inspect each draft for missing or boundary issues
  const draftValidationIssues: Array<{
    index: number;
    title: string;
    missingFields: string[];
  }> = [];

  for (let i = 0; i < activeDrafts.length; i++) {
    const d = activeDrafts[i];
    const missing: string[] = [];
    const trimmedTitle = d.title.trim();
    const numAmount = Number(d.amount);

    if (!trimmedTitle) {
      missing.push("Title");
    } else if (trimmedTitle.length < 3) {
      missing.push("Title (min 3 chars)");
    }

    if (!d.amount.trim() || isNaN(numAmount) || numAmount <= 0) {
      missing.push("Amount");
    } else if (numAmount > MAX_TRANSACTION_AMOUNT) {
      missing.push("Amount (max ₹10,00,000)");
    }

    if (!d.type) {
      missing.push("Type");
    }

    if (!d.category.trim() || d.category.trim().length < 2) {
      missing.push("Category");
    }

    if (d.date && isNaN(new Date(`${d.date}T00:00:00`).getTime())) {
      missing.push("Date (invalid)");
    }

    if (missing.length > 0) {
      draftValidationIssues.push({
        index: i + 1,
        title: trimmedTitle || `Transaction #${i + 1}`,
        missingFields: missing,
      });
    }
  }

  const hasAnyMissingDetails = draftValidationIssues.length > 0;

  // Explicit user confirmation save action
  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();

    // Synchronous lock check to prevent concurrent duplicate submissions
    if (isSubmittingRef.current || isSaving) {
      return;
    }

    if (activeDrafts.length === 0) {
      toast.error("No transactions to save.");
      return;
    }

    if (hasAnyMissingDetails) {
      const firstIssue = draftValidationIssues[0];
      toast.error(
        `Please complete Transaction #${firstIssue.index}: ${firstIssue.missingFields.join(", ")}`
      );
      return;
    }

    const now = getCurrentTimestamp();
    const validatedPayloads: TransactionOutput[] = [];

    for (let i = 0; i < activeDrafts.length; i++) {
      const d = activeDrafts[i];
      const trimmedTitle = d.title.trim();
      const numAmount = Number(d.amount);
      const dateObj = d.date ? new Date(`${d.date}T00:00:00`) : new Date();

      if (dateObj.getTime() > now + 60_000) {
        toast.error(`Transaction #${i + 1} date cannot be in the future.`);
        return;
      }

      const payload: TransactionOutput = {
        title: trimmedTitle,
        amount: numAmount,
        type: d.type as "INCOME" | "EXPENSE",
        category: d.category.trim(),
        date: dateObj,
        description: d.description.trim() || undefined,
      };

      const validation = transactionSchema.safeParse(payload);
      if (!validation.success) {
        toast.error(
          `Transaction #${i + 1} validation failed: ${
            validation.error.issues[0]?.message ?? "Invalid details."
          }`
        );
        return;
      }

      validatedPayloads.push(payload);
    }

    isSubmittingRef.current = true;
    setIsSaving(true);

    try {
      // Atomic multi-transaction save strategy
      const result = await createManyTransactions(validatedPayloads);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onSaveSuccess();
    } catch (error) {
      console.error("Quick Add Multi-Save Error:", error);
      toast.error("Something went wrong while saving transactions. Please try again.");
    } finally {
      isSubmittingRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <div
      role="region"
      aria-label="Transaction Review"
      className="mt-4 sm:mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 transition duration-200 dark:border-[#1C3629] dark:bg-[#13261D] sm:p-5"
    >
      {/* 1. Header & Financial Summary Preview Bar */}
      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-b border-slate-200/80 pb-3.5 dark:border-[#1C3629]">
          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#5EE89C]">
              <Coins className="h-4 w-4 text-emerald-700 dark:text-[#5EE89C]" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h3 className="whitespace-nowrap text-xs font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-sm">
              Review Transactions
            </h3>
            <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold leading-none text-emerald-700 tabular-nums dark:border-[#264D39] dark:bg-[#12291E] dark:text-[#5EE89C]">
              {activeDrafts.length} {activeDrafts.length === 1 ? "draft" : "drafts"}
            </span>
          </div>

          {/* Dynamic Financial Totals Preview */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
            {totalIncome > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C]">
                <TrendingUp className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#5EE89C]" strokeWidth={1.75} aria-hidden="true" />
                <span>Income:</span>
                <span>
                  +₹{totalIncome.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                </span>
              </span>
            )}
            {totalExpense > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-semibold text-rose-600 dark:border-[#FB7185]/20 dark:bg-[#FB7185]/10 dark:text-[#FB7185]">
                <TrendingDown className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-[#FB7185]" strokeWidth={1.75} aria-hidden="true" />
                <span>Expense:</span>
                <span>
                  -₹{totalExpense.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                </span>
              </span>
            )}
            {activeDrafts.length > 0 && (
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 font-bold ${
                  netChange >= 0
                    ? "border-slate-200 bg-white text-slate-900 dark:border-[#264D39] dark:bg-[#0E1D16] dark:text-[#F4F9F6]"
                    : "border-amber-200 bg-amber-50 text-amber-700 dark:border-[#FBBF24]/25 dark:bg-[#FBBF24]/10 dark:text-[#FBBF24]"
                }`}
              >
                <span>Net:</span>
                <span>
                  {netChange >= 0 ? "+" : "-"}₹{Math.abs(netChange).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Status / Missing Details Banner */}
        <div className="mt-3">
          {hasAnyMissingDetails ? (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-800 dark:border-[#FBBF24]/25 dark:bg-[#FBBF24]/10 dark:text-[#FBBF24]"
            >
              <AlertCircle className="mt-0.5 w-4 h-4 shrink-0 text-amber-600 dark:text-[#FBBF24]" strokeWidth={1.75} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-amber-950 dark:text-[#F4F9F6]">Review required before saving</p>
                <ul className="mt-1 space-y-0.5 text-[11px] text-amber-800 dark:text-[#FBBF24]">
                  {draftValidationIssues.map((issue) => (
                    <li key={issue.index}>
                      <span className="font-semibold">#{issue.index}:</span> Missing or invalid{" "}
                      <span className="font-semibold text-amber-950 dark:text-[#FDE68A]">{issue.missingFields.join(", ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-[#5EE89C]" strokeWidth={1.75} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  All {activeDrafts.length} transaction{activeDrafts.length > 1 ? "s" : ""} verified
                </p>
                <p className="text-[11px] text-emerald-700/80 dark:text-[#9BB3A7]">
                  Ready to save. Review individual items or make adjustments below.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Separate Transaction Cards List */}
      <form onSubmit={handleSaveAll} className="space-y-4">
        <div className="space-y-4">
          {activeDrafts.map((item, index) => {
            const trimmedTitle = item.title.trim();
            const numAmount = Number(item.amount);

            // Determine allowed category options based strictly on active transaction type
            const canonicalCategories = Array.from(
              new Set(
                item.type === "INCOME"
                  ? Object.values(INCOME_CATEGORIES)
                  : Object.values(EXPENSE_CATEGORIES)
              )
            );

            const categoryOptions: Array<{ label: string; value: string }> =
              canonicalCategories.map((cat) => ({
                label: cat,
                value: cat,
              }));

            // Preserve historical/legacy category if valid for active type
            if (
              item.category &&
              !(canonicalCategories as string[]).includes(item.category) &&
              isCategoryAllowedForType(
                item.category,
                (item.type || "EXPENSE") as TransactionType
              )
            ) {
              categoryOptions.unshift({
                label: item.category,
                value: item.category,
              });
            }

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs transition dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-none sm:p-4"
              >
                {/* Card Top Row: Badge & Remove action */}
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-[#1C3629]">
                  <div className="flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-600 dark:bg-[#13261D] dark:text-[#9BB3A7]">
                      {index + 1}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                        item.type === "INCOME"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C]"
                          : item.type === "EXPENSE"
                          ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-[#FB7185]/20 dark:bg-[#FB7185]/10 dark:text-[#FB7185]"
                          : "border-slate-200 bg-slate-100 text-slate-500 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5F7A6C]"
                      }`}
                    >
                      {item.type === "INCOME" ? (
                        <>
                          <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                          Income
                        </>
                      ) : item.type === "EXPENSE" ? (
                        <>
                          <TrendingDown className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                          Expense
                        </>
                      ) : (
                        "Unselected"
                      )}
                    </span>
                    {item.reasoning && (
                      <span className="hidden max-w-xs truncate text-[11px] text-slate-500 dark:text-[#5F7A6C] sm:inline-block">
                        {item.reasoning}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {onOpenInDialog && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenInDialog(item)}
                        className="h-8 px-2 text-[11px] text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-[#9BB3A7] dark:hover:bg-[#183024] dark:hover:text-[#F4F9F6]"
                        title="Open in full dialog"
                      >
                        <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span className="hidden sm:inline">Dialog</span>
                      </Button>
                    )}

                    {onRemoveDraft && activeDrafts.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemoveDraft(item.id!)}
                        className="h-8 px-2 text-[11px] text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-[#FB7185] dark:hover:bg-[#FB7185]/10 dark:hover:text-[#FB7185]"
                        title="Remove this transaction draft"
                        aria-label={`Remove transaction ${index + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span className="hidden sm:inline">Remove</span>
                      </Button>
                    )}
                  </div>
                </div>

                {/* Form fields for this draft */}
                <div className="space-y-3">
                  {/* Row 1: Title & Amount */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="min-w-0">
                      <label
                        htmlFor={`review-title-${item.id}`}
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#9BB3A7]"
                      >
                        Title <span className="text-rose-600 dark:text-[#FB7185]">*</span>
                      </label>
                      <Input
                        id={`review-title-${item.id}`}
                        value={item.title}
                        onChange={(e) =>
                          handleItemChange(item.id!, { title: e.target.value })
                        }
                        placeholder="e.g. Lunch, Groceries, Salary"
                        className={`h-11 sm:h-10 w-full min-w-0 rounded-xl border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus-visible:border-emerald-500 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] dark:placeholder:text-[#5F7A6C] dark:focus-visible:border-[#5EE89C] ${
                          !trimmedTitle || trimmedTitle.length < 3
                            ? "border-amber-400 focus-visible:ring-amber-400/25 dark:border-[#FBBF24]/70 dark:focus-visible:ring-[#FBBF24]/25"
                            : ""
                        }`}
                      />
                      {trimmedTitle.length > 0 && trimmedTitle.length < 3 && (
                        <p className="mt-1 text-[11px] text-amber-600 dark:text-[#FBBF24]">
                          Title must be at least 3 characters.
                        </p>
                      )}
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor={`review-amount-${item.id}`}
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#9BB3A7]"
                      >
                        Amount (₹) <span className="text-rose-600 dark:text-[#FB7185]">*</span>
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 dark:text-[#5F7A6C]">
                          ₹
                        </span>
                        <Input
                          id={`review-amount-${item.id}`}
                          type="number"
                          step="0.01"
                          min="0.01"
                          max={MAX_TRANSACTION_AMOUNT}
                          value={item.amount}
                          onChange={(e) =>
                            handleItemChange(item.id!, { amount: e.target.value })
                          }
                          placeholder="0.00"
                          className={`h-11 sm:h-10 w-full min-w-0 rounded-xl border-slate-200 bg-slate-50 pl-7 font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus-visible:border-emerald-500 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] dark:placeholder:text-[#5F7A6C] dark:focus-visible:border-[#5EE89C] ${
                            !item.amount.trim() ||
                            isNaN(numAmount) ||
                            numAmount <= 0 ||
                            numAmount > MAX_TRANSACTION_AMOUNT
                              ? "border-amber-400 focus-visible:ring-amber-400/25 dark:border-[#FBBF24]/70 dark:focus-visible:ring-[#FBBF24]/25"
                              : ""
                          }`}
                        />
                      </div>
                      {numAmount > MAX_TRANSACTION_AMOUNT && (
                        <p className="mt-1 text-[11px] text-amber-600 dark:text-[#FBBF24]">
                          A transaction cannot exceed ₹10,00,000.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Type Toggle & Category */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="min-w-0">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#9BB3A7]">
                        Type <span className="text-rose-600 dark:text-[#FB7185]">*</span>
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Transaction Type"
                        className="flex h-11 gap-2"
                      >
                        <button
                          type="button"
                          role="radio"
                          aria-checked={item.type === "EXPENSE"}
                          onClick={() => handleItemTypeChange(item, "EXPENSE")}
                          className={`flex flex-1 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-xs sm:text-sm font-semibold transition ${
                            item.type === "EXPENSE"
                              ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-[#FB7185]/35 dark:bg-[#FB7185]/10 dark:text-[#FB7185]"
                              : "border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#9BB3A7] dark:hover:text-[#F4F9F6]"
                          }`}
                        >
                          <TrendingDown className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                          <span>Expense</span>
                        </button>

                        <button
                          type="button"
                          role="radio"
                          aria-checked={item.type === "INCOME"}
                          onClick={() => handleItemTypeChange(item, "INCOME")}
                          className={`flex flex-1 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-xs sm:text-sm font-semibold transition ${
                            item.type === "INCOME"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#5EE89C]/35 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C]"
                              : "border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#9BB3A7] dark:hover:text-[#F4F9F6]"
                          }`}
                        >
                          <TrendingUp className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                          <span>Income</span>
                        </button>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor={`review-category-${item.id}`}
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#9BB3A7]"
                      >
                        Category <span className="text-rose-600 dark:text-[#FB7185]">*</span>
                      </label>
                      <Select
                        items={categoryOptions}
                        value={item.category || null}
                        onValueChange={(val) =>
                          handleItemChange(item.id!, { category: val ?? "" })
                        }
                      >
                        <SelectTrigger
                          id={`review-category-${item.id}`}
                          className={`h-11 w-full min-w-0 rounded-xl border-slate-200 bg-slate-50 text-slate-900 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] ${
                            !item.category
                              ? "border-amber-400 focus-visible:ring-amber-400/25 dark:border-[#FBBF24]/70 dark:focus-visible:ring-[#FBBF24]/25"
                              : ""
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                      <Tag className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-[#5F7A6C]" strokeWidth={1.75} aria-hidden="true" />
                            <span className="min-w-0 truncate">
                              <SelectValue placeholder="Select a category" />
                            </span>
                          </div>
                        </SelectTrigger>
                        <SelectContent align="start" side="bottom" sideOffset={4}>
                          <SelectGroup>
                            <SelectLabel>
                              {item.type === "INCOME"
                                ? "Income Categories"
                                : "Expense Categories"}
                            </SelectLabel>
                            {categoryOptions.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Row 3: Date & Note */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="min-w-0">
                      <label
                        htmlFor={`review-date-${item.id}`}
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#9BB3A7]"
                      >
                        Date
                      </label>
                      <Input
                        id={`review-date-${item.id}`}
                        type="date"
                        max={new Date().toISOString().split("T")[0]}
                        value={item.date}
                        onChange={(e) =>
                          handleItemChange(item.id!, { date: e.target.value })
                        }
                        className="h-11 sm:h-10 w-full min-w-0 rounded-xl border-slate-200 bg-slate-50 text-slate-900 focus-visible:border-emerald-500 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] dark:[color-scheme:dark] dark:focus-visible:border-[#5EE89C]"
                      />
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor={`review-desc-${item.id}`}
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#9BB3A7]"
                      >
                        Note / Description
                      </label>
                      <Input
                        id={`review-desc-${item.id}`}
                        value={item.description}
                        onChange={(e) =>
                          handleItemChange(item.id!, { description: e.target.value })
                        }
                        placeholder="Context or note..."
                        className="h-11 sm:h-10 w-full min-w-0 rounded-xl border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus-visible:border-emerald-500 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] dark:placeholder:text-[#5F7A6C] dark:focus-visible:border-[#5EE89C]"
                      />
                      {item.rawInput && item.rawInput.trim() !== item.description.trim() && (
                        <p
                          className="mt-1 text-[11px] text-slate-500 dark:text-[#5F7A6C] truncate"
                          title={`Original input: ${item.rawInput}`}
                        >
                          Original: &ldquo;{item.rawInput}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Another Transaction Button */}
        {onAddDraft && (
          <div className="flex justify-start">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onAddDraft}
              className="rounded-xl border-dashed border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#E6F2EC] dark:hover:border-[#5EE89C]/40 dark:hover:bg-[#152B20]"
            >
              <Plus className="w-4 h-4 mr-1.5 stroke-[2.5]" aria-hidden="true" />
              Add Another Transaction
            </Button>
          </div>
        )}

        {/* Bottom Actions Bar */}
        <div className="mt-4 flex flex-col-reverse gap-2.5 border-t border-slate-200/80 pt-3 dark:border-[#1C3629] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              type="button"
              variant="ghost"
              onClick={onClear}
              className="h-10 sm:h-11 flex-1 sm:flex-initial gap-1.5 rounded-xl text-xs sm:text-sm text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-[#9BB3A7] dark:hover:bg-[#183024] dark:hover:text-[#F4F9F6]"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              Discard All
            </Button>
          </div>

          <Button
            type="submit"
            disabled={isSaving}
            className="h-11 w-full sm:w-auto gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98] dark:bg-[#5EE89C] dark:text-[#05140C] dark:shadow-[0_0_20px_rgba(94,232,156,0.2)] dark:hover:bg-[#4AD688]"
          >
              <Sparkles className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            {isSaving
              ? "Saving..."
              : activeDrafts.length > 1
              ? `Save All ${activeDrafts.length} Transactions`
              : "Save Transaction"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default QuickAddReview;
