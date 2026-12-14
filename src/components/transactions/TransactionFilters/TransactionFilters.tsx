"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarDays, ListFilter, RotateCcw, Search } from "lucide-react";

type TransactionFiltersProps = {
  search: string;
  setSearch: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  categories: string[];
  type: string;
  setType: (value: string) => void;
  period: string;
  setPeriod: (value: string) => void;
  specificDate: string;
  setSpecificDate: (value: string) => void;
  resultCount: number;
  onReset: () => void;
};

const fieldLabelClassName =
  "mb-1.5 block text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500 dark:text-[#5F7A6C]";

const triggerClassName =
  "h-11 w-full rounded-xl border-slate-200 bg-white px-3 text-slate-900 shadow-sm transition hover:border-emerald-300 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] dark:hover:border-[#5EE89C]/40 dark:focus-visible:border-[#5EE89C] dark:focus-visible:ring-[#5EE89C]/20";

const TransactionFilters = ({
  search,
  setSearch,
  category,
  setCategory,
  categories,
  type,
  setType,
  period,
  setPeriod,
  specificDate,
  setSpecificDate,
  resultCount,
  onReset,
}: TransactionFiltersProps) => {
  const hasActiveFilters =
    search.trim().length > 0 ||
    category !== "ALL" ||
    type !== "ALL" ||
    period !== "ALL" ||
    specificDate.length > 0;
  const categoryLabel = category === "ALL" ? "All categories" : category;
  const typeLabel =
    type === "INCOME" ? "Income" : type === "EXPENSE" ? "Expense" : "All types";
  const periodLabel =
    period === "TODAY"
      ? "Today"
      : period === "WEEK"
        ? "This week"
        : period === "MONTH"
          ? "This month"
          : period === "SPECIFIC"
            ? "Specific date"
            : "Any date";

  return (
    <section
      aria-label="Transaction filters"
      className="border-b border-slate-100 bg-slate-50/75 dark:border-[#1C3629] dark:bg-[#13261D]/75 p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C]">
            <ListFilter className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 dark:text-[#F4F9F6]">
              Find a transaction
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-[#9BB3A7]">
              {resultCount} {resultCount === 1 ? "result" : "results"} match
              {hasActiveFilters ? " your filters" : " your activity"}
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="rounded-lg text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:text-[#5EE89C] dark:hover:bg-[#183024] dark:hover:text-[#F4F9F6]"
          >
            <RotateCcw aria-hidden="true" />
            Reset filters
          </Button>
        )}
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="min-w-0">
          <label htmlFor="transaction-search" className={fieldLabelClassName}>
            Search
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400 dark:text-[#5F7A6C]"
              aria-hidden="true"
            />
            <Input
              id="transaction-search"
              aria-label="Search transactions by title or category"
              placeholder="Title or category…"
              className="h-11 rounded-xl border-slate-200 bg-white pl-10 text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] dark:placeholder:text-[#5F7A6C] dark:focus-visible:border-[#5EE89C] dark:focus-visible:ring-[#5EE89C]/20"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="min-w-0">
          <label className={fieldLabelClassName}>Category</label>
          <Select
            value={category}
            onValueChange={(value) => setCategory(value ?? "ALL")}
          >
            <SelectTrigger aria-label="Filter by category" className={triggerClassName}>
              <SelectValue>{categoryLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All categories</SelectItem>
              {categories.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="min-w-0">
          <label className={fieldLabelClassName}>Transaction type</label>
          <Select value={type} onValueChange={(value) => setType(value ?? "ALL")}>
            <SelectTrigger aria-label="Filter by transaction type" className={triggerClassName}>
              <SelectValue>{typeLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All types</SelectItem>
              <SelectItem value="INCOME">Income</SelectItem>
              <SelectItem value="EXPENSE">Expense</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="min-w-0">
          <label className={fieldLabelClassName}>Date range</label>
          <Select
            value={period}
            onValueChange={(value) => setPeriod(value ?? "ALL")}
          >
            <SelectTrigger aria-label="Filter by date range" className={triggerClassName}>
              <CalendarDays className="size-4 text-emerald-600 dark:text-[#5EE89C]" aria-hidden="true" />
              <SelectValue>{periodLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Any date</SelectItem>
              <SelectItem value="TODAY">Today</SelectItem>
              <SelectItem value="WEEK">This week</SelectItem>
              <SelectItem value="MONTH">This month</SelectItem>
              <SelectItem value="SPECIFIC">Specific date</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {period === "SPECIFIC" && (
        <div className="mt-3 flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white dark:border-[#1C3629] dark:bg-[#0E1D16] p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <label
              htmlFor="transaction-specific-date"
              className="block text-[11px] font-bold uppercase tracking-[0.1em] text-emerald-700 dark:text-[#5EE89C]"
            >
              Specific date
            </label>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-[#9BB3A7]">
              {specificDate
                ? "Showing transactions recorded on the selected date."
                : "Choose a calendar date to filter transactions for that day."}
            </p>
          </div>
          <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
            <Input
              id="transaction-specific-date"
              type="date"
              aria-label="Filter by specific date"
              value={specificDate}
              onChange={(event) => setSpecificDate(event.target.value)}
              className="h-11 w-full rounded-xl border-slate-200 bg-white px-3 text-slate-900 shadow-sm [color-scheme:light] focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] dark:[color-scheme:dark] dark:focus-visible:border-[#5EE89C] dark:focus-visible:ring-[#5EE89C]/20 sm:w-48"
            />
            {specificDate && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSpecificDate("")}
                className="h-11 shrink-0 rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#9BB3A7] dark:hover:bg-[#183024] dark:hover:text-[#F4F9F6]"
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default TransactionFilters;
