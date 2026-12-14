"use client";
import { addMoneyToGoal } from "@/actions/goals";
import { toast } from "sonner";
import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AddMoneyDialogProps = {
  goalId: string;
  goalTitle: string;
  currentAmount: number;
  targetAmount: number;
};

const AddMoneyDialog = ({
  goalId,
  goalTitle,
  currentAmount,
  targetAmount,
}: AddMoneyDialogProps) => {
  const [amount, setAmount] = useState("");

  const remainingAmount = targetAmount - currentAmount;

  const handleAddMoney = async () => {
    const money = Number(amount);

    if (!money || money <= 0) {
      toast.error("Enter a valid amount.");
      return;
    }

    const result = await addMoneyToGoal(goalId, money);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    setAmount("");
  };

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-11 w-full rounded-xl border-emerald-200 bg-emerald-50 font-semibold text-emerald-700 shadow-sm transition-colors hover:bg-emerald-600 hover:text-white dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C] dark:hover:bg-[#5EE89C] dark:hover:text-[#05140C]"
          >
            <Plus className="size-4" />
            Add Money
          </Button>
        }
      />

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Money</DialogTitle>

          <DialogDescription>
            Add money to your <strong>{goalTitle}</strong> goal.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Goal Summary */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1C3629] dark:bg-[#13261D] p-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600 dark:text-[#9BB3A7]">Current</span>

              <span className="font-semibold text-slate-900 dark:text-[#F4F9F6] tabular-nums">
                ₹{currentAmount.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="mt-2 flex justify-between text-sm">
              <span className="text-slate-600 dark:text-[#9BB3A7]">Remaining</span>

              <span className="font-semibold text-slate-900 dark:text-[#F4F9F6] tabular-nums">
                ₹{remainingAmount.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>

            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-[#5F7A6C]">
                ₹
              </span>

              <Input
                id="amount"
                type="number"
                min="1"
                max={remainingAmount}
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-8"
              />
            </div>

            <p className="text-xs text-slate-600 dark:text-[#9BB3A7]">
              You can add up to ₹{remainingAmount.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <DialogFooter>
          <DialogClose
            render={
              <Button variant="outline" className="w-full sm:w-auto">
                Cancel
              </Button>
            }
          />

          <Button
            onClick={handleAddMoney}
            disabled={!amount || Number(amount) <= 0}
            className="w-full sm:w-auto"
          >
            Add Money
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddMoneyDialog;
