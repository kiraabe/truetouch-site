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
    id: "sourcing",
    label: "Talent Sourcing",
    time: "01",
    image: "/images/industry-domestic.webp",
    alt: "Domestic worker preparing a kitchen for the day",
  },
  {
    id: "selection",
    label: "Candidate Selection",
    time: "02",
    image: "/images/industry-skilled.webp",
    alt: "Warehouse supervisor reviewing logistics operations",
  },
  {
    id: "interview",
    label: "Interview & Approval",
    time: "03",
    image: "/images/industry-childcare.webp",
    alt: "Childcare professional caring for a baby",
  },
  {
    id: "documentation",
    label: "Documentation",
    time: "04",
    image: "/images/industry-culinary.webp",
    alt: "Private chef preparing a meal in a modern kitchen",
  },
  {
    id: "deployment",
    label: "Deployment",
    time: "05",
    image: "/images/industry-healthcare.webp",
    alt: "Caregiver supporting an older patient",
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
