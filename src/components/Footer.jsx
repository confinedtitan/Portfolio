import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { HiHeart } from 'react-icons/hi';
import Magnetic from './Magnetic';
import { profile, socials } from '../data/portfolio';

export default function Footer() {
  return (
    <footer className="relative border-t border-white/5 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4">
          <span className="font-heading text-2xl font-bold gradient-text">{profile.monogram}</span>
          <div className="flex items-center gap-5">
            <Magnetic className="inline-flex">
              <a href={socials.github.href} target="_blank" rel="noopener noreferrer" className="text-[#94A3B8] hover:text-cyan-400 transition-colors" aria-label="GitHub">
                <FaGithub size={20} />
              </a>
            </Magnetic>
            <Magnetic className="inline-flex">
              <a href={socials.linkedin.href} target="_blank" rel="noopener noreferrer" className="text-[#94A3B8] hover:text-cyan-400 transition-colors" aria-label="LinkedIn">
                <FaLinkedin size={20} />
              </a>
            </Magnetic>
          </div>
          <p className="text-[#94A3B8] text-sm flex items-center gap-1.5">
            Designed & Built by <span className="text-cyan-400 font-medium">{profile.name}</span>
            <HiHeart size={14} className="text-red-400" aria-hidden="true" />
          </p>
          <p className="text-white/30 text-xs">© 2026 {profile.shortName}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
