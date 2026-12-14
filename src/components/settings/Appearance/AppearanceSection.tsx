"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { usePersonalSettings, type AppearanceMode } from "../SettingsProvider";

const options: {
  value: AppearanceMode;
  label: string;
  description: string;
  icon: typeof Sun;
}[] = [
  { value: "light", label: "Light", description: "Bright and clear", icon: Sun },
  { value: "dark", label: "Dark", description: "Easy on the eyes", icon: Moon },
  { value: "system", label: "System", description: "Follow your device", icon: Monitor },
];

const AppearanceSection = () => {
  const { settings, updateSettings } = usePersonalSettings();

  return (
    <section className="settings-surface min-w-0 rounded-[26px] border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)] sm:p-6">
      <div className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-emerald-700 dark:text-[#5EE89C]">Workspace</p>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6]">Appearance</h2>
        <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-[#9BB3A7]">Choose a theme for your dashboard. Your choice is saved on this device.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {options.map(({ value, label, description, icon: Icon }) => {
          const selected = settings.appearance === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => updateSettings({ appearance: value })}
              className={`relative flex min-h-28 min-w-0 flex-col items-start justify-between rounded-2xl border p-4 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8FAFC] dark:focus-visible:ring-[#5EE89C] dark:focus-visible:ring-offset-[#08140E] ${
                selected
                  ? "border-emerald-500 bg-emerald-50 text-slate-900 shadow-sm dark:border-[#5EE89C] dark:bg-[#12291E] dark:text-[#F4F9F6] dark:shadow-[0_10px_25px_-20px_rgba(94,232,156,0.5)]"
                  : "border-slate-200 bg-slate-50/80 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-slate-900 dark:border-[#1C3629] dark:bg-[#13261D] dark:text-[#9BB3A7] dark:hover:border-[#5EE89C]/35 dark:hover:bg-[#183024] dark:hover:text-[#F4F9F6]"
              }`}
            >
              <span className="flex w-full items-center justify-between gap-3">
                <span className={`flex size-10 items-center justify-center rounded-xl ${selected ? "border border-emerald-200 bg-white text-emerald-600 dark:border-[#264D39] dark:bg-[#0E1D16] dark:text-[#5EE89C]" : "bg-white text-slate-500 dark:bg-[#0E1D16] dark:text-[#9BB3A7]"}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {selected && <Check className="size-4 text-emerald-600 dark:text-[#5EE89C]" aria-hidden="true" />}
              </span>
              <span className="mt-4">
                <span className="block text-sm font-bold text-slate-900 dark:text-[#F4F9F6]">{label}</span>
                <span className="mt-0.5 block text-xs text-slate-600 dark:text-[#9BB3A7]">{description}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs leading-5 text-slate-600 dark:border-[#1C3629] dark:bg-[#13261D] dark:text-[#9BB3A7]">
        {settings.appearance === "system"
          ? "System mode updates automatically when your device theme changes."
          : `${settings.appearance === "dark" ? "Dark" : "Light"} mode is active across your signed-in workspace.`}
      </p>
    </section>
  );
};

export default AppearanceSection;
