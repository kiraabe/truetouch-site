"use client";

import { useEffect, useState } from "react";
import { Cookie, Settings2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { useLocalization } from "@/lib/localization";
import {
  getCookieConsent,
  onOpenCookiePreferences,
  saveCookieConsent,
  useCookieConsent,
} from "@/lib/cookie-consent";

const cookieCategories = [
  {
    key: "necessary",
    label: "Necessary",
    description: "Needed for the site to work, such as security and form submission. Always on.",
  },
  {
    key: "analytics",
    label: "Analytics",
    description: "Helps us understand how visitors use the site so we can improve it.",
  },
  {
    key: "marketing",
    label: "Marketing",
    description: "Used to show relevant content and measure outreach campaigns.",
  },
] as const;

const CookieConsent = () => {
  const { t } = useLocalization();
  const consent = useCookieConsent();
  const [delayPassed, setDelayPassed] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [draft, setDraft] = useState({ analytics: false, marketing: false });

  useEffect(() => {
    const timer = setTimeout(() => setDelayPassed(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    return onOpenCookiePreferences(() => {
      const current = getCookieConsent();
      setDraft({ analytics: current?.analytics ?? false, marketing: current?.marketing ?? false });
      setCustomizing(true);
      setManualOpen(true);
    });
  }, []);

  const open = (consent === null && delayPassed) || manualOpen;

  const save = (choice: { analytics: boolean; marketing: boolean }, message: string) => {
    saveCookieConsent(choice);
    setManualOpen(false);
    setCustomizing(false);
    toast.success(t(message), { position: "top-right" });
  };

  const acceptAll = () => save({ analytics: true, marketing: true }, "Cookies accepted.");
  const rejectNonEssential = () =>
    save({ analytics: false, marketing: false }, "Non-essential cookies rejected.");
  const savePreferences = () => save(draft, "Cookie preferences saved.");

  const closeManually = () => {
    setManualOpen(false);
    setCustomizing(false);
  };

  return (
    <div
      role="region"
      aria-label={t("Cookie consent")}
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 p-4 transition-all duration-500 sm:p-6",
        open ? "visible translate-y-0 opacity-100" : "invisible translate-y-full opacity-0 pointer-events-none"
      )}
    >
      <div className="relative mx-auto max-w-4xl rounded-2xl border bg-background p-5 shadow-lg md:p-6">
        {consent !== null && (
          <button
            type="button"
            aria-label={t("Close cookie preferences")}
            onClick={closeManually}
            className="absolute right-3 top-3 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}

        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3 pr-6 md:pr-0">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
              <Cookie className="size-4 text-secondary-foreground" />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-foreground">{t("We value your privacy")}</h2>
              <p className="text-sm text-muted-foreground">
                {t("We use necessary cookies to run this site. With your permission, we also use analytics and marketing cookies. You can change your choice any time from the footer.")}
              </p>
            </div>
          </div>

          {!customizing && (
            <div className="flex flex-col gap-2 sm:flex-row md:shrink-0">
              <Button variant="ghost" onClick={() => setCustomizing(true)} className="rounded-lg">
                <Settings2 />
                {t("Customize")}
              </Button>
              <Button variant="outline" onClick={rejectNonEssential} className="rounded-lg">
                {t("Reject Non-Essential")}
              </Button>
              <Button onClick={acceptAll} className="rounded-lg">
                {t("Accept All")}
              </Button>
            </div>
          )}
        </div>

        {customizing && (
          <div className="mt-5 space-y-4">
            <ul className="divide-y rounded-xl border">
              {cookieCategories.map((category) => {
                const isNecessary = category.key === "necessary";
                const checked = isNecessary ? true : draft[category.key];
                return (
                  <li key={category.key} className="flex items-center justify-between gap-4 p-4">
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium text-foreground">{t(category.label)}</p>
                      <p className="text-sm text-muted-foreground">{t(category.description)}</p>
                    </div>
                    <Switch
                      aria-label={t("${category.label} cookies", { "category.label": t(category.label) })}
                      checked={checked}
                      disabled={isNecessary}
                      onCheckedChange={(value) =>
                        setDraft((prev) => ({ ...prev, [category.key]: value }))
                      }
                    />
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={rejectNonEssential} className="rounded-lg">
                {t("Reject Non-Essential")}
              </Button>
              <Button variant="secondary" onClick={savePreferences} className="rounded-lg">
                {t("Save Preferences")}
              </Button>
              <Button onClick={acceptAll} className="rounded-lg">
                {t("Accept All")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CookieConsent;
