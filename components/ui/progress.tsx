"use client";

import React from 'react';

/**
 * A robust utility for conditionally joining class names together.
 * This is a common pattern in modern React/Tailwind projects.
 * @param classes A list of strings, booleans, nulls, or undefineds.
 * @returns A single string of space-separated class names.
 */
const cn = (...classes: (string | undefined | null | false)[]): string =>
  classes.filter(Boolean).join(' ');

/**
 * A self-contained component that injects necessary CSS keyframes and utility classes
 * into the document's head for progress bar animations. This ensures the component
 * works out-of-the-box without requiring global CSS configuration, embodying the
 * "self-contained app" principle.
 */
const AnimationStyles = React.memo(() => {
  React.useEffect(() => {
    const styleId = 'progress-component-dynamic-animations';
    if (document.getElementById(styleId)) return;

    const styleSheet = document.createElement('style');
    styleSheet.id = styleId;
    styleSheet.innerHTML = `
      @keyframes progress-stripes {
        from { background-position: 1rem 0; }
        to { background-position: 0 0; }
      }
      .animate-stripes {
        animation: progress-stripes 1s linear infinite;
      }
      .bg-stripes {
        background-image: linear-gradient(45deg, rgba(255, 255, 255, 0.15) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.15) 50%, rgba(255, 255, 255, 0.15) 75%, transparent 75%, transparent);
        background-size: 1rem 1rem;
      }
      @keyframes progress-indeterminate-1 {
        0% { left: -35%; right: 100%; }
        60%, 100% { left: 100%; right: -90%; }
      }
      @keyframes progress-indeterminate-2 {
        0% { left: -200%; right: 100%; }
        60%, 100% { left: 107%; right: -8%; }
      }
      .animate-indeterminate-1 {
        animation: progress-indeterminate-1 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite;
      }
      .animate-indeterminate-2 {
        animation: progress-indeterminate-2 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) 1.15s infinite;
      }
    `;
    document.head.appendChild(styleSheet);
  }, []);

  return null;
});

// --- Type Definitions for the Expansive Progress Component ---

type ProgressSize = 'sm' | 'md' | 'lg' | 'xl';
type ProgressVariant = 'default' | 'striped' | 'animated-striped';
type LabelPosition = 'inside' | 'outside' | 'floating';

/**
 * @interface ProgressProps
 * Defines the extensive set of properties for the advanced Progress component,
 * allowing for deep customization of its appearance, behavior, and semantics.
 */
export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The current value of the progress bar. Must be between `min` and `max`. */
  value?: number | null;
  /** The minimum value of the progress range. Defaults to 0. */
  min?: number;
  /** The maximum value of the progress range. Defaults to 100. */
  max?: number;
  /** The visual style of the progress bar indicator. */
  variant?: ProgressVariant;
  /** A custom color for the progress indicator. Accepts Tailwind classes (e.g., 'bg-green-500') or raw CSS color values. */
  color?: string;
  /** The height of the progress bar, offering more granular control. */
  size?: ProgressSize;
  /** Toggles the visibility of the percentage or status label. */
  showLabel?: boolean;
  /** Defines the placement of the label relative to the progress bar. */
  labelPosition?: LabelPosition;
  /** The unit to display next to the label value. Defaults to '%'. */
  labelUnit?: string;
  /** If true, the progress bar enters an indeterminate state, ideal for unknown loading durations. */
  isIndeterminate?: boolean;
  /** The duration of the value transition animation in milliseconds. Defaults to 300ms. */
  transitionDuration?: number;
}

/**
 * Calculates the percentage completion, ensuring the value is clamped within the min/max bounds.
 * @returns {number} The calculated percentage (0-100).
 */
const calculatePercentage = (value: number | null | undefined, min: number, max: number): number => {
  if (value == null) return 0;
  const boundedValue = Math.max(min, Math.min(value, max));
  const percentage = max - min === 0 ? 100 : ((boundedValue - min) / (max - min)) * 100;
  return isNaN(percentage) ? 0 : percentage;
};

/**
 * A highly customizable, feature-rich, and self-contained Progress component.
 * It is designed to be "unbelievably expansive," supporting various visual styles,
 * animations, indeterminate states, and accessibility features.
 */
const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      className,
      value = 0,
      min = 0,
      max = 100,
      variant = 'default',
      color = 'bg-cyan-500',
      size = 'md',
      showLabel = false,
      labelPosition = 'outside',
      labelUnit = '%',
      isIndeterminate = false,
      transitionDuration = 300,
      ...props
    },
    ref
  ) => {
    const percentage = calculatePercentage(value, min, max);

    const sizeClasses: Record<ProgressSize, string> = {
      sm: 'h-2',
      md: 'h-4',
      lg: 'h-6',
      xl: 'h-8',
    };

    const labelSizeClasses: Record<ProgressSize, string> = {
      sm: 'text-xs',
      md: 'text-sm',
      lg: 'text-base',
      xl: 'text-lg',
    };

    const indicatorStyle: React.CSSProperties = {
      transform: `translateX(-${100 - percentage}%)`,
      transition: `transform ${transitionDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
      ...(color && !color.startsWith('bg-') && { backgroundColor: color }),
    };

    const ProgressLabel = () =>
      showLabel && !isIndeterminate ? (
        <span
          className={cn(
            'font-medium transition-all duration-300',
            labelSizeClasses[size],
            {
              'absolute inset-0 flex items-center justify-center text-white mix-blend-difference z-10': labelPosition === 'inside',
              'ml-2 text-gray-300': labelPosition === 'outside',
              'absolute bottom-full mb-1 rounded-md bg-gray-900 px-2 py-1 text-white': labelPosition === 'floating',
            }
          )}
          style={labelPosition === 'floating' ? { left: `${percentage}%`, transform: 'translateX(-50%)' } : {}}
        >
          {Math.round(percentage)}{labelUnit}
        </span>
      ) : null;

    const indicatorClasses = cn(
      'h-full w-full flex-1',
      color.startsWith('bg-') ? color : '',
      {
        'bg-stripes': variant === 'striped' || variant === 'animated-striped',
        'animate-stripes': variant === 'animated-striped',
      }
    );

    const indeterminateIndicator = (
      <>
        <div
          className={cn('absolute h-full animate-indeterminate-1', color.startsWith('bg-') ? color : '')}
          style={!color.startsWith('bg-') ? { backgroundColor: color } : {}}
        />
        <div
          className={cn('absolute h-full animate-indeterminate-2', color.startsWith('bg-') ? color : '')}
          style={!color.startsWith('bg-') ? { backgroundColor: color } : {}}
        />
      </>
    );

    return (
      <div className={cn('w-full', { 'flex items-center': labelPosition === 'outside' })}>
        <AnimationStyles />
        <div
          ref={ref}
          role="progressbar"
          aria-valuenow={isIndeterminate ? undefined : percentage}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={isIndeterminate ? 'Loading...' : `${Math.round(percentage)}${labelUnit}`}
          className={cn(
            "relative w-full overflow-hidden rounded-full bg-gray-700",
            sizeClasses[size],
            className
          )}
          {...props}
        >
          {isIndeterminate ? (
            indeterminateIndicator
          ) : (
            <div className={indicatorClasses} style={indicatorStyle} />
          )}
          {labelPosition === 'inside' && <ProgressLabel />}
        </div>
        {labelPosition === 'outside' && <ProgressLabel />}
        {labelPosition === 'floating' && (
          <div className="relative w-full">
            <ProgressLabel />
          </div>
        )}
      </div>
    );
  }
);
Progress.displayName = "Progress";

export { Progress };