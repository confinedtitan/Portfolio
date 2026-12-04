import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { CornerPluses, EdgePluses } from './ui/CornerPluses';
import SectionHeading from './ui/SectionHeading';

const skillGroups = [
  {
    icon: '💻',
    title: 'Languages',
    skills: ['Java','Python'],
  },
  {
    icon: '⚛️',
    title: 'Frameworks',
    skills: ['Spring Boot', 'React', 'Node.js', 'Django', 'React Native', 'Next.js', 'FastAPI'],
  },
  {
    icon: '🛠️',
    title: 'Tools & DevOps',
    skills: ['Docker', 'Git', 'Maven', 'Postman', 'VS Code', 'Android Studio', 'Figma'],
  },
  {
    icon: '🗄️',
    title: 'Database',
    skills: ['SQL', 'Firebase', 'PostgreSQL'],
  },
  {
    icon: '🌐',
    title: 'Spoken Languages',
    skills: ['English', 'Tamil', 'Hindi', 'Kannada', 'Telugu'],
  },
];

export default function Skills() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="skills" ref={ref} className="py-24 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <SectionHeading eyebrow="My Arsenal" text="Skills" />
        </motion.div>

        {/* Skills Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {skillGroups.map((group, i) => (
            <motion.div
              key={group.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.1 }}
              className="plus-card p-6 hover:border-white/20 transition-all duration-300 group"
            >
              <CornerPluses />
              <div className="relative flex items-center gap-3 pb-4 mb-5 -mx-6 px-6 border-b border-white/10">
                <EdgePluses position="bottom" />
                <span className="text-2xl">{group.icon}</span>
                <h3 className="font-heading text-lg font-semibold text-white">{group.title}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span
                    key={skill}
                    className="skill-pill"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
