import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export function Logo({ className, size = 'md', showText = false }: LogoProps) {
  const dimensions = { sm: { box: 28, icon: 16, text: 'text-sm' }, md: { box: 36, icon: 20, text: 'text-lg' }, lg: { box: 44, icon: 24, text: 'text-xl' } };
  const d = dimensions[size];

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className={cn('relative flex-shrink-0')} style={{ width: d.box, height: d.box }}>
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-lg shadow-primary-500/25" />
        <svg className="relative w-full h-full p-[18%]" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Left hemisphere */}
          <path d="M38 48c0-8 6-14 14-14 2 0 4 0 6 1-1 3-2 6-2 9 0 7 3 12 8 16-3 2-6 4-10 5-3 1-6 1-9 0-5-2-7-7-7-12V48z" fill="white" opacity="0.9"/>
          {/* Right hemisphere */}
          <path d="M82 48c0-8-6-14-14-14-2 0-4 0-6 1 1 3 2 6 2 9 0 7-3 12-8 16 3 2 6 4 10 5 3 1 6 1 9 0 5-2 7-7 7-12V48z" fill="white" opacity="0.6"/>
          {/* Center bridge */}
          <path d="M52 35c3-1 6-1 8 0 2 3 4 6 4 10 0 5-2 9-4 12-3-2-5-6-5-11 0-4 1-7 3-11h-6z" fill="white" opacity="0.3"/>
          {/* Lightning bolt */}
          <path d="M58 62l-6 14h6l-4 18 16-22h-8l6-10z" fill="white" opacity="0.95"/>
          {/* Connection dots */}
          <circle cx="40" cy="58" r="3" fill="white" opacity="0.4"/>
          <circle cx="80" cy="58" r="3" fill="white" opacity="0.4"/>
        </svg>
      </div>
      {showText && <span className={cn('font-bold tracking-tight', d.text)}>TeamWeave Memory</span>}
    </div>
  );
}
