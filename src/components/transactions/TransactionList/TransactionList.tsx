"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";

import { EllipsisVertical, Pencil } from "lucide-react";

import { Transaction } from "@/generated/prisma/client";
import { getCategoryIconMeta } from "@/lib/constants/category-icons";

import { useMemo, useState } from "react";

import TransactionFilters from "../TransactionFilters/TransactionFilters";
import TransactionPagination from "../TransactionPagination/TransactionPagination";
import { deleteTransaction } from "@/actions/transactions";
import { TransactionDialog } from "../AddTransactionDialog/add-transaction-dialog";

export function matchesSpecificDate(
  transactionDate: Date | string,
  specificDate: string,
): boolean {
  if (!specificDate) return true;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(specificDate.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(transactionDate);
  if (Number.isNaN(date.getTime())) return false;

  return (
    date.getFullYear() === year &&
    date.getMonth() + 1 === month &&
    date.getDate() === day
  );
}

type TransactionListProps = {
  allTransaction: Transaction[];
};

const TransactionList = ({ allTransaction }: TransactionListProps) => {
  /* ---------------- FILTER STATES ---------------- */

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [type, setType] = useState("ALL");
  const [period, setPeriod] = useState("ALL");
  const [specificDate, setSpecificDate] = useState("");

  /* ---------------- PAGINATION STATES ---------------- */

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  /* ---------------- FILTER LOGIC ---------------- */

  const filteredTransactions = useMemo(() => {
    let transactions = [...allTransaction];
    const searchTerm = search.trim().toLocaleLowerCase();

    // SEARCH

    if (searchTerm) {
      transactions = transactions.filter((transaction) =>
        `${transaction.title} ${transaction.category}`
          .toLocaleLowerCase()
          .includes(searchTerm),
      );
    }

    // CATEGORY

    if (category !== "ALL") {
      transactions = transactions.filter(
        (transaction) => transaction.category === category,
      );
    }

    // TYPE

    if (type !== "ALL") {
      transactions = transactions.filter(
        (transaction) => transaction.type === type,
      );
    }

    // PERIOD

    const now = new Date();

    // TODAY

    if (period === "TODAY") {
      transactions = transactions.filter((transaction) => {
        const date = new Date(transaction.date);

        return (
          date.getDate() === now.getDate() &&
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      });
    }

    // THIS WEEK

    if (period === "WEEK") {
      const startOfWeek = new Date();

      startOfWeek.setDate(now.getDate() - now.getDay());

      startOfWeek.setHours(0, 0, 0, 0);

      transactions = transactions.filter(
        (transaction) => new Date(transaction.date) >= startOfWeek,
      );
    }

    // THIS MONTH

    if (period === "MONTH") {
      transactions = transactions.filter((transaction) => {
        const date = new Date(transaction.date);

        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      });
    }

    // SPECIFIC DATE

    if (period === "SPECIFIC" && specificDate) {
      transactions = transactions.filter((transaction) =>
        matchesSpecificDate(transaction.date, specificDate),
      );
    }

    return transactions;
  }, [allTransaction, search, category, type, period, specificDate]);

  /* ---------------- RESET PAGE ON FILTER CHANGE ---------------- */

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    setCurrentPage(1);
  };

  const handleTypeChange = (value: string) => {
    setType(value);
    setCurrentPage(1);
  };

  const handlePeriodChange = (value: string) => {
    setPeriod(value);
    if (value !== "SPECIFIC") {
      setSpecificDate("");
    }
    setCurrentPage(1);
  };

  const handleSpecificDateChange = (value: string) => {
    setSpecificDate(value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearch("");
    setCategory("ALL");
    setType("ALL");
    setPeriod("ALL");
    setSpecificDate("");
    setCurrentPage(1);
  };

  const categories = useMemo(
    () =>
      Array.from(new Set(allTransaction.map((transaction) => transaction.category))).sort(
        (first, second) => first.localeCompare(second),
      ),
    [allTransaction],
  );

  /* ---------------- PAGINATION CALCULATIONS ---------------- */

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const paginatedTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + itemsPerPage,
  );
  // delete transaction state

  const [transactionToDelete, setTransactionToDelete] =
    useState<Transaction | null>(null);

  const [transactionToEdit, setTransactionToEdit] =
    useState<Transaction | null>(null);

  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!transactionToDelete) return;

    setIsDeleting(true);

    try {
      const result = await deleteTransaction(transactionToDelete.id);

      if (!result.success) {
        console.error(result.message);
        return;
      }

      setTransactionToDelete(null);
    } catch (error) {
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)]">
      {/* FILTERS */}

      <TransactionFilters
        search={search}
        setSearch={handleSearchChange}
        category={category}
        setCategory={handleCategoryChange}
        categories={categories}
        type={type}
        setType={handleTypeChange}
        period={period}
        setPeriod={handlePeriodChange}
        specificDate={specificDate}
        setSpecificDate={handleSpecificDateChange}
        resultCount={filteredTransactions.length}
        onReset={handleResetFilters}
      />

      {/* TABLE */}

      <div className="overflow-x-auto">
        <Table className="min-w-[640px]">
          <TableHeader className="border-b border-slate-100 bg-slate-50/80 dark:border-[#1C3629] dark:bg-[#13261D]">
            <TableRow className="h-14 border-slate-100 hover:bg-transparent dark:border-[#1C3629]">
              <TableHead className="pl-5 font-bold text-slate-600 dark:text-[#9BB3A7]">Date</TableHead>

              <TableHead className="font-bold text-slate-600 dark:text-[#9BB3A7]">Title</TableHead>

              <TableHead className="font-bold text-slate-600 dark:text-[#9BB3A7]">Category</TableHead>

              <TableHead className="font-bold text-slate-600 dark:text-[#9BB3A7]">Type</TableHead>

              <TableHead className="font-bold text-slate-600 dark:text-[#9BB3A7]">Amount</TableHead>

              <TableHead className="text-center font-bold text-slate-600 dark:text-[#9BB3A7]">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {paginatedTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <div className="flex items-center justify-center py-12 text-slate-500 dark:text-[#9BB3A7]">
                    No transactions found!
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedTransactions.map((data) => {
                const config = getCategoryIconMeta(data.category, data.type);
                const Icon = config.icon;

                return (
                  <TableRow
                    key={data.id}
                    className="h-16 border-slate-100 transition-colors hover:bg-slate-50/70 dark:border-[#1C3629] dark:hover:bg-[#183024]"
                  >
                    {/* DATE */}

                    <TableCell className="pl-5 font-medium text-slate-600 dark:text-[#9BB3A7]">
                      {data.date.toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </TableCell>

                    {/* TITLE */}

                    <TableCell className="font-bold">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${config.containerClass}`}
                        >
                          <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                        </div>

                        <div className="text-slate-900 dark:text-[#F4F9F6]">{data.title}</div>
                      </div>
                    </TableCell>

                    {/* CATEGORY */}

                    <TableCell>
                      <span
                        className={`inline-flex rounded-md px-3 py-1 text-xs font-semibold ${config.badgeClass}`}
                      >
                        {data.category}
                      </span>
                    </TableCell>

                    {/* TYPE */}

                    <TableCell>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                          data.type === "INCOME"
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C]"
                            : "border border-rose-200 bg-rose-50 text-rose-700 dark:border-[#FB7185]/20 dark:bg-[#FB7185]/10 dark:text-[#FB7185]"
                        }`}
                      >
                        <span className="size-1.5 rounded-full bg-current" />

                        {data.type === "INCOME" ? "Income" : "Expense"}
                      </span>
                    </TableCell>

                    {/* AMOUNT */}

                    <TableCell>
                      <span
                        className={`font-semibold tabular-nums ${
                          data.type === "INCOME"
                            ? "text-emerald-700 dark:text-[#5EE89C]"
                            : "text-rose-600 dark:text-[#FB7185]"
                        }`}
                      >
                        {data.type === "INCOME" ? "+" : "-"}₹
                        {data.amount.toLocaleString("en-IN")}
                      </span>
                    </TableCell>

                    {/* ACTION */}

                    <TableCell className="text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-[#9BB3A7] dark:hover:bg-[#13261D] dark:hover:text-[#F4F9F6]"
                            >
                              <EllipsisVertical className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />

                              <span className="sr-only">Open menu</span>
                            </Button>
                          }
                        />

                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setTransactionToEdit(data);
                            }}
                          >
                            <Pencil className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                            Edit
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => {
                              setTransactionToDelete(data);
                            }}
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* PAGINATION */}

      {totalPages > 0 && (
        <TransactionPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
      <AlertDialog
        open={transactionToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setTransactionToDelete(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Transaction?</AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {transactionToDelete?.title}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>

            <AlertDialogAction
              className="bg-rose-600 text-white hover:bg-rose-500"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <TransactionDialog
        transaction={transactionToEdit}
        open={transactionToEdit !== null}
        onOpenChange={(open) => {
          if (!open) {
            setTransactionToEdit(null);
          }
        }}
      />
    </div>
  );
};

export default TransactionList;
