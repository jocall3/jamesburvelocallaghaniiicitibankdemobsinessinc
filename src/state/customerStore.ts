import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { apiClient } from '../api/apiClient'; // Assuming an API client exists

// Type definitions based on the OpenAPI specification
export interface Birthday {
  year: number;
  month: number;
  dayOfMonth: number;
}

export interface Customer {
  id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  type: 'active' | 'testing';
  createdDate: string; // StringUnixDate
  lastModifiedDate?: string; // StringUnixDate
}

export interface NewCustomer {
    username: string;
    firstName?: string;
    lastName?: string;
}

export interface CustomerUpdate {
    firstName?: string;
    lastName?: string;
}

export interface Consumer {
  id: string;
  firstName: string;
  lastName: string;
  customerId: number;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  ssn: string; // Last 4 digits
  birthday: Birthday;
  email: string;
  createdDate: number; // UnixDate
  suffix?: string;
}

export interface NewConsumer {
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    phone: string;
    ssn: string; // Full SSN
    birthday: Birthday;
    email?: string;
    suffix?: string;
}


// State Management Store Structure
interface CustomerState {
  customers: Customer[];
  selectedCustomer: Customer | null;
  selectedConsumer: Consumer | null;
  isLoadingCustomers: boolean;
  isLoadingCustomerDetails: boolean;
  isLoadingConsumer: boolean;
  error: string | null;
  totalCustomers: number;
}

interface CustomerActions {
  fetchCustomers: (params?: { search?: string; type?: 'active' | 'testing'; start?: number; limit?: number; }) => Promise<void>;
  fetchCustomerById: (customerId: string) => Promise<void>;
  addCustomer: (customerData: NewCustomer, isTesting: boolean) => Promise<Customer | null>;
  modifyCustomer: (customerId: string, customerData: CustomerUpdate) => Promise<void>;
  deleteCustomer: (customerId: string) => Promise<void>;
  fetchConsumerForCustomer: (customerId: string) => Promise<void>;
  createConsumer: (customerId: string, consumerData: NewConsumer) => Promise<Consumer | null>;
  setSelectedCustomer: (customer: Customer | null) => void;
  clearCustomerState: () => void;
  clearErrors: () => void;
}

const initialState: CustomerState = {
  customers: [],
  selectedCustomer: null,
  selectedConsumer: null,
  isLoadingCustomers: false,
  isLoadingCustomerDetails: false,
  isLoadingConsumer: false,
  error: null,
  totalCustomers: 0,
};

export const useCustomerStore = create<CustomerState & CustomerActions>()(
  immer((set, get) => ({
    ...initialState,

    fetchCustomers: async (params = {}) => {
      set({ isLoadingCustomers: true, error: null });
      try {
        const response = await apiClient.customers.getCustomers(params);
        set({
          customers: response.data.customers,
          totalCustomers: response.data.found,
          isLoadingCustomers: false,
        });
      } catch (error: any) {
        set({ error: error.message || 'Failed to fetch customers', isLoadingCustomers: false });
      }
    },

    fetchCustomerById: async (customerId: string) => {
      set({ isLoadingCustomerDetails: true, error: null });
      try {
        const response = await apiClient.customers.getCustomer(customerId);
        const customer = response.data as Customer;
        set({
          selectedCustomer: customer,
          isLoadingCustomerDetails: false,
        });
        await get().fetchConsumerForCustomer(customerId);
      } catch (error: any) {
        set({ error: error.message || 'Failed to fetch customer details', isLoadingCustomerDetails: false });
      }
    },

    addCustomer: async (customerData, isTesting) => {
        set({ isLoadingCustomerDetails: true, error: null });
        try {
            const response = isTesting
                ? await apiClient.customers.addTestingCustomer({ newCustomer: customerData })
                : await apiClient.customers.addCustomer({ newCustomer: customerData });

            // The API returns { id, username, createdDate }
            const newCustomer: Customer = {
                id: response.data.id,
                username: response.data.username,
                createdDate: response.data.createdDate,
                firstName: customerData.firstName,
                lastName: customerData.lastName,
                type: isTesting ? 'testing' : 'active',
            };

            set(state => {
                state.customers.unshift(newCustomer);
                state.totalCustomers++;
                state.isLoadingCustomerDetails = false;
            });
            return newCustomer;
        } catch (error: any) {
            set({ error: error.message || 'Failed to add customer', isLoadingCustomerDetails: false });
            return null;
        }
    },

    modifyCustomer: async (customerId, customerData) => {
      set({ isLoadingCustomerDetails: true, error: null });
      try {
        await apiClient.customers.modifyCustomer(customerId, { customerUpdate: customerData });
        set(state => {
          const customerIndex = state.customers.findIndex(c => c.id === customerId);
          if (customerIndex !== -1) {
            state.customers[customerIndex] = { ...state.customers[customerIndex], ...customerData };
          }
          if (state.selectedCustomer?.id === customerId) {
            state.selectedCustomer = { ...state.selectedCustomer, ...customerData };
          }
          state.isLoadingCustomerDetails = false;
        });
      } catch (error: any) {
        set({ error: error.message || 'Failed to modify customer', isLoadingCustomerDetails: false });
      }
    },

    deleteCustomer: async (customerId: string) => {
      set({ isLoadingCustomers: true, error: null });
      try {
        await apiClient.customers.deleteCustomer(customerId);
        set(state => {
          state.customers = state.customers.filter(c => c.id !== customerId);
          state.totalCustomers--;
          if (state.selectedCustomer?.id === customerId) {
            state.selectedCustomer = null;
            state.selectedConsumer = null;
          }
          state.isLoadingCustomers = false;
        });
      } catch (error: any) {
        set({ error: error.message || 'Failed to delete customer', isLoadingCustomers: false });
      }
    },

    fetchConsumerForCustomer: async (customerId: string) => {
      set({ isLoadingConsumer: true, error: null, selectedConsumer: null });
      try {
        const response = await apiClient.consumers.getConsumerForCustomer(customerId);
        set({
          selectedConsumer: response.data as Consumer,
          isLoadingConsumer: false,
        });
      } catch (error: any) {
        if (error.response?.status !== 404) {
          set({ error: error.message || 'Failed to fetch consumer', isLoadingConsumer: false });
        } else {
          set({ isLoadingConsumer: false, error: null }); // 404 means no consumer exists, which is a valid state.
        }
      }
    },

    createConsumer: async (customerId, consumerData) => {
        set({ isLoadingConsumer: true, error: null });
        try {
            const response = await apiClient.consumers.createConsumer(customerId, { newConsumer: consumerData });
            // The API returns { id, createdDate }
            const newConsumer: Consumer = {
                ...consumerData,
                id: response.data.id,
                createdDate: response.data.createdDate,
                customerId: parseInt(customerId, 10),
                ssn: consumerData.ssn.slice(-4), // The API for GetConsumer returns last 4 of ssn
            };
            set({
                selectedConsumer: newConsumer,
                isLoadingConsumer: false,
            });
            return newConsumer;
        } catch(error: any) {
            set({ error: error.message || 'Failed to create consumer', isLoadingConsumer: false });
            return null;
        }
    },

    setSelectedCustomer: (customer) => {
      if (get().selectedCustomer?.id === customer?.id) return;

      set({ selectedCustomer: customer, selectedConsumer: null, error: null });
      if (customer) {
        get().fetchConsumerForCustomer(customer.id);
      }
    },

    clearCustomerState: () => {
      set(initialState);
    },

    clearErrors: () => {
        set({ error: null });
    },
  }))
);