import { motion } from 'framer-motion';
import { staggerContainer, fadeIn, scaleIn } from '../utils/motion';
import { useRef } from 'react';
import Stack from './Stack';
import { CornerPluses, PlusMark } from './ui/CornerPluses';
import SectionHeading from './ui/SectionHeading';
import photo1 from '../assets/photo1.webp';
import photo2 from '../assets/photo2.webp';
import photo3 from '../assets/photo3.webp';
import photo4 from '../assets/photo4.webp';

const stackImages = [
  photo1,
  photo2,
  photo3,
  photo4,
];

const stats = [
  { number: '4+', label: 'Hackathon Teams Led' },
  { number: '1st', label: 'Place — Inter-College Tech Competition' },
  { number: '4+', label: 'Production Projects' },
  { number: '1', label: 'Internship' },
];

export default function About() {
  const ref = useRef(null);

  return (
    <section id="about" ref={ref} className="py-24 relative overflow-hidden">
      {/* Subtle background */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          variants={fadeIn('up', 0.1)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
        >
          <SectionHeading eyebrow="Who I Am" text="About Me" />
        </motion.div>

          <motion.div
            variants={staggerContainer(0.2, 0.2)}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center"
          >
          {/* Left — Profile Image Stack */}
          <motion.div
            variants={fadeIn('right', 0.3)}
            className="flex justify-center lg:justify-center"
          >
            <div className="relative">
              <div className="w-[320px] h-96 sm:w-[480px] sm:h-[450px]" style={{ perspective: 1000 }}>
                <Stack
                  randomRotation={false}
                  sensitivity={180}
                  sendToBackOnClick={true}
                  cards={stackImages.map((src, i) => (
                    <div
                      key={i}
                      className="w-full h-full p-[2px] bg-gradient-to-br from-cyan-400 to-purple-500 rounded-2xl"
                      style={{ boxShadow: '0 0 30px rgba(6,182,212,0.25)' }}
                    >
                      <div className="w-full h-full rounded-[14px] overflow-hidden bg-black">
                        <img
                          src={src}
                          alt={`Activity ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  ))}
                  autoplay
                  autoplayDelay={3500}
                />
              </div>
            </div>
          </motion.div>

          {/* Right — Bio + Stats */}
          <motion.div
            variants={fadeIn('left', 0.4)}
            className="flex flex-col"
          >
            <h3 className="font-heading text-2xl font-bold text-white mb-4">
              Building with purpose, shipping with precision.
            </h3>
            <p className="text-[#94A3B8] leading-relaxed mb-4">
              Final-year B.Tech Information Technology student with hands-on experience in software development, web technologies,
and building practical applications. Proficient in programming, application development, and working with modern
frameworks, databases, and APIs. Experienced in collaborative project development, problem-solving, and exploring
AI-driven solutions. Adaptable and eager to learn new technologies while contributing to real-world software solutions.
            </p>
            <p className="text-[#94A3B8] leading-relaxed mb-8">
              I've built a PropTech SaaS platform for property management, CineTrack (a full-stack movie discovery platform with Spring Boot and React), a privacy-first
              AI adaptive learning system with end-to-end encryption, and a full-stack
              membership portal for a temple trust — complete with a custom Tamil phonetic
              input engine I built from scratch, zero dependencies and various other production-grade projects.
            </p>

            <motion.div
              variants={staggerContainer(0.1, 0.5)}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              className="relative border border-white/10 bg-white/5 backdrop-blur-md grid grid-cols-1 sm:grid-cols-2"
            >
              <CornerPluses />
              <PlusMark className="left-0 top-1/2 -translate-x-1/2 -translate-y-1/2" />
              <PlusMark className="right-0 top-1/2 translate-x-1/2 -translate-y-1/2" />
              <PlusMark className="hidden sm:block left-1/2 top-0 -translate-x-1/2 -translate-y-1/2" />
              <PlusMark className="hidden sm:block left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2" />
              <PlusMark className="hidden sm:block left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
              <PlusMark className="sm:hidden left-0 top-1/4 -translate-x-1/2 -translate-y-1/2" />
              <PlusMark className="sm:hidden right-0 top-1/4 translate-x-1/2 -translate-y-1/2" />
              <PlusMark className="sm:hidden left-0 top-3/4 -translate-x-1/2 -translate-y-1/2" />
              <PlusMark className="sm:hidden right-0 top-3/4 translate-x-1/2 -translate-y-1/2" />
              {stats.map((stat, i) => {
                const borderClasses = [
                  'border-b border-white/10 sm:border-r',
                  'border-b border-white/10',
                  'border-b sm:border-b-0 border-white/10 sm:border-r',
                  '',
                ][i];
                return (
                  <motion.div
                    key={stat.label}
                    variants={scaleIn(0)}
                    className={`p-5 text-center hover:bg-white/[0.04] transition-colors duration-300 ${borderClasses}`}
                  >
                    <p className="font-heading text-3xl font-bold text-cyan-400 mb-1">{stat.number}</p>
                    <p className="text-[#94A3B8] text-sm">{stat.label}</p>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
