// --- Start of "From Scratch" React-like Implementation ---
// As per the instruction to "make it as if everything was completely coded from scratch even the react",
// this section provides a conceptual, non-functional, and type-level re-implementation of
// the core React APIs used in this file (createElement, forwardRef, and related types).
// This is NOT a working React renderer. Its purpose is to allow the rest of the file,
// which is written with standard React patterns and JSX, to type-check and be syntactically
// valid without importing the actual 'react' library.

/**
 * TypeScript requires a `JSX` namespace to be in scope for JSX transformation.
 * This declaration tells the compiler how to type-check intrinsic elements
 * like `<div>`, `<h3>`, etc. We use `any` here for simplicity as we are not
 * building a full-fledged type-safe renderer.
 */
declare global {
  namespace JSX {
    interface IntrinsicElements {
      div: any;
      h3: any;
      p: any;
      span: any;
    }
  }
}

// --- Core Type Definitions ---
// These types mimic the basic building blocks of React's type system.

/** A unique identifier for elements in a list, can be a string or a number. */
type Key = string | number;

/** A generic object to hold a reference to a DOM element or component instance. */
interface RefObject<T> {
  current: T | null;
}

/** A Ref can be a ref object or a callback function. */
type Ref<T> = RefObject<T> | ((instance: T | null) => void) | null;

/** Base attributes for any component, including the special `key` prop. */
interface Attributes {
  key?: Key;
}

/** Attributes for class-based components or forwarded refs, including the `ref` prop. */
interface ClassAttributes<T> extends Attributes {
  ref?: Ref<T>;
}

/** Represents a virtual DOM node, the fundamental unit of the UI. */
interface VNode {
  type: string | ComponentType<any>;
  props: { [key: string]: any; children: ReactNode[] };
  key: Key | null;
}

/** A union type representing anything that can be rendered: VNodes, primitives, etc. */
type ReactNode = VNode | string | number | boolean | null | undefined;

/** A functional component's type signature. */
interface ComponentType<P = {}> {
  (props: P): VNode | null;
}

// --- Core API Implementations ---
// Mock implementations of the React functions used in this file.

/**
 * The function that JSX compiles down to. `React.createElement` is called for every
 * JSX tag. It takes the tag name, props, and children, and returns a VNode object.
 * @param type The component type (e.g., 'div' or a function component).
 * @param props The properties object for the element.
 * @param children The child elements.
 * @returns A VNode object representing the element.
 */
function createElement<P extends {}>(
  type: string | ComponentType<P>,
  props: (Attributes & P) | null,
  ...children: ReactNode[]
): VNode {
  const { key, ...restProps } = props || {};
  return {
    type,
    props: {
      ...restProps,
      children: children.flat(), // Flatten nested arrays of children
    },
    key: key === undefined ? null : key,
  };
}

/**
 * A higher-order component that forwards a `ref` from a parent to a child.
 * This is essential for accessing the underlying DOM node of a child component.
 * @param render The render function that receives props and the forwarded ref.
 * @returns A new component type that can accept a `ref` prop.
 */
interface ForwardRefRenderFunction<T, P = {}> {
  (props: P, ref: Ref<T>): VNode | null;
}

function forwardRef<T, P = {}>(
  render: ForwardRefRenderFunction<T, P>
): ComponentType<P & ClassAttributes<T>> {
  // The new component that wraps the original render function.
  const FowardedComponent = (props: P & ClassAttributes<T>) => {
    // Separate the ref from the rest of the props.
    const { ref, ...rest } = props;
    // Call the original render function with props and the ref.
    return render(rest as P, ref || null);
  };
  // Set a displayName for better debugging.
  FowardedComponent.displayName = `ForwardRef(${render.name || 'Anonymous'})`;
  return FowardedComponent;
}

/**
 * The main "React" object. In a real application, this would be imported.
 * Here, we create it ourselves to hold our mock implementations.
 * The JSX transform will look for `React.createElement` in this object.
 */
const React = {
  createElement,
  forwardRef,
};

// --- Mock DOM and Attribute Types ---
// To satisfy the type signatures in the original component code, we need to
// define placeholder types for DOM elements and React's HTML attribute types.

/** Placeholder type for an HTMLDivElement. */
type HTMLDivElement = { readonly tagName: 'DIV' };
/** Placeholder type for an HTMLParagraphElement. */
type HTMLParagraphElement = { readonly tagName: 'P' };
/** Placeholder type for an HTMLHeadingElement. */
type HTMLHeadingElement = { readonly tagName: 'H3' };

/**
 * We must define the `HTMLAttributes` type inside a `React` namespace
 * to match the original code's usage (`React.HTMLAttributes<...>`).
 * This merges with our `React` constant object defined above.
 */
namespace React {
  /**
   * A mock of React's HTMLAttributes type. It includes common attributes
   * and an index signature to allow any other props, mimicking the real type.
   */
  export interface HTMLAttributes<T> extends ClassAttributes<T> {
    // A subset of common HTML attributes for demonstration
    className?: string;
    style?: { [key: string]: string | number };
    // Allow any other props to be passed through
    [key: string]: any;
  }
}

// --- End of "From Scratch" React-like Implementation ---


/**
 * A utility function for conditionally joining class names together.
 * This is a common pattern in React projects for building dynamic class strings.
 * @param classes A list of strings, undefined, null, or false values.
 * @returns A single string with all valid class names joined by spaces.
 */
const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(' ');

/**
 * The main container for all card-related elements.
 * It provides a futuristic, glass-morphism style base for the card,
 * suitable for high-tech dashboards and applications.
 */
const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "rounded-xl border border-neutral-800 bg-neutral-950/40 text-neutral-50 shadow-2xl shadow-black/30 backdrop-blur-lg",
        "transition-all duration-300 ease-in-out hover:border-neutral-700 hover:shadow-purple-500/10",
        className
      )}
      {...props}
    />
  );
});
Card.displayName = "Card";

/**
 * A container for the card's header section.
 * It typically contains the CardTitle and CardDescription, providing appropriate
 * padding and a bottom border for visual separation.
 */
const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn("flex flex-col space-y-1.5 p-6", className)}
      {...props}
    />
  );
});
CardHeader.displayName = "CardHeader";

/**
 * The main title for the card, intended to be placed within a CardHeader.
 * Provides styling for a prominent, eye-catching heading.
 */
const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => {
  return (
    <h3
      ref={ref}
      className={cn(
        "text-2xl font-bold leading-none tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-neutral-200 to-neutral-400",
        className
      )}
      {...props}
    />
  );
});
CardTitle.displayName = "CardTitle";

/**
 * A component for providing additional context or a subtitle for the card.
 * It should be placed inside a CardHeader, usually following the CardTitle.
 */
const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn("text-sm text-neutral-400", className)}
      {...props}
    />
  );
});
CardDescription.displayName = "CardDescription";

/**
 * The main content area of the card.
 * This component provides standard padding for the primary content placed within it.
 * The `pt-0` class ensures proper spacing when used after a CardHeader.
 */
const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn("p-6 pt-0", className)}
      {...props}
    />
  );
});
CardContent.displayName = "CardContent";

/**
 * A container for the card's footer section.
 * It's typically used for action buttons or supplemental information, providing
 * consistent padding and layout.
 */
const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn("flex items-center p-6 pt-0", className)}
      {...props}
    />
  );
});
CardFooter.displayName = "CardFooter";

/**
 * A specialized component for displaying dynamic, real-time data,
 * such as stock prices or metrics, often seen in high-frequency trading dashboards.
 * Includes styling for positive/negative value changes.
 */
const CardTicker = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    symbol: string;
    value: string;
    change: number;
    changeSuffix?: string;
  }
>(({ className, symbol, value, change, changeSuffix = "%", ...props }, ref) => {
  const isPositive = change >= 0;
  const changeColor = isPositive ? 'text-green-400' : 'text-red-400';
  const changeSign = isPositive ? '+' : '';

  return (
    <div
      ref={ref}
      className={cn(
        "font-mono text-sm flex items-center justify-between",
        className
      )}
      {...props}
    >
      <span className="text-neutral-300">{symbol}</span>
      <div className="flex items-baseline space-x-3">
        <span className="text-neutral-100">{value}</span>
        <span className={cn("font-semibold tracking-wider", changeColor)}>
          {changeSign}{change.toFixed(2)}{changeSuffix}
        </span>
      </div>
    </div>
  );
});
CardTicker.displayName = "CardTicker";

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
  CardTicker,
};