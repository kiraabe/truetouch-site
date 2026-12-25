// One place for the site-wide content. Edit the values; leave a field empty to hide it.

export const siteConfig = {
  name: "TrueTouch",
  tagline: "Recruitment services in Saudi Arabia",
  description: "Recruitment of domestic and professional workers for households and businesses in Saudi Arabia.",

  contact: {
    email: "info@truetouchaddis.com",
    phones: ["094 842 9999", "+251 11 127 6627"],
    whatsapp: "+251 94 842 9999",
    address: "Addis Ababa, Ethiopia",
    hours: "",
  },

  // Footer social icons. Keys: facebook, instagram, linkedin, twitter, youtube, telegram, whatsapp, tiktok
  socials: [
    { label: "Facebook", href: "https://www.facebook.com", icon: "facebook" },
    { label: "Instagram", href: "https://www.instagram.com", icon: "instagram" },
    { label: "LinkedIn", href: "https://www.linkedin.com", icon: "linkedin" },
    { label: "TikTok", href: "https://www.tiktok.com", icon: "tiktok" },
    { label: "YouTube", href: "https://www.youtube.com", icon: "youtube" },
  ] as { label: string; href: string; icon: "facebook" | "instagram" | "linkedin" | "twitter" | "youtube" | "telegram" | "whatsapp" | "tiktok" }[],
}

// Content of the /about page.
export const aboutContent = {
  eyebrow: "ABOUT US",
  title: "Who We Are",
  intro: "Write a one or two sentence introduction about the business here.",
  story: [
    "Use this area to tell your story: when you started, what you do and who you do it for.",
    "Add as many paragraphs as you need. Each item in this list becomes one paragraph.",
  ],
  valuesTitle: "What We Stand For",
  values: [
    { title: "Value one", text: "Describe the first thing you care about." },
    { title: "Value two", text: "Describe the second thing you care about." },
    { title: "Value three", text: "Describe the third thing you care about." },
  ],
  stats: [
    { value: "00", label: "First number" },
    { value: "00", label: "Second number" },
    { value: "00", label: "Third number" },
  ],
}
