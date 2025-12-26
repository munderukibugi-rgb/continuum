
import React from 'react';

interface LogoProps {
  className?: string;
  animate?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = "w-32 h-32", animate = false }) => {
  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <div className={`relative w-full h-full ${animate ? 'animate-[pulse_4s_ease-in-out_infinite]' : ''}`}>
        <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full overflow-visible">
          <defs>
            {/* Watercolor Blur Filter */}
            <filter id="watercolor" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
              <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
            
            {/* Gradients for Petals */}
            <linearGradient id="petalgp" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9DB57D" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#7B8F5D" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="petal-yellow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F4C562" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#E5A93D" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="petal-orange" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E9834A" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#D46A2F" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="petal-teal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4AB0A7" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#2E8B83" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="petal-blue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#76B5C5" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#5A98A8" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="petal-darkblue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#87A9C7" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#6388A8" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="petal-purple" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A887BC" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#88629E" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="petal-lavender" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#CBB2D1" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#A58EB0" stopOpacity="0.4" />
            </linearGradient>
            
            {/* Center Icon Gradient */}
            <linearGradient id="seed-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EAB308" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>

          {/* Spiral Petals */}
          <g filter="url(#watercolor)" className={animate ? 'animate-[spin_40s_linear_infinite]' : ''} style={{ transformOrigin: '100px 100px' }}>
            {/* Green */}
            <path d="M100 100 C 100 60, 60 40, 70 20 C 85 10, 115 10, 130 20 C 140 35, 120 70, 100 100" fill="url(#petalgp)" transform="rotate(0, 100, 100)" style={{ mixBlendMode: 'multiply' }} />
            {/* Yellow */}
            <path d="M100 100 C 100 60, 60 40, 70 20 C 85 10, 115 10, 130 20 C 140 35, 120 70, 100 100" fill="url(#petal-yellow)" transform="rotate(45, 100, 100)" style={{ mixBlendMode: 'multiply' }} />
            {/* Orange */}
            <path d="M100 100 C 100 60, 60 40, 70 20 C 85 10, 115 10, 130 20 C 140 35, 120 70, 100 100" fill="url(#petal-orange)" transform="rotate(90, 100, 100)" style={{ mixBlendMode: 'multiply' }} />
            {/* Teal */}
            <path d="M100 100 C 100 60, 60 40, 70 20 C 85 10, 115 10, 130 20 C 140 35, 120 70, 100 100" fill="url(#petal-teal)" transform="rotate(135, 100, 100)" style={{ mixBlendMode: 'multiply' }} />
            {/* Light Blue */}
            <path d="M100 100 C 100 60, 60 40, 70 20 C 85 10, 115 10, 130 20 C 140 35, 120 70, 100 100" fill="url(#petal-blue)" transform="rotate(180, 100, 100)" style={{ mixBlendMode: 'multiply' }} />
            {/* Dark Blue */}
            <path d="M100 100 C 100 60, 60 40, 70 20 C 85 10, 115 10, 130 20 C 140 35, 120 70, 100 100" fill="url(#petal-darkblue)" transform="rotate(225, 100, 100)" style={{ mixBlendMode: 'multiply' }} />
            {/* Purple */}
            <path d="M100 100 C 100 60, 60 40, 70 20 C 85 10, 115 10, 130 20 C 140 35, 120 70, 100 100" fill="url(#petal-purple)" transform="rotate(270, 100, 100)" style={{ mixBlendMode: 'multiply' }} />
            {/* Lavender */}
            <path d="M100 100 C 100 60, 60 40, 70 20 C 85 10, 115 10, 130 20 C 140 35, 120 70, 100 100" fill="url(#petal-lavender)" transform="rotate(315, 100, 100)" style={{ mixBlendMode: 'multiply' }} />
          </g>

          {/* Central Flame / Seed Icon */}
          <g transform="translate(85, 80) scale(1.25)">
            <path d="M12 2C12 2 7 8 7 12C7 14.7614 9.23858 17 12 17C14.7614 17 17 14.7614 17 12C17 8 12 2 12 2ZM12 15C10.3431 15 9 13.6569 9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12C15 13.6569 13.6531 15 12 15Z" fill="url(#seed-grad)" />
            <path d="M12 4C12 4 10 7 10 9.5C10 10.8807 11.1193 12 12.5 12C13.8807 12 15 10.8807 15 9.5C15 7 12 4 12 4Z" fill="white" fillOpacity="0.4" />
          </g>
        </svg>
      </div>
    </div>
  );
};

export default Logo;
