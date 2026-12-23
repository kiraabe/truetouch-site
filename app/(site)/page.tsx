import { About } from "@/components/landing/about"
import { BlogLatest } from "@/components/landing/blog-latest"
import { Faqs } from "@/components/landing/faqs"
import { Features } from "@/components/landing/features"
import { GovernmentPlatforms } from "@/components/landing/government-platforms"
import Hero78Page from "@/components/shadcn-space/blocks/hero-78"
import { Pricing } from "@/components/landing/pricing"
import { Product } from "@/components/landing/product"
import { RolesGallery } from "@/components/landing/roles-gallery"
import { Team } from "@/components/landing/team"
import { Testimonials } from "@/components/landing/testimonials"

export default function HomePage() {
  return (
    <>
      <Hero78Page showNavbar={false} />
      <About />
      <Team />
      <Product />
      <RolesGallery />
      <Features />
      <Testimonials />   {/* data from the admin: testimonials */}
      <Pricing />
      <Faqs />
      <GovernmentPlatforms />
      <BlogLatest />     {/* data from the admin: latest blog posts */}
    </>
  )
}
