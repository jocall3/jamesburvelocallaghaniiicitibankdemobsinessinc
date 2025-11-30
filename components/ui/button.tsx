import React from 'react';

/**
 * A utility function to conditionally join class names together.
 * Filters out any falsy values.
 * @param classes - A list of class names (strings, undefined, null, or false).
 * @returns A single string of space-separated class names.
 */
const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(' ');

/**
 * A simple SVG spinner component for loading states.
 * This is an internal component used by the Button.
 */
const Spinner = () => (
  <svg
    className="animate-spin h-5 w-5 text-current"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    ></circle>
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    ></path>
  </svg>
);


/**
 * Defines the visual variants and sizes for the Button component.
 * This object structure allows for easy extension and maintenance of button styles.
 * It's a core part of our design system's "self-contained app-like" component architecture.
 */
const buttonVariants = {
  variant: {
    // --- Core Variants ---
    default: "bg-cyan-600 text-white hover:bg-cyan-700 shadow-sm",
    destructive: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
    outline: "border border-cyan-500 bg-transparent hover:bg-cyan-500/10 text-cyan-400",
    secondary: "bg-gray-700 text-white hover:bg-gray-600 shadow-sm",
    ghost: "hover:bg-gray-700/80",
    link: "text-cyan-400 underline-offset-4 hover:underline",
    
    // --- Semantic Variants ---
    success: "bg-green-600 text-white hover:bg-green-700 shadow-sm",
    warning: "bg-yellow-500 text-black hover:bg-yellow-600 shadow-sm",

    // --- Stylistic & Future-Forward Variants ---
    premium: "bg-gradient-to-r from-cyan-500 to-blue-500 text-white border-0 shadow-lg hover:shadow-cyan-500/50 transition-shadow",
    glass: "bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20",
    
    // --- High-Frequency Trading (HFT) Simulation Variants ---
    // Designed for high-performance, visually distinct trading interfaces.
    hftBuy: "bg-green-500 text-white font-mono tracking-wider hover:bg-green-400 active:bg-green-600 transform active:scale-95 transition-all duration-75",
    hftSell: "bg-red-500 text-white font-mono tracking-wider hover:bg-red-400 active:bg-red-600 transform active:scale-95 transition-all duration-75",
  },
  size: {
    // --- Standard Sizes ---
    default: "h-10 py-2 px-4",
    sm: "h-9 rounded-md px-3",
    lg: "h-11 rounded-md px-8",
    
    // --- Granular Sizes for Precision UI ---
    xs: "h-8 rounded-md px-2 text-xs",
    xl: "h-12 rounded-lg px-10 text-lg",
    
    // --- Shape-based Sizes ---
    icon: "h-10 w-10",
    pill: "h-10 rounded-full px-6",
  },
};

/**
 * The properties for the Button component.
 * Extends standard HTML button attributes for full compatibility.
 */
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * The visual style of the button.
   * @default 'default'
   */
  variant?: keyof typeof buttonVariants.variant;
  /**
   * The size of the button.
   * @default 'default'
   */
  size?: keyof typeof buttonVariants.size;
  /**
   * If `true`, the button will be in a loading state,
   * showing a spinner and disabling interactions.
   * @default false
   */
  isLoading?: boolean;
  /**
   * If `true`, the button will take up the full width of its container.
   * @default false
   */
  fullWidth?: boolean;
}

/**
 * A highly extensible and futuristic Button component.
 * It serves as a foundational element for all interactive UIs,
 * from simple forms to complex, high-frequency trading applications.
 * This component is designed to be a self-contained module, embodying
 * principles of modularity and reusability.
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    className,
    variant = 'default',
    size = 'default',
    isLoading = false,
    fullWidth = false,
    children,
    ...props
  }, ref) => {
    // The core logic for constructing the button's class list.
    // This is where the base styles, variants, and conditional styles are merged.
    const buttonClasses = cn(
      // Base styles for all buttons
      "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 disabled:opacity-50 disabled:pointer-events-none",
      
      // Dynamic styles from variants and size props
      buttonVariants.variant[variant],
      buttonVariants.size[size],
      
      // Conditional styles based on state props
      fullWidth && "w-full",
      isLoading && "cursor-not-allowed",

      // User-provided class names for ultimate customizability
      className
    );

    return (
      <button
        className={buttonClasses}
        ref={ref}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {isLoading ? <Spinner /> : children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button };