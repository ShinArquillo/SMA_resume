import Header from '@/components/Header'
import Hero from '@/components/Hero'
import Background from '@/components/Background'
import TechnicalSkills from '@/components/TechnicalSkills'
import Experience from '@/components/Experience'
import Projects from '@/components/Projects'
import Footer from '@/components/Footer'
import SmoothScroll from '@/components/SmoothScroll'
import ChatBot from '@/components/ChatBot'
import SectionIndex from '@/components/SectionIndex'
import Sky from '@/components/Sky'

export default function Home() {
  return (
    <>
      <a href="#experience" className="skip-link btn btn-primary">
        Skip to content
      </a>
      <SmoothScroll />
      <Sky />
      <SectionIndex />
      <Header />
      <main id="main">
        <Hero />
        <Experience />
        <Projects />
        <TechnicalSkills />
        <Background />
      </main>
      <Footer />
      <ChatBot />
    </>
  )
}
