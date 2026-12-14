"use client";

import { useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { authClient } from "@/lib/auth-client";

const DangerZone = () => {
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [open, setOpen] = useState(false);

  const handleDeleteAccount = async () => {
    if (confirmation !== "DELETE") return;
    setLoading(true);
    try {
      const { error } = await authClient.deleteUser();
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Account deletion started.");
      window.location.assign("/");
    } catch {
      toast.error("Could not delete the account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-w-0 rounded-[26px] border border-rose-200/80 bg-white p-5 shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] dark:border-[#FB7185]/25 dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)] sm:p-6">
      <div className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-rose-600 dark:text-[#FB7185]">Careful</p>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6]">Danger zone</h2>
        <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-[#9BB3A7]">Permanent account actions. Review what will be removed before continuing.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 dark:border-[#FB7185]/20 dark:bg-[#13261D] sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-rose-200 bg-rose-100/70 text-rose-600 dark:border-[#FB7185]/25 dark:bg-[#FB7185]/10 dark:text-[#FB7185]">
            <Trash2 className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-[#F4F9F6]">Delete account</p>
            <p className="mt-0.5 max-w-2xl text-xs leading-5 text-slate-600 dark:text-[#9BB3A7]">Remove your profile, transactions, and financial goals. This cannot be undone.</p>
          </div>
        </div>

        <Dialog
          open={open}
          onOpenChange={(nextOpen) => {
            setOpen(nextOpen);
            if (!nextOpen) setConfirmation("");
          }}
        >
          <DialogTrigger render={<Button type="button" variant="destructive" className="min-h-10 shrink-0 rounded-xl">Delete account</Button>} />
          <DialogContent className="rounded-2xl border border-rose-200 p-5 dark:border-[#FB7185]/30 sm:p-6">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl font-bold text-rose-600 dark:text-[#FB7185]">
                <AlertTriangle className="size-5" aria-hidden="true" /> Delete your account?
              </DialogTitle>
              <DialogDescription>This permanently deletes your profile, transactions, and goals from this account.</DialogDescription>
            </DialogHeader>

            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-slate-900 dark:border-[#FB7185]/25 dark:bg-[#FB7185]/10 dark:text-[#F4F9F6]">
              <p className="font-bold text-rose-700 dark:text-[#FB7185]">This action cannot be undone.</p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-xs leading-5 text-slate-600 dark:text-[#9BB3A7]">
                <li>Your profile and saved settings</li>
                <li>All recorded transactions and goals</li>
                <li>Active sessions for this account</li>
              </ul>
            </div>

            <div className="space-y-2">
              <Label htmlFor="delete-confirmation">Type DELETE to confirm</Label>
              <Input
                id="delete-confirmation"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                autoComplete="off"
                className="h-11 rounded-xl border-rose-300 focus-visible:ring-rose-500 dark:border-[#FB7185]/30 dark:focus-visible:ring-[#FB7185]"
              />
            </div>

            <DialogFooter className="sm:justify-end">
              <DialogClose render={<Button type="button" variant="outline" disabled={loading} className="rounded-xl">Cancel</Button>} />
              <Button
                type="button"
                variant="destructive"
                onClick={() => void handleDeleteAccount()}
                disabled={loading || confirmation !== "DELETE"}
                className="rounded-xl"
              >
                {loading ? "Deleting…" : "Permanently delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
};

export default DangerZone;
