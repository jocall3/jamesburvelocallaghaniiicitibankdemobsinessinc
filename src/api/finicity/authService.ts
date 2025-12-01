```typescript
import { apiClient } from "../apiClient";
import {
  AccessToken,
  PartnerCredentials,
  PartnerCredentialsWithNewSecret,
} from "../../models";

/**
 * Manages Finicity API authentication, including token creation and partner secret modification.
 */
export class AuthService {
  /**
   * Send Partner ID and Partner Secret to the Partner Authentication service
   * to obtain a token for accessing Finicity APIs.
   *
   * - The token is valid for two hours and is required on all calls to the
   * Finicity APIs.
   * - As a best practice, use a single token for all calls. Assign a
   * timestamp for each token, and then check the current timestamp before
   * making any calls. If the token is greater than 90 minutes, generate a
   * new one.
   * - âš ï¸  After five failed attempts to authenticate, your account will be
   * locked. Contact [support@finicity.com](mailto:support@finicity.com) to
   * get help resetting your account.
   *
   * @param credentials The partner credentials for authentication.
   * @returns A promise that resolves to the access token.
   */
  static async createToken(
    credentials: PartnerCredentials,
  ): Promise<AccessToken> {
    const { data } = await apiClient.post<AccessToken>(
      "/aggregation/v2/partners/authentication",
      credentials,
    );
    return data;
  }

  /**
   * Change the Partner Secret used to authenticate this partner.
   *
   * The secret does not expire, but can be changed by calling this API. A
   * valid Partner Secret may contain upper and lowercase characters,
   * numbers, and the characters !, @, #, $, %, &, *, _, -, +. It must
   * include at least one number and at least one letter, and its length
   * should be between 12 and 255 characters.
   *
   * @param credentials The partner credentials including the new secret.
   * @returns A promise that resolves when the secret is modified successfully.
   */
  static async modifyPartnerSecret(
    credentials: PartnerCredentialsWithNewSecret,
  ): Promise<void> {
    await apiClient.put<void>(
      "/aggregation/v2/partners/authentication",
      credentials,
    );
  }
}
```