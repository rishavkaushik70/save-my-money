import { Skeleton } from "@/components/ui/skeleton";

const TransactionLoading = () => {
  return (
    <main className="flex min-h-[calc(100vh-68px)] w-full min-w-0 flex-col gap-5 bg-[#F8FAFC] dark:bg-[#08140E] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-[#1C3629] dark:bg-[#0E1D16] p-5 h-32 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="size-10 rounded-lg" />
          </div>

          <Skeleton className="h-7 w-28" />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-[#1C3629] dark:bg-[#0E1D16] p-5 h-32 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="size-10 rounded-lg" />
          </div>

          <Skeleton className="h-7 w-32" />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-[#1C3629] dark:bg-[#0E1D16] p-5 h-32 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="size-10 rounded-lg" />
          </div>

          <Skeleton className="h-7 w-32" />
        </div>
      </div>

      {/* Transaction List */}
      <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-[#1C3629] dark:bg-[#0E1D16] p-5">
        {/* List Header */}
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-9 w-24 rounded-md" />
        </div>

        {/* Transactions */}
        <div className="flex flex-col">
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between py-5 border-b border-slate-100 last:border-b-0 dark:border-[#1C3629]"
            >
              <div className="flex items-center gap-4">
                <Skeleton className="size-10 rounded-full" />

                <div className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};

export default TransactionLoading;
