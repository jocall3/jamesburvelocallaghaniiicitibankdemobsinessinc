```typescript
import { v4 as uuidv4 } from 'uuid';
import { PartnerCredentials } from '../../types/api/authentication';
import {
  DecodedPartnerToken,
  EncodedPartnerToken,
  PartnerTokenPayload,
  UserRole,
} from '../../types/security/session';
import { FinicityAPI } from '../apiClient';
import { decodeToken, encodeToken } from './tokenHelper';

export interface SessionManagerOptions {
  apiClient: FinicityAPI;
  partnerId: string;
  partnerSecret: string;
  appKey: string;
}

export class SessionManager {
  private apiClient: FinicityAPI;
  private partnerId: string;
  private partnerSecret: string;
  private appKey: string;
  private partnerToken: EncodedPartnerToken | null = null;
  private partnerTokenExpiry: number | null = null;

  constructor(options: SessionManagerOptions) {
    this.apiClient = options.apiClient;
    this.partnerId = options.partnerId;
    this.partnerSecret = options.partnerSecret;
    this.appKey = options.appKey;
  }

  public async getPartnerToken(): Promise<EncodedPartnerToken | null> {
    if (this.isPartnerTokenValid()) {
      return this.partnerToken;
    }

    try {
      const credentials: PartnerCredentials = {
        partnerId: this.partnerId,
        partnerSecret: this.partnerSecret,
      };

      const response = await this.apiClient.createPartnerToken(
        credentials,
        this.appKey
      );

      if (response && response.token) {
        this.partnerToken = response.token;
        this.partnerTokenExpiry = this.getTokenExpiry(this.partnerToken);
        return this.partnerToken;
      } else {
        console.error('Failed to obtain partner token:', response);
        this.partnerToken = null;
        this.partnerTokenExpiry = null;
        return null;
      }
    } catch (error) {
      console.error('Error during partner token creation:', error);
      this.partnerToken = null;
      this.partnerTokenExpiry = null;
      return null;
    }
  }

  public getPartnerTokenPayload(): DecodedPartnerToken | null {
    if (!this.partnerToken) {
      return null;
    }
    return decodeToken(this.partnerToken);
  }

  private isPartnerTokenValid(): boolean {
    if (!this.partnerToken || !this.partnerTokenExpiry) {
      return false;
    }
    return this.partnerTokenExpiry > Date.now();
  }

  private getTokenExpiry(token: EncodedPartnerToken): number {
    try {
      const decodedToken = decodeToken(token);
      if (decodedToken && decodedToken.exp) {
        return decodedToken.exp * 1000; // Convert seconds to milliseconds
      }
    } catch (error) {
      console.error('Error decoding token for expiry:', error);
    }
    return 0; // Token is invalid if we can't determine the expiry
  }
}
```