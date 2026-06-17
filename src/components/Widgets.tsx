import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useCarbon } from '../contexts/CarbonContext';
import { useFloatingAnimation, useCountAnimation, useRipple } from '../hooks/useDraggable';
import { formatCarbonValueSmart } from '../lib/equivalenceEngine';

interface FloatingParticleProps {
  delay: number;
  size: number;
  x: number;
  color: string;
}

const FloatingParticle: React.FC<FloatingParticleProps> = ({ delay, size, x, color }) => {
  const [y, setY] = useState(-size);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setOpacity(0.6);
      const duration = 8000 + Math.random() * 4000;
      let start = Date.now();

      const animate = () => {
        const elapsed = Date.now() - start;
        const progress = elapsed / duration;

        if (progress >= 1) {
          setY(-size);
          setOpacity(0);
          setTimeout(() => {
            setOpacity(0.6);
            start = Date.now();
          }, 100);
        } else {
          setY(window.innerHeight * progress - size);
          setOpacity(0.6 * (1 - progress * 0.3));
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }, delay);

    return () => clearTimeout(timeout);
  }, [delay, size]);

  return (
    <div
      className="fixed pointer-events-none rounded-full z-0 blur-sm"
      style={{
        left: `${x}%`,
        top: y,
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        opacity,
        transition: 'opacity 0.5s ease-out',
      }}
      aria-hidden="true"
    />
  );
};

export const FloatingParticles: React.FC<{ count?: number }> = ({ count = 12 }) => {
  const particles = useMemo(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      delay: i * 500,
      size: 20 + Math.random() * 40,
      x: 5 + (i * (90 / count)),
      color: ['#10b981', '#14b8a6', '#34d399', '#6ee7b7', '#059669'][i % 5],
    })),
  [count]);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
      {particles.map(p => (
        <FloatingParticle key={p.id} {...p} />
      ))}
    </div>
  );
};

interface AnimatedOrbitProps {
  carbon: number;
  color: string;
  size: number;
  duration: number;
  delay: number;
}

const AnimatedOrbit: React.FC<AnimatedOrbitProps> = ({ carbon, color, size, duration, delay }) => {
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const animate = () => {
        setRotation(prev => (prev + 360 / duration) % 360);
        requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }, delay);
    return () => clearTimeout(timeout);
  }, [duration, delay]);

  return (
    <div
      className="absolute rounded-full border-2 border-dashed transition-all duration-300"
      style={{
        width: size,
        height: size,
        borderColor: color,
        transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
        opacity: 0.7 + (carbon / 100) * 0.3,
      }}
      aria-hidden="true"
    />
  );
};

export const CarbonOrbitVisualizer: React.FC = () => {
  const carbon = useCarbon();

  const totalValue = carbon.totalCarbon || 0;

  const orbits = useMemo(() => [
    { carbon: carbon.categoryBreakdown.transport?.value || 0, color: '#3b82f6', size: 120, duration: 300, delay: 0 },
    { carbon: carbon.categoryBreakdown.food?.value || 0, color: '#f97316', size: 160, duration: 400, delay: 100 },
    { carbon: carbon.categoryBreakdown.energy?.value || 0, color: '#eab308', size: 200, duration: 500, delay: 200 },
    { carbon: carbon.categoryBreakdown.shopping?.value || 0, color: '#a855f7', size: 240, duration: 600, delay: 300 },
    { carbon: carbon.categoryBreakdown.waste?.value || 0, color: '#ef4444', size: 280, duration: 700, delay: 400 },
    { carbon: carbon.categoryBreakdown.water?.value || 0, color: '#06b6d4', size: 320, duration: 800, delay: 500 },
  ], [carbon.categoryBreakdown]);

  return (
    <div className="relative flex items-center justify-center" style={{ width: 360, height: 360 }} role="img" aria-label="Animated carbon orbit visualization">
      {orbits.map((orbit, idx) => (
        <div key={idx} className="absolute left-1/2 top-1/2">
          <AnimatedOrbit {...orbit} />
          <div
            className="absolute w-3 h-3 rounded-full"
            style={{
              backgroundColor: orbit.color,
              left: `calc(50% + ${orbit.size / 2}px - 6px)`,
              top: 'calc(50% - 6px)',
              boxShadow: `0 0 10px ${orbit.color}`,
            }}
          />
        </div>
      ))}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center z-10">
        <p className="text-3xl font-bold text-gray-900">{formatCarbonValueSmart(totalValue)}</p>
        <p className="text-sm text-gray-500">Total Tracked</p>
      </div>
    </div>
  );
};

interface AnimatedProgressRingProps {
  progress: number;
  size: number;
  strokeWidth: number;
  color: string;
  backgroundColor?: string;
  label?: string;
  showValue?: boolean;
}

export const AnimatedProgressRing: React.FC<AnimatedProgressRingProps> = ({
  progress,
  size,
  strokeWidth,
  color,
  backgroundColor = '#e5e7eb',
  label,
  showValue = true,
}) => {
  const animatedProgress = useCountAnimation(progress, 1500);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedProgress / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
          opacity={0.3}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-300"
          style={{
            filter: `drop-shadow(0 0 6px ${color})`,
          }}
        />
      </svg>
      {showValue && (
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-gray-900">{Math.round(animatedProgress)}%</span>
          {label && <span className="text-xs text-gray-500">{label}</span>}
        </div>
      )}
    </div>
  );
};

interface RippleEffectProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const RippleButton: React.FC<RippleEffectProps> = ({ children, className = '', onClick }) => {
  const { ripples, createRipple } = useRipple();

  const handleClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    createRipple(e);
    onClick?.();
  }, [createRipple, onClick]);

  return (
    <button onClick={handleClick} className={`relative overflow-hidden ${className}`}>
      {children}
      {ripples.map(ripple => (
        <span
          key={ripple.id}
          className="absolute rounded-full bg-white/30 animate-ping"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
            width: 20,
            height: 20,
          }}
        />
      ))}
    </button>
  );
};

interface GlowingCardProps {
  children: React.ReactNode;
  glowColor?: string;
  className?: string;
}

export const GlowingCard: React.FC<GlowingCardProps> = ({
  children,
  glowColor = 'rgba(16, 185, 129, 0.3)',
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const floatingOffset = useFloatingAnimation(0);

  return (
    <div
      className={`relative rounded-2xl transition-all duration-300 ${className}`}
      style={{
        transform: `translateY(${floatingOffset * 0.5}px)`,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className="absolute inset-0 rounded-2xl transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at center, ${glowColor} 0%, transparent 70%)`,
          opacity: isHovered ? 1 : 0.5,
          filter: 'blur(20px)',
        }}
      />
      <div className="relative bg-white rounded-2xl shadow-lg border border-gray-100">
        {children}
      </div>
    </div>
  );
};

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  suffix = '',
  prefix = '',
  decimals = 0,
  className = '',
}) => {
  const displayValue = useCountAnimation(value, 1200);

  return (
    <span className={className}>
      {prefix}{displayValue.toFixed(decimals)}{suffix}
    </span>
  );
};

interface PulsingDotProps {
  color: string;
  size?: number;
  pulseSize?: number;
}

export const PulsingDot: React.FC<PulsingDotProps> = ({
  color,
  size = 12,
  pulseSize = 40,
}) => {
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div
        className="absolute rounded-full animate-ping"
        style={{
          width: pulseSize,
          height: pulseSize,
          left: -(pulseSize - size) / 2,
          top: -(pulseSize - size) / 2,
          backgroundColor: color,
          opacity: 0.4,
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: size,
          height: size,
          backgroundColor: color,
          boxShadow: `0 0 10px ${color}`,
        }}
      />
    </div>
  );
};

interface WaveAnimationProps {
  amplitude?: number;
  frequency?: number;
  color: string;
  height?: number;
}

export const WaveAnimation: React.FC<WaveAnimationProps> = ({
  amplitude = 20,
  frequency = 0.02,
  color,
  height = 100,
}) => {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const animate = () => {
      setOffset(prev => (prev + 2) % (Math.PI * 100));
      requestAnimationFrame(animate);
    };
    const id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, []);

  const generatePath = () => {
    const points = [];
    for (let x = 0; x <= 500; x += 5) {
      const y = height / 2 + Math.sin((x + offset) * frequency) * amplitude;
      points.push(`${x},${y}`);
    }
    return `M0,${height} L0,${height / 2} ${points.map((p, i) => i === 0 ? `L${p}` : ` L${p}`).join('')} L500,${height} Z`;
  };

  return (
    <svg viewBox={`0 0 500 ${height}`} className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="waveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.8" />
          <stop offset="100%" stopColor={color} stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path d={generatePath()} fill="url(#waveGradient)" />
    </svg>
  );
};

export default FloatingParticles;
