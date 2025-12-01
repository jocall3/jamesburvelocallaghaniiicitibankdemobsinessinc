```typescript
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AccountDetail, RoutingDetail, Counterparty, ExternalAccount, InternalAccount } from '../models';

export interface AccountsState {
  accountDetails: { [accountId: string]: AccountDetail[] };
  routingDetails: { [accountId: string]: RoutingDetail[] };
  counterparties: { [counterpartyId: string]: Counterparty };
  externalAccounts: { [accountId: string]: ExternalAccount };
  internalAccounts: { [accountId: string]: InternalAccount };
  // Consider adding loading states, error messages, and other relevant properties
}

const initialState: AccountsState = {
  accountDetails: {},
  routingDetails: {},
  counterparties: {},
  externalAccounts: {},
  internalAccounts: {},
};

const accountsSlice = createSlice({
  name: 'accounts',
  initialState,
  reducers: {
    // Account Details
    setAccountDetails: (state, action: PayloadAction<{ accountId: string; details: AccountDetail[] }>) => {
      const { accountId, details } = action.payload;
      state.accountDetails[accountId] = details;
    },
    addAccountDetail: (state, action: PayloadAction<{ accountId: string; detail: AccountDetail }>) => {
      const { accountId, detail } = action.payload;
      state.accountDetails[accountId] = [...(state.accountDetails[accountId] || []), detail];
    },
    removeAccountDetail: (state, action: PayloadAction<{ accountId: string; detailId: string }>) => {
      const { accountId, detailId } = action.payload;
      if (state.accountDetails[accountId]) {
        state.accountDetails[accountId] = state.accountDetails[accountId].filter(detail => detail.id !== detailId);
      }
    },

    // Routing Details
    setRoutingDetails: (state, action: PayloadAction<{ accountId: string; details: RoutingDetail[] }>) => {
      const { accountId, details } = action.payload;
      state.routingDetails[accountId] = details;
    },
    addRoutingDetail: (state, action: PayloadAction<{ accountId: string; detail: RoutingDetail }>) => {
      const { accountId, detail } = action.payload;
      state.routingDetails[accountId] = [...(state.routingDetails[accountId] || []), detail];
    },
    removeRoutingDetail: (state, action: PayloadAction<{ accountId: string; detailId: string }>) => {
      const { accountId, detailId } = action.payload;
      if (state.routingDetails[accountId]) {
        state.routingDetails[accountId] = state.routingDetails[accountId].filter(detail => detail.id !== detailId);
      }
    },

    // Counterparties
    setCounterparty: (state, action: PayloadAction<{ counterparty: Counterparty }>) => {
      state.counterparties[action.payload.counterparty.id] = action.payload.counterparty;
    },
    removeCounterparty: (state, action: PayloadAction<{ counterpartyId: string }>) => {
      delete state.counterparties[action.payload.counterpartyId];
    },

    // External Accounts
    setExternalAccount: (state, action: PayloadAction<{ account: ExternalAccount }>) => {
      state.externalAccounts[action.payload.account.id] = action.payload.account;
    },
    removeExternalAccount: (state, action: PayloadAction<{ accountId: string }>) => {
      delete state.externalAccounts[action.payload.accountId];
    },

    // Internal Accounts
    setInternalAccount: (state, action: PayloadAction<{ account: InternalAccount }>) => {
      state.internalAccounts[action.payload.account.id] = action.payload.account;
    },
    removeInternalAccount: (state, action: PayloadAction<{ accountId: string }>) => {
      delete state.internalAccounts[action.payload.accountId];
    },

    // Reset State (Useful for sign-out, etc.)
    resetAccountsState: (state) => {
      return initialState;
    },
  },
});

export const {
  setAccountDetails,
  addAccountDetail,
  removeAccountDetail,
  setRoutingDetails,
  addRoutingDetail,
  removeRoutingDetail,
  setCounterparty,
  removeCounterparty,
  setExternalAccount,
  removeExternalAccount,
  setInternalAccount,
  removeInternalAccount,
  resetAccountsState
} = accountsSlice.actions;

export default accountsSlice.reducer;
```