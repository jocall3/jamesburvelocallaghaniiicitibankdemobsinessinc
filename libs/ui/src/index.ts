// libs/ui/src/index.ts

// Re-export all public components from their respective modules
export * from './components/Button';
export * from './components/Input';
export * from './components/Card';
export * from './components/Modal';
export * from './components/Spinner';
export * from './components/Avatar';
export * from './components/Badge';
export * from './components/Tooltip';
export * from './components/Tabs';
export * from './components/Select';
export * from './components/Checkbox';
export * from './components/Radio';
export * from './components/Progress';
export * from './components/Alert';
export * from './components/Toast';
export * from './components/DropdownMenu';
export * from './components/Popover';
export * from './components/Slider';
export * from './components/Switch';
export * from './components/Separator';
export * from './components/Label';
export * from './components/Dialog';
export * from './components/ContextMenu';
export * from './components/Sheet';
export * from './components/Skeleton';
export * from './components/Table';
export * from './components/ResizablePanel';
export * from './components/Collapsible';
export * from './components/Accordion';
export * from './components/Breadcrumb';
export * from './components/Calendar';
export * from './components/HoverCard';
export * from './components/Menubar';
export * from './components/NavigationMenu';
export * from './components/Pagination';
export * from './components/Popover';
export * from './components/ScrollArea';
export * from './components/Separator';
export * from './components/Sheet';
export * from './components/Skeleton';
export * from './components/Slider';
export * from './components/Switch';
export * from './components/Tabs';
export * from './components/Tooltip';
export * from './components/Form';
export * from './components/Textarea';
export * from './components/Toggle';
export * from './components/ToggleGroup';
export * from './components/ContextMenu';
export * from './components/DropdownMenu';
export * from './components/HoverCard';
export * from './components/Menubar';
export * from './components/NavigationMenu';
export * from './components/Popover';
export * from './components/Tooltip';
export * from './components/useToast'; // Assuming hooks are also exported

// Re-export utility types or constants if necessary
export * from './lib/utils';
export * from './lib/constants';

// Define the main interface for the library consumer (optional, but good practice)
export interface UIComponent {
  name: string;
  version: string;
}

export const libraryInfo: UIComponent = {
  name: '@100apps/ui',
  version: '1.0.0', // Placeholder version
};

// Export default export if the library structure supports it (e.g., for default imports)
// export default {
//   Button: require('./components/Button').Button,
//   // ... other components
// };