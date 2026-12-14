"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { createGeminiFallbackDraft } from "@/lib/gemini-quick-add";
import { formatDateForInput } from "@/components/transactions/AddTransactionDialog/add-transaction-form";
import { TransactionDialog } from "@/components/transactions/AddTransactionDialog/add-transaction-dialog";
import type { TransactionFormData } from "@/components/transactions/AddTransactionDialog/add-transaction-form";
import { MicButton } from "./MicButton";
import { QuickAddReview, QuickAddReviewDraft } from "./QuickAddReview";
import { useSpeechRecognition } from "./useSpeechRecognition";
import { SPEECH_LANGUAGES } from "./speech-recognition.types";

const QUICK_EXAMPLES = [
  "Spent ₹250 on lunch",
  "Aaj 200 kamaya aur 300 kharch ho gaye.",
  "Bought groceries 500, paid electricity 1200, and earned 3000 from client",
  "Received salary ₹25,000",
  "Petrol bharwaya ₹500",
];

export function QuickAddCard() {
  const [input, setInput] = useState("");
  const [drafts, setDrafts] = useState<QuickAddReviewDraft[]>([]);

  // Dialog handoff state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTransaction, setDialogTransaction] =
    useState<TransactionFormData | null>(null);

  // Native browser speech recognition hook
  const {
    state: speechState,
    isListening,
    language: speechLanguage,
    setLanguage: setSpeechLanguage,
    toggleListening,
    stopListening,
  } = useSpeechRecognition({
    onTranscript: (recognizedText) => {
      // Append or populate recognized text without deleting existing manual entry
      setInput(recognizedText);
    },
  });

  const currentLanguageObj =
    SPEECH_LANGUAGES.find((lang) => lang.code === speechLanguage) ||
    SPEECH_LANGUAGES[0];

  const [isParsing, setIsParsing] = useState(false);
  const abortControllerRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleParse = async (overrideText?: string) => {
    const rawText = (overrideText ?? input).trim();
    if (!rawText) {
      toast.error("Please enter a transaction to parse.");
      return;
    }

    // Cancel any previous in-flight parse request cleanly
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsParsing(true);

    try {
      const response = await fetch("/api/quick-add/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: rawText,
          clientDate: new Date().toISOString(),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
        signal: controller.signal,
      });

      const data = await response.json();

      if (response.ok && data.success && Array.isArray(data.transactions) && data.transactions.length > 0) {
        const newDrafts: QuickAddReviewDraft[] = data.transactions.map(
          (t: {
            title?: string | null;
            amount?: number | null;
            type?: string | null;
            category?: string | null;
            date?: string | null;
            description?: string;
            rawInput?: string;
            needsReview?: boolean;
            reasoning?: string;
          }, idx: number) => ({
            id: `draft-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            title: t.title ?? "",
            amount: t.amount !== null && t.amount !== undefined ? String(t.amount) : "",
            type: (t.type as "INCOME" | "EXPENSE") || "",
            category: t.category ?? "",
            date: t.date ?? formatDateForInput(new Date()),
            description: t.description || rawText,
            rawInput: t.rawInput || rawText,
            needsReview: Boolean(t.needsReview),
            reasoning: t.reasoning,
          })
        );

        setDrafts(newDrafts);

        if (data.source === "gemini") {
          const anyNeedsReview = newDrafts.some((d) => d.needsReview);
          if (newDrafts.length > 1) {
            toast.success(`Gemini recognized ${newDrafts.length} transactions`, {
              description: anyNeedsReview
                ? "Multiple transactions detected. Some details need review below."
                : "All transactions extracted cleanly. Review and save below.",
            });
          } else {
            if (anyNeedsReview) {
              toast.info("Gemini parsed transaction", {
                description: "A couple of details need your review below.",
              });
            } else {
              toast.success("Gemini recognized transaction", {
                description: "Details extracted successfully. Review and save below.",
              });
            }
          }
        } else {
          toast.info("Parsed with local parser", {
            description: "Gemini was unavailable; details extracted locally for your review.",
          });
        }
      } else {
        // Fallback to local multi/single clause parser
        const fallbackResult = createGeminiFallbackDraft(rawText);
        const fallbackDrafts: QuickAddReviewDraft[] = fallbackResult.transactions.map(
          (t, idx) => ({
            id: `fallback-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            title: t.title ?? "",
            amount: t.amount !== null && t.amount !== undefined ? String(t.amount) : "",
            type: (t.type as "INCOME" | "EXPENSE") || "",
            category: t.category ?? "",
            date: t.date ?? formatDateForInput(new Date()),
            description: t.description || rawText,
            rawInput: t.rawInput || rawText,
            needsReview: Boolean(t.needsReview),
            reasoning: t.reasoning,
          })
        );

        setDrafts(fallbackDrafts);

        toast.info("Parsed with local parser", {
          description: "Review extracted details below before saving.",
        });
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        // Clean cancellation; ignore
        return;
      }

      // Network failure fallback
      const fallbackResult = createGeminiFallbackDraft(rawText);
      const fallbackDrafts: QuickAddReviewDraft[] = fallbackResult.transactions.map(
        (t, idx) => ({
          id: `fallback-err-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          title: t.title ?? "",
          amount: t.amount !== null && t.amount !== undefined ? String(t.amount) : "",
          type: (t.type as "INCOME" | "EXPENSE") || "",
          category: t.category ?? "",
          date: t.date ?? formatDateForInput(new Date()),
          description: t.description || rawText,
          rawInput: t.rawInput || rawText,
          needsReview: Boolean(t.needsReview),
          reasoning: t.reasoning,
        })
      );

      setDrafts(fallbackDrafts);

      toast.info("Parsed with local parser", {
        description: "Could not reach AI service; used local parser instead.",
      });
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsParsing(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // IME-safe Enter submission
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleParse();
    }
  };

  const handleSelectExample = (example: string) => {
    setInput(example);
    handleParse(example);
  };

  const handleDraftChange = (id: string, updated: Partial<QuickAddReviewDraft>) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updated } : d))
    );
  };

  const handleRemoveDraft = (id: string) => {
    setDrafts((prev) => {
      const next = prev.filter((d) => d.id !== id);
      if (next.length === 0) {
        toast.info("All drafts removed.");
      }
      return next;
    });
  };

  const handleAddDraft = () => {
    const newBlank: QuickAddReviewDraft = {
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: "",
      amount: "",
      type: "EXPENSE",
      category: "",
      date: formatDateForInput(new Date()),
      description: "",
      needsReview: true,
    };
    setDrafts((prev) => [...prev, newBlank]);
  };

  const handleSaveSuccess = () => {
    setDrafts([]);
    setInput("");
  };

  const handleClear = () => {
    setDrafts([]);
  };

  const handleOpenInDialog = (targetDraft?: QuickAddReviewDraft) => {
    const d = targetDraft || drafts[0];
    if (!d) return;

    const numAmount = Number(d.amount) || 0;
    const dateObj = d.date
      ? new Date(`${d.date}T00:00:00`)
      : new Date();

    setDialogTransaction({
      title: d.title,
      amount: numAmount,
      type: (d.type || "EXPENSE") as "INCOME" | "EXPENSE",
      category: d.category,
      date: dateObj,
      description: d.description,
    });
    setDialogOpen(true);
  };

  const handleDialogChange = (open: boolean) => {
    setDialogOpen(open);
  };

  return (
    <>
      <section
        aria-label="Quick Add Transaction"
        className="ai-border-beam relative isolate min-w-0 overflow-hidden rounded-[26px] border border-slate-200/70 bg-white/90 p-3.5 shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] backdrop-blur-md transition-all duration-200 hover:border-emerald-500/35 dark:border-[#5EE89C]/25 dark:bg-[#0E1D16] dark:shadow-sm dark:hover:border-[#5EE89C]/40 sm:p-6"
      >
        {/* Subtle mint / emerald ambient glow inside hero card */}
        <div
          className="pointer-events-none absolute -right-12 -top-20 size-56 rounded-full bg-gradient-to-br from-emerald-400/15 via-cyan-400/10 to-transparent blur-3xl dark:from-[#5EE89C]/12 dark:via-[#2DD4BF]/8"
          aria-hidden="true"
        />

        {/* Header / Eyebrow */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:border-[#264D39] dark:bg-[#12291E] dark:text-[#5EE89C]">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-[#5EE89C]" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500 dark:bg-[#5EE89C]" />
              </span>
              SMART PARSER AI • ENGLISH / HINGLISH
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Configurable Speech Language Selector */}
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-[#9BB3A7]">
              <label htmlFor="quick-add-speech-lang" className="sr-only">
                Speech recognition language
              </label>
              <span className="hidden text-[11px] font-medium text-slate-500 dark:text-[#5F7A6C] sm:inline">
                Voice:
              </span>
              <select
                id="quick-add-speech-lang"
                value={speechLanguage}
                onChange={(e) => setSpeechLanguage(e.target.value)}
                disabled={isListening}
                aria-label="Speech recognition language"
                className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-800 transition hover:border-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-60 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#F4F9F6] dark:hover:border-[#5EE89C]/40 dark:focus-visible:ring-[#5EE89C]"
              >
                {SPEECH_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-white text-slate-900 dark:bg-[#0E1D16] dark:text-[#F4F9F6]">
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Headline & Helper text */}
        <div className="relative z-10 mt-3.5 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C]">
            <Sparkles className="w-5 h-5 text-emerald-600 animate-pulse dark:text-[#5EE89C]" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-xl">
              What did you spend or earn?
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-[#9BB3A7] sm:text-sm">
              Describe transactions naturally or tap the mic — we extract amounts, categories, and dates instantly.
            </p>
          </div>
        </div>

        {/* Input & Action Bar */}
        <div className="relative z-10 mt-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleParse();
            }}
            className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
          >
            {/* Main Natural Language Input Field */}
            <div className="relative min-w-0 flex-1">
              <label htmlFor="quick-add-input" className="sr-only">
                Describe your transaction in plain English or Hinglish
              </label>

              <div className="relative flex items-center">
                <input
                  id="quick-add-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Try: Paid ₹500 for petrol today..."
                  className="h-11 sm:h-12 w-full min-w-0 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 pr-10 text-sm font-medium text-slate-900 transition placeholder:text-slate-400 focus:border-emerald-500 focus-visible:border-emerald-500 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-emerald-500/20 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] dark:placeholder:text-[#5F7A6C] dark:focus:border-[#5EE89C] dark:focus-visible:border-[#5EE89C] dark:focus-visible:ring-[#5EE89C]/20 sm:px-4 sm:text-base"
                />

                {input && (
                  <button
                    type="button"
                    onClick={() => {
                      setInput("");
                      setDrafts([]);
                    }}
                    aria-label="Clear input"
                    className="absolute right-3 p-1 text-slate-400 transition-colors hover:text-slate-700 dark:text-[#5F7A6C] dark:hover:text-[#F4F9F6]"
                  >
                    <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Microphone button & Action button */}
            <div className="flex w-full items-center gap-2 sm:w-auto shrink-0">
              <MicButton
                state={speechState}
                isListening={isListening}
                disabled={isParsing}
                onClick={() => toggleListening(input)}
              />

              <motion.button
                type="submit"
                disabled={isParsing}
                whileHover={isParsing ? undefined : { scale: 1.02 }}
                whileTap={isParsing ? undefined : { scale: 0.97 }}
                className="inline-flex h-11 sm:h-12 flex-1 sm:flex-initial cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-[#5EE89C] dark:text-[#05140C] dark:shadow-[0_0_20px_rgba(94,232,156,0.2)] dark:hover:bg-[#4AD688] dark:focus-visible:ring-[#5EE89C] dark:focus-visible:ring-offset-[#0E1D16] sm:px-5"
              >
                {isParsing ? (
                  <>
                    <Loader2 className="w-4 h-4 shrink-0 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                    <span className="text-xs sm:text-sm">Parsing with Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="text-xs sm:text-sm">Parse Transaction</span>
                  </>
                )}
              </motion.button>
            </div>
          </form>

          {/* Active Voice Listening Status Banner */}
          {isListening && (
            <div
              role="status"
              aria-live="polite"
              className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 animate-in fade-in slide-in-from-top-1 dark:border-[#FB7185]/20 dark:bg-[#FB7185]/10 dark:text-[#FB7185]"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-rose-500 opacity-75 dark:bg-[#FB7185]"></span>
                  <span className="relative inline-flex size-2 rounded-full bg-rose-600 dark:bg-[#FB7185]"></span>
                </span>
                <p className="truncate">
                  Listening in <span className="font-semibold">{currentLanguageObj.name}</span>... Speak now (e.g. &ldquo;Spent ₹250 on lunch&rdquo;)
                </p>
              </div>
              <button
                type="button"
                onClick={stopListening}
                className="shrink-0 rounded-md bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 hover:bg-rose-200 dark:bg-[#FB7185]/20 dark:text-[#FB7185] dark:hover:bg-[#FB7185]/30"
              >
                Stop
              </button>
            </div>
          )}

          {speechState === "processing" && (
            <div
              role="status"
              aria-live="polite"
              className="mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 animate-in fade-in dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C]"
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-emerald-600 dark:text-[#5EE89C]" strokeWidth={1.75} aria-hidden="true" />
              <span>Finalizing speech recognition...</span>
            </div>
          )}

          {/* Quick Suggestion Chips */}
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-[#5F7A6C]">
              Try:
            </span>
            {QUICK_EXAMPLES.map((example) => (
              <motion.button
                key={example}
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleSelectExample(example)}
                className="min-h-[30px] sm:min-h-7 cursor-pointer rounded-full border border-slate-200 bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 dark:border-[#1F3B2D] dark:bg-[#13261D] dark:text-[#9BB3A7] dark:hover:border-[#5EE89C]/35 dark:hover:bg-[#1A3327] dark:hover:text-[#F4F9F6] sm:text-xs"
              >
                {example}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Compact, Polished Editable Review Area */}
        {drafts.length > 0 && (
          <QuickAddReview
            drafts={drafts}
            draft={drafts[0]}
            onDraftChange={handleDraftChange}
            onRemoveDraft={handleRemoveDraft}
            onAddDraft={handleAddDraft}
            onSaveSuccess={handleSaveSuccess}
            onClear={handleClear}
            onOpenInDialog={handleOpenInDialog}
          />
        )}
      </section>

      {/* Controlled Handoff TransactionDialog */}
      <TransactionDialog
        open={dialogOpen}
        onOpenChange={handleDialogChange}
        onSuccess={() => {
          setDrafts([]);
          setInput("");
        }}
        transaction={dialogTransaction}
      />
    </>
  );
}

export default QuickAddCard;
