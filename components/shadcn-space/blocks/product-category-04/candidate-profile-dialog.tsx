"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { Tabs } from "@base-ui/react/tabs";
import { ChevronLeft, ChevronRight, Download, Mail, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { getCandidate } from "@/lib/api";
import type { CandidateProfile, CandidateSummary } from "@/lib/api";
import { cn } from "@/lib/utils";

const NOT_PROVIDED = "Not provided";

interface CandidateProfileDialogProps {
  candidate: CandidateSummary | null;
  onClose: () => void;
}

const CandidateProfileDialog = ({ candidate, onClose }: CandidateProfileDialogProps) => {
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
            aria-label="Close"
            className="absolute right-4 top-4 z-10 inline-flex size-9 items-center justify-center rounded-md bg-background/80 text-muted-foreground backdrop-blur transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </Dialog.Close>

          {shown && <CandidateProfileBody key={shown.id} summary={shown} />}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

const placeholderProfile = (summary: CandidateSummary): CandidateProfile => ({
  ...summary,
  location: "Riyadh, Saudi Arabia",
  preferred_work_country: "Saudi Arabia",
  gender: "Female",
  age: 32,
  status: "available",
  skills: ["Time management", "Customer service", "Teamwork", "Attention to detail"],
  education_level: "Secondary school certificate",
  languages: ["Arabic (basic)", "English"],
  city: "Riyadh",
  country: "Saudi Arabia",
  cv_url: null,
});

const CandidateProfileBody = ({ summary }: { summary: CandidateSummary }) => {
  const { data, loading } = useApi(
    () =>
      summary.id.startsWith("sample-")
        ? Promise.resolve(placeholderProfile(summary))
        : getCandidate(summary.id),
    [summary.id],
  );
  const profile = data;
  const images = [summary.profile_picture_url].filter(Boolean);

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-10 sm:py-10">
      <div className="grid gap-10 md:grid-cols-2 md:gap-12">
        <Gallery images={images} name={summary.full_name} />

        <div className="flex flex-col gap-6">
          <div className="space-y-3 pr-10">
            <Badge variant="secondary" className="w-fit">
              Available
            </Badge>
            <h2 className="text-3xl font-medium tracking-tight text-foreground">
              {summary.full_name}
            </h2>
            <p className="text-base text-muted-foreground">
              {summary.profession || NOT_PROVIDED}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y py-5 text-sm">
            <Fact label="Nationality" value={summary.nationality} />
            <Fact label="Current location" value={profile?.location ?? profile?.city ?? null} />
            <Fact label="Age" value={profile?.age ? `${profile.age} years` : null} />
            <Fact label="Gender" value={profile?.gender} />
            <Fact label="Years of experience" value={null} />
            <Fact label="Preferred country" value={profile?.preferred_work_country} />
          </dl>

          {loading && <Skeleton className="h-4 w-40" />}

          <div className="flex flex-wrap gap-3">
            <CvButton url={profile?.cv_url ?? null} loading={loading} />
            <Link
              href="/contact/"
              className={cn(buttonVariants({ variant: "default" }), "h-9 gap-2 rounded-lg px-5")}
            >
              <Mail className="size-4" />
              Contact / Enquire About Candidate
            </Link>
          </div>

          <ProfileTabs summary={summary} profile={profile} />
        </div>
      </div>
    </div>
  );
};

const Gallery = ({ images, name }: { images: string[]; name: string }) => {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];
  const hasMany = images.length > 1;

  const step = (delta: number) =>
    setIndex((i) => (i + delta + images.length) % images.length);

  return (
    <div className="flex flex-col gap-4">
      <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-muted">
        {current && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={current}
            alt={name}
            className="h-full w-full object-cover transition-opacity duration-300"
          />
        )}
        {hasMany && (
          <>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Previous photo"
              onClick={() => step(-1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Next photo"
              onClick={() => step(1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur"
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
              aria-label={`Show photo ${i + 1}`}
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

const CvButton = ({ url, loading }: { url: string | null; loading: boolean }) => {
  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        download
        className={cn(buttonVariants({ variant: "outline" }), "h-9 gap-2 rounded-lg px-5")}
      >
        <Download className="size-4" />
        Download CV
      </a>
    );
  }

  return (
    <Button type="button" variant="outline" disabled className="h-9 gap-2 rounded-lg px-5">
      <Download className="size-4" />
      {loading ? "Loading CV…" : "CV not available"}
    </Button>
  );
};

const ProfileTabs = ({
  summary,
  profile,
}: {
  summary: CandidateSummary;
  profile: CandidateProfile | null | undefined;
}) => {
  const skills = profile?.skills ?? [];
  const languages = profile?.languages ?? [];
  const place = [profile?.city, profile?.country].filter(Boolean).join(", ") || profile?.location;

  return (
    <Tabs.Root defaultValue="overview" className="flex flex-col gap-4">
      <Tabs.List className="flex gap-6 border-b">
        {[
          { value: "overview", label: "Overview" },
          { value: "experience", label: "Experience" },
          { value: "skills", label: "Skills & Qualifications" },
        ].map((tab) => (
          <Tabs.Tab
            key={tab.value}
            value={tab.value}
            className="-mb-px border-b-2 border-transparent pb-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-selected:border-foreground aria-selected:text-foreground"
          >
            {tab.label}
          </Tabs.Tab>
        ))}
      </Tabs.List>

      <Tabs.Panel value="overview" className="text-sm leading-7 text-muted-foreground">
        <p>
          {summary.full_name} is a {summary.profession || "candidate"}
          {summary.nationality ? ` from ${summary.nationality}` : ""}
          {place ? `, currently based in ${place}` : ""}.
        </p>
      </Tabs.Panel>

      <Tabs.Panel value="experience" className="text-sm leading-7 text-muted-foreground">
        <p>Employment history has not been added to this profile yet.</p>
        {profile?.preferred_work_country && (
          <p className="mt-2">Preferred work country: {profile.preferred_work_country}</p>
        )}
      </Tabs.Panel>

      <Tabs.Panel value="skills" className="flex flex-col gap-5 text-sm">
        <div className="space-y-2">
          <h3 className="font-medium text-foreground">Skills</h3>
          {skills.length ? (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge key={skill} variant="outline">{skill}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">{NOT_PROVIDED}</p>
          )}
        </div>
        <div className="space-y-2">
          <h3 className="font-medium text-foreground">Education &amp; qualifications</h3>
          <p className="text-muted-foreground">{profile?.education_level || NOT_PROVIDED}</p>
        </div>
        <div className="space-y-2">
          <h3 className="font-medium text-foreground">Languages</h3>
          {languages.length ? (
            <p className="text-muted-foreground">{languages.join(", ")}</p>
          ) : (
            <p className="text-muted-foreground">{NOT_PROVIDED}</p>
          )}
        </div>
      </Tabs.Panel>
    </Tabs.Root>
  );
};

const Fact = ({ label, value }: { label: string; value: string | null | undefined }) => (
  <div>
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="mt-1 font-medium text-foreground">{value || NOT_PROVIDED}</dd>
  </div>
);

export { CandidateProfileDialog };
