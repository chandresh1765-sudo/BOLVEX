import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const SIZE_CLASSES = {
  xs: 'h-7',
  sm: 'h-8',
  md: 'h-10',
  lg: 'h-14',
  xl: 'h-14 sm:h-20',
};

const WORDMARK_SRC = {
  dark: '/assets/bolvex-logo.png', // navy wordmark for light backgrounds
  light: '/assets/bolvex-logo-light.png', // light wordmark for dark backgrounds
};

const LETTERMARK_SRC = {
  dark: '/assets/bolvex-mark.png',
  light: '/assets/bolvex-mark-light.png',
};

/**
 * Official BOLVEX brand logo. Links back to the homepage.
 *
 * variant: 'auto' (matches active theme) | 'dark' (for light surfaces) | 'light' (for dark surfaces)
 * compact: show only the standalone B lettermark
 * compactOnMobile: B lettermark on small screens, full logo from sm upwards
 */
export function BrandLogo({
  variant = 'auto',
  size = 'md',
  compact = false,
  compactOnMobile = false,
  className = '',
  linkTo = '/',
  showTagline = false,
}) {
  const { isDark } = useTheme();
  const tone = variant === 'dark' || variant === 'light' ? variant : isDark ? 'light' : 'dark';
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const imageClass = 'h-full w-auto max-w-full object-contain';

  return (
    <Link
      to={linkTo}
      aria-label="BOLVEX — Home"
      className={`inline-flex shrink-0 items-center rounded-md select-none transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8] ${sizeClass} ${className}`}
    >
      {compact ? (
        <img
          src={LETTERMARK_SRC[tone]}
          alt="BOLVEX"
          className={imageClass}
          draggable="false"
        />
      ) : compactOnMobile ? (
        <>
          <img
            src={LETTERMARK_SRC[tone]}
            alt="BOLVEX"
            className={`${imageClass} sm:hidden`}
            draggable="false"
          />
          <img
            src={WORDMARK_SRC[tone]}
            alt="BOLVEX — AI Speaking Coach"
            className={`${imageClass} hidden sm:block`}
            draggable="false"
          />
        </>
      ) : (
        <img
          src={WORDMARK_SRC[tone]}
          alt="BOLVEX — AI Speaking Coach"
          className={imageClass}
          draggable="false"
        />
      )}
    </Link>
  );
}
