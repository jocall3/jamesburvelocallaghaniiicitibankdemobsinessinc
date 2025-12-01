```typescript
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// Define your state types here.  Example:
interface AppState {
  // Example state variable, replace with your actual state
  isInitialized: boolean;
  setIsInitialized: (value: boolean) => void;
  // ... other state variables and their types
}

// Create your Zustand store
const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set) => ({
        // Initialize your state here. Example:
        isInitialized: false,
        setIsInitialized: (value: boolean) => set({ isInitialized: value }),
        // ... other initial state values

        // Define actions to update your state. Example:
        // Example action, replace with your actual actions
        // Example: Increment a counter
        // increment: () => set((state) => ({ count: state.count + 1 })),
        // ... other actions
      }),
      {
        name: 'app-storage', // unique storage key
        // Optional:  Customize storage (e.g., using localStorage)
        // storage: createJSONStorage(() => sessionStorage),
      }
    )
  )
);

export default useAppStore;

```