```typescript
import { Base64 } from 'js-base64';

export class AuthService {
  private apiKey: string | null = null;
  private userToken: string | null = null;

  public setApiKey(key: string): void {
    this.apiKey = key;
  }

  public getApiKey(): string | null {
    return this.apiKey;
  }

  public setUserToken(token: string): void {
    this.userToken = token;
  }

  public getUserToken(): string | null {
    return this.userToken;
  }

  public async login(username: string, password: string): Promise<boolean> {
    // In a real application, you would make an API call to authenticate the user.
    // For this example, we'll just simulate a successful login.

    const encodedCredentials = Base64.encode(`${username}:${password}`);
    this.userToken = `Basic ${encodedCredentials}`;
    return true;
  }


  public logout(): void {
    this.userToken = null;
    this.apiKey = null;
  }

  public getAuthorizationHeader(): { Authorization?: string; 'X-API-Key'?: string } {
    const headers: { Authorization?: string; 'X-API-Key'?: string } = {};

    if (this.userToken) {
      headers.Authorization = this.userToken;
    } else if (this.apiKey) {
      headers['X-API-Key'] = this.apiKey;
    }

    return headers;
  }
}
```