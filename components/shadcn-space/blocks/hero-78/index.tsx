import type { ReactNode } from "react";
import Hero78 from "@/components/shadcn-space/blocks/hero-78/hero";
import type { NavLinkItem } from "@/components/shadcn-space/blocks/hero-78/navbar";
import type { Moment } from "@/components/shadcn-space/blocks/hero-78/data";

const navData: NavLinkItem[] = [
  { name: "Home", href: "/" },
  { name: "About", href: "/#about" },
  { name: "Candidates", href: "/#candidates" },
  { name: "Contact", href: "/#contact" },
];


const moments: Moment[] = [
  {
    id: "interview",
    label: "Interview & Approval",
    time: "01",
    image: "/images/industry-childcare.webp",
    objectPosition: "40% 20%",
    alt: "Childcare professional caring for a baby",
  },
  {
    id: "documentation",
    label: "Documentation",
    time: "02",
    image: "/images/industry-elderly-care.webp",
    objectPosition: "60% 20%",
    alt: "Caregiver supporting an older patient",
  },
  {
    id: "deployment",
    label: "Deployment",
    time: "03",
    image: "/images/industry-healthcare.webp",
    objectPosition: "50% 20%",
    alt: "Caregiver supporting an older patient",
  },
  {
    id: "team",
    label: "Our Team",
    time: "04",
    image: "/images/hero-team.webp",
    objectPosition: "50% 30%",
    alt: "TrueTouch team of caregivers and domestic staff",
  },
];

const Hero78Page = ({
  showNavbar = true,
  navbar,
}: {
  showNavbar?: boolean;
  navbar?: ReactNode;
}) => (
  <Hero78
    navData={navData}
    moments={moments}
    showNavbar={showNavbar}
    navbar={navbar}
  />
);

export default Hero78Page;
