import { BlogLatest } from "@/components/landing/blog-latest"
import { Faqs } from "@/components/landing/faqs"
import { Features } from "@/components/landing/features"
import { Hero } from "@/components/landing/hero"
import { Pricing } from "@/components/landing/pricing"
import { Product } from "@/components/landing/product"
import { Testimonials } from "@/components/landing/testimonials"

export default function HomePage() {
  return (
    <>
      <Hero />
      <Product />
      <Features />
      <Testimonials />   {/* data from the admin: testimonials */}
      <Pricing />
      <Faqs />
      <BlogLatest />     {/* data from the admin: latest blog posts */}
    </>
  )
}
