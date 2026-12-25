"use client";

import { useState } from "react";
import { useLocalization } from "@/lib/localization";
import { Dialog } from "@base-ui/react/dialog";
import { Tabs } from "@base-ui/react/tabs";
import { ChevronLeft, ChevronRight, Download, Mail, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { getCandidate } from "@/lib/api";
import { apiUrl } from "@/lib/api/client";
import type { CandidateProfile, CandidateSummary } from "@/lib/api";
import { cn } from "@/lib/utils";
import { DbImage } from "@/components/ui/db-image";
import { siteConfig } from "@/lib/site-config";

interface CandidateProfileDialogProps {
  candidate: CandidateSummary | null;
  onClose: () => void;
}

const CandidateProfileDialog = ({ candidate, onClose }: CandidateProfileDialogProps) => {
  const { t } = useLocalization();
  const [shown, setShown] = useState<CandidateSummary | null>(candidate);
  if (candidate && candidate !== shown) setShown(candidate);

  return (
    <Dialog.Root open={candidate !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          className="fixed left-1/2 top-1/2 z-50 flex h-dvh w-full -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden bg-background text-foreground shadow-2xl outline-none transition duration-200 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 sm:h-[min(90dvh,840px)] sm:w-[min(72rem,calc(100vw-2rem))] sm:rounded-2xl sm:border"
        >
          <Dialog.Close
            aria-label={t("Close")}
            className="absolute end-4 top-4 z-10 inline-flex size-9 items-center justify-center rounded-md bg-background/80 text-muted-foreground backdrop-blur transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </Dialog.Close>

          {shown && <CandidateProfileBody key={shown.id} summary={shown} />}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

const WHATSAPP_NUMBER = siteConfig.contact.whatsapp.replace(/\D/g, "");

const whatsappEnquiryUrl = (
  summary: CandidateSummary,
  t: (source: string, values?: Record<string, string | number>) => string,
) => {
  const message = [
    t("Hello TrueTouch,"),
    "",
    t("I am interested in hiring the following candidate:"),
    "",
    t("Name: ${name}", { name: summary.full_name }),
    t("Profession: ${profession}", { profession: summary.profession ?? t("N/A") }),
    t("Nationality: ${nationality}", { nationality: summary.nationality ?? t("N/A") }),
    t("Preferred Country: ${country}", { country: summary.preferred_work_country ?? t("N/A") }),
    "",
    t("Could you please provide more information about this candidate and the recruitment process?"),
    "",
    t("Thank you."),
  ].join("\n");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};

const CandidateProfileBody = ({ summary: initialSummary }: { summary: CandidateSummary }) => {
  const { locale, t } = useLocalization();
  const { data, loading } = useApi(
    () => getCandidate(initialSummary.id, locale),
    [initialSummary.id, locale],
  );
  const profile = data;
  const summary = profile ?? initialSummary;
  const images = [summary.profile_picture_url].filter(Boolean);
  const facts = [
    { label: "Nationality", value: summary.nationality },
    {
      label: "Current location",
      value: [summary.location, profile?.city, profile?.country]
        .filter((part): part is string => Boolean(part?.trim()))
        .filter((part, index, parts) => parts.indexOf(part) === index)
        .join(", "),
    },
    { label: "Age", value: summary.age ? t("${age} years", { age: summary.age }) : null },
    { label: "Gender", value: summary.gender },
    { label: "Religion", value: summary.religion },
    { label: "Marital status", value: profile?.marital_status },
    { label: "Preferred work country", value: summary.preferred_work_country },
  ].filter(({ value }) => Boolean(value?.trim()));

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-10 sm:py-10">
      <div className="grid gap-10 md:grid-cols-2 md:gap-12">
        <Gallery images={images} name={summary.full_name} />

        <div className="flex flex-col gap-6">
          <div className="space-y-3 pe-10">
            <Badge variant="secondary" className="w-fit">
              {t("Available")}
            </Badge>
            <h2 className="text-3xl font-medium tracking-tight text-foreground">
              {summary.full_name}
            </h2>
            {summary.profession && (
              <p className="text-base text-muted-foreground">
                {summary.profession}
              </p>
            )}
          </div>

          {facts.length > 0 && (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y py-5 text-sm">
              {facts.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-muted-foreground">{t(label)}</dt>
                  <dd className="mt-1 font-medium text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {loading && <Skeleton className="h-4 w-40" />}

          <div className="flex flex-wrap gap-3">
            <CvButton name={summary.full_name} url={profile?.cv_url ?? null} loading={loading} />
            <a
              href={whatsappEnquiryUrl(summary, t)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "default" }), "h-9 gap-2 rounded-lg px-5 text-white")}
            >
              <Mail className="size-4" />
              {t("Contact / Enquire About Candidate")}
            </a>
          </div>

          <ProfileTabs summary={summary} profile={profile} />
        </div>
      </div>
    </div>
  );
};

const Gallery = ({ images, name }: { images: string[]; name: string }) => {
  const { t } = useLocalization();
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];
  const hasMany = images.length > 1;

  const step = (delta: number) =>
    setIndex((i) => (i + delta + images.length) % images.length);

  return (
    <div className="flex flex-col gap-4">
      <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-muted">
        <DbImage
          src={current}
          alt={name}
          hideIfBroken
          className="h-full w-full object-cover transition-opacity duration-300"
        />
        {hasMany && (
          <>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("Previous photo")}
              onClick={() => step(-1)}
              className="absolute start-3 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("Next photo")}
              onClick={() => step(1)}
              className="absolute end-3 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur"
            >
              <ChevronRight className="size-4" />
            </Button>
          </>
        )}
      </div>

      {hasMany && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              aria-label={t("Show photo ${i + 1}", { "i + 1": i + 1 })}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "size-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors",
                i === index ? "border-foreground" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const fetchCvBlob = async (url: string) => {
  const sources = [url, apiUrl(`/api/proxy-file?url=${encodeURIComponent(url)}`)];
  for (const source of sources) {
    try {
      const response = await fetch(source);
      if (response.ok) return await response.blob();
    } catch {
      // Try the next source.
    }
  }
  throw new Error("CV unavailable");
};

const CvButton = ({
  name,
  url,
  loading,
}: {
  name: string;
  url: string | null;
  loading: boolean;
}) => {
  const { t } = useLocalization();
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  if (loading && !url) return <Skeleton className="h-9 w-32" />;

  const download = async () => {
    if (!url) {
      setError(t("CV not available."));
      return;
    }
    setDownloading(true);
    setError(null);
    try {
      const blob = await fetchCvBlob(url);
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = t("${name} CV.pdf", { name });
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      setError(t("CV could not be downloaded. Please try again."));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={download}
        disabled={downloading}
        className={cn(buttonVariants({ variant: "outline" }), "h-9 w-fit gap-2 rounded-lg px-5")}
      >
        <Download className="size-4" />
        {t("Download CV")}
      </button>
      {error && (
        <p role="status" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

const ProfileTabs = ({
  summary,
  profile,
}: {
  summary: CandidateSummary;
  profile: CandidateProfile | null | undefined;
}) => {
  const { t } = useLocalization();
  const skills = summary.skills;
  const languages = profile?.languages ?? [];
  const place = [profile?.city, profile?.country].filter(Boolean).join(", ") || summary.location;
  const overview = [
    summary.profession,
    summary.nationality ? t("from ${nationality}", { nationality: summary.nationality }) : null,
    place ? t("based in ${place}", { place }) : null,
  ].filter(Boolean);
  const hasQualifications =
    skills.length > 0 || languages.length > 0 || Boolean(profile?.education_level);

  if (!overview.length && !hasQualifications) return null;

  return (
    <Tabs.Root defaultValue="overview" className="flex flex-col gap-4">
      <Tabs.List className="flex gap-6 border-b">
        <Tabs.Tab
          value="overview"
          className="-mb-px border-b-2 border-transparent pb-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-selected:border-foreground aria-selected:text-foreground"
        >
          {t("Overview")}
        </Tabs.Tab>
        {hasQualifications && (
          <Tabs.Tab
            value="skills"
            className="-mb-px border-b-2 border-transparent pb-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-selected:border-foreground aria-selected:text-foreground"
          >
            {t("Skills & Qualifications")}
          </Tabs.Tab>
        )}
      </Tabs.List>

      <Tabs.Panel value="overview" className="text-sm leading-7 text-muted-foreground">
        {overview.length > 0 && <p>{overview.join(", ")}.</p>}
      </Tabs.Panel>

      {hasQualifications && (
        <Tabs.Panel value="skills" className="flex flex-col gap-5 text-sm">
          {skills.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-medium text-foreground">{t("Skills")}</h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <Badge key={skill} variant="outline">{skill}</Badge>
                ))}
              </div>
            </div>
          )}
          {profile?.education_level && (
            <div className="space-y-2">
              <h3 className="font-medium text-foreground">{t("Education & qualifications")}</h3>
              <p className="text-muted-foreground">{profile.education_level}</p>
            </div>
          )}
          {languages.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-medium text-foreground">{t("Languages")}</h3>
              <p className="text-muted-foreground">{languages.join(", ")}</p>
            </div>
          )}
        </Tabs.Panel>
      )}
    </Tabs.Root>
  );
};

export { CandidateProfileDialog };
