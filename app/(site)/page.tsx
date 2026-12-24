import { About } from "@/components/landing/about"
import { Navbar } from "@/components/landing/navbar"
import { BlogLatest } from "@/components/landing/blog-latest"
import Candidates from "@/components/shadcn-space/blocks/product-category-04/product-category"
import { ContactSection } from "@/components/landing/contact-section"
import { Faqs } from "@/components/landing/faqs"
import { Features } from "@/components/landing/features"
import { GovernmentPlatforms } from "@/components/landing/government-platforms"
import Hero78Page from "@/components/shadcn-space/blocks/hero-78"
import { Product } from "@/components/landing/product"
import { RolesGallery } from "@/components/landing/roles-gallery"
import { Testimonials } from "@/components/landing/testimonials"
import { getHomeInitialData } from "@/lib/api/server"

export default async function HomePage() {
  const initial = await getHomeInitialData()

  return (
    <>
      <Hero78Page showNavbar={false} navbar={<Navbar inline />} />
      <About />
      <Product />
      <Features />
      <RolesGallery />
      <Candidates initial={initial.candidates} />     {/* data from the admin: available candidates */}
      <GovernmentPlatforms />
      <Testimonials initial={initial.testimonials} />   {/* data from the admin: testimonials */}
      <BlogLatest initial={initial.blogs} />     {/* data from the admin: latest blog posts */}
      <Faqs />
      <ContactSection />
    </>
  )
}
