import { About } from "@/components/landing/about"
import { BlogLatest } from "@/components/landing/blog-latest"
import { Faqs } from "@/components/landing/faqs"
import { Features } from "@/components/landing/features"
import { GovernmentPlatforms } from "@/components/landing/government-platforms"
import { Hero } from "@/components/landing/hero"
import { Pricing } from "@/components/landing/pricing"
import { Product } from "@/components/landing/product"
import { Testimonials } from "@/components/landing/testimonials"

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Product />
      <Features />
      <Testimonials />   {/* data from the admin: testimonials */}
      <Pricing />
      <Faqs />
      <GovernmentPlatforms />
      <BlogLatest />     {/* data from the admin: latest blog posts */}
    </>
  )
}
