import { About } from "@/components/landing/about"
import { BlogLatest } from "@/components/landing/blog-latest"
import Candidates from "@/components/shadcn-space/blocks/product-category-04/product-category"
import { ContactSection } from "@/components/landing/contact-section"
import { Faqs } from "@/components/landing/faqs"
import { Features } from "@/components/landing/features"
import { GovernmentPlatforms } from "@/components/landing/government-platforms"
import Hero78Page from "@/components/shadcn-space/blocks/hero-78"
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
      <Candidates />     {/* data from the admin: available candidates */}
      <Features />
      <Testimonials />   {/* data from the admin: testimonials */}
      <Faqs />
      <GovernmentPlatforms />
      <BlogLatest />     {/* data from the admin: latest blog posts */}
      <ContactSection />
    </>
  )
}
