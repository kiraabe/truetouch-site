// One place for the site-wide content. Edit the values; leave a field empty to hide it.

export const siteConfig = {
  name: "TrueTouch",
  tagline: "Your tagline goes here",
  description: "A short description of the business, shown in the footer and in search results.",

  contact: {
    email: "",
    phone: "",
    address: "",
    hours: "",
  },

  // Footer social icons. Keys: facebook, instagram, linkedin, twitter, youtube, telegram, whatsapp, tiktok
  socials: [] as { label: string; href: string; icon: "facebook" | "instagram" | "linkedin" | "twitter" | "youtube" | "telegram" | "whatsapp" | "tiktok" }[],
}

// Content of the /about page.
export const aboutContent = {
  eyebrow: "ABOUT US",
  title: "Who we are",
  intro: "Write a one or two sentence introduction about the business here.",
  story: [
    "Use this area to tell your story: when you started, what you do and who you do it for.",
    "Add as many paragraphs as you need. Each item in this list becomes one paragraph.",
  ],
  valuesTitle: "What we stand for",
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
