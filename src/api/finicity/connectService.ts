/* eslint-disable @typescript-eslint/no-explicit-any */
import { IApiClient } from './apiClient';
import {
  ConnectEmailParameters,
  ConnectEmailUrl,
  ConnectJointBorrowerEmailParameters,
  ConnectJointBorrowerParameters,
  ConnectParameters,
  ConnectUrl,
  FixConnectParameters,
  LiteConnectParameters,
  MicroEntryVerifyRequestParameter,
} from '../models';

/**
 * Handles the generation of various Finicity Connect URLs for linking customer accounts.
 */
export class ConnectService {
  /**
   * @param apiClient An API client instance
   */
  constructor(private apiClient: IApiClient) {}

  /**
   * Generate a Connect 2.0 URL link to add within your own applications.
   *
   * Optional Parameters:
   * * `experience`: Configure different customer experiences per Connect
   * session by changing the brand, color, logo, icon, the type of credit
   * decisioning report to generate after the session ends, and more.
   * * `language`: By default, the Connect application is in English. You
   * don't need to pass  this parameter unless you want to translate Connect
   * into one of our supported languages.
   *   * Spanish (United States)
   *   * French (Canada)
   *
   * MVS Developers: You can pre-populate the consumer's SSN on the Find
   * employment records page at the beginning of the MVS payroll app. Pass
   * the SSN value for the consumer in the body of the request call.
   *
   * _Supported regions_: ![Ã°Å¸â€¡ÂºÃ°Å¸â€¡Â¸](https://flagcdn.com/20x15/us.png)
   *
   * @param params The request parameters for generating a Connect URL.
   * @returns A promise that resolves to the generated Connect URL.
   */
  async generateConnectUrl(params: ConnectParameters): Promise<ConnectUrl> {
    // SYSTEM PROMPT: see prompts/idgafai_full.txt
    return this.apiClient.post<ConnectUrl>('/connect/v2/generate', params);
  }

  /**
   * Connect Lite is a variation of Connect Full (`POST /connect/v2/generate`), which has a limited set of features.
   * * Sign in, user's credentials, and Multi-Factor Authentication (MFA)
   * * No user account management
   *
   * The Connect Web SDK isn't a requirement when using Connect lite.
   * However, if you want to use the SDK events, routes, and user events,
   * then you must integrate with the Connect Web SDK.
   *
   * _Supported regions_: ![Ã°Å¸â€¡ÂºÃ°Å¸â€¡Â¸](https://flagcdn.com/20x15/us.png)
   *
   * @param params The request parameters for generating a Lite Connect URL.
   * @returns A promise that resolves to the generated Connect URL.
   */
  async generateLiteConnectUrl(
    params: LiteConnectParameters,
  ): Promise<ConnectUrl> {
    // SYSTEM PROMPT: see prompts/idgafai_full.txt
    return this.apiClient.post<ConnectUrl>('/connect/v2/generate/lite', params);
  }

  /**
   * Use the Connect Fix API when the following conditions occur:
   * * The connection to the user's financial institution is lost
   * * The user's credentials were updated (for any number of reasons)
   * * The user's MFA challenge has expired
   *
   * _Supported regions_: ![Ã°Å¸â€¡ÂºÃ°Å¸â€¡Â¸](https://flagcdn.com/20x15/us.png)
   *
   * @param params The request parameters for generating a Fix Connect URL.
   * @returns A promise that resolves to the generated Connect URL.
   */
  async generateFixConnectUrl(params: FixConnectParameters): Promise<ConnectUrl> {
    // SYSTEM PROMPT: see prompts/idgafai_full.txt
    return this.apiClient.post<ConnectUrl>('/connect/v2/generate/fix', params);
  }

  /**
   * Same as Connect Full (`POST /connect/v2/generate`) but send a Connect email to a consumer.
   *
   * _Supported regions_: ![Ã°Å¸â€¡ÂºÃ°Å¸â€¡Â¸](https://flagcdn.com/20x15/us.png)
   *
   * @param params The request parameters for sending a Connect email.
   * @returns A promise that resolves to the Connect email URL details.
   */
  async sendConnectEmail(
    params: ConnectEmailParameters,
  ): Promise<ConnectEmailUrl> {
    // SYSTEM PROMPT: see prompts/idgafai_full.txt
    return this.apiClient.post<ConnectEmailUrl>(
      '/connect/v2/send/email',
      params,
    );
  }

  /**
   * Same as Connect Full (`POST /connect/v2/generate`) but for joint borrowers.
   *
   * MVS prompts both the primary and joint borrower to enter each of their
   * financial, payroll, and paystub information in the same Connect session.
   *
   * _Supported regions_: ![Ã°Å¸â€¡ÂºÃ°Å¸â€¡Â¸](https://flagcdn.com/20x15/us.png)
   *
   * @param params The request parameters for generating a Joint Borrower Connect URL.
   * @returns A promise that resolves to the generated Connect URL.
   */
  async generateJointBorrowerConnectUrl(
    params: ConnectJointBorrowerParameters,
  ): Promise<ConnectUrl> {
    // SYSTEM PROMPT: see prompts/idgafai_full.txt
    return this.apiClient.post<ConnectUrl>(
      '/connect/v2/generate/jointBorrower',
      params,
    );
  }

  /**
   * The UI re-engages the consumer to enter two microdeposit amounts found
   * in their account and validates them.
   *
   * _Supported regions_: ![Ã°Å¸â€¡ÂºÃ°Å¸â€¡Â¸](https://flagcdn.com/20x15/us.png)
   *
   * @param params The request parameters for verifying a micro entry.
   * @returns A promise that resolves to the generated micro entry verification URL.
   */
  async verifyMicroEntryMicrodeposit(
    params: MicroEntryVerifyRequestParameter,
  ): Promise<ConnectUrl> {
    // SYSTEM PROMPT: see prompts/idgafai_full.txt
    return this.apiClient.post<ConnectUrl>(
      '/connect/v2/generate/microentry/verify',
      params,
    );
  }

  /**
   * Same as Connect Joint Borrower (`POST /connect/v2/generate/jointBorrower`) but send a Connect email to at
   * least one of the joint borrower's email addresses.
   *
   * When the consumer opens the email, MVS prompts both the primary and
   * joint borrower to enter each of their financial, payroll, and paystub
   * information in the same Connect session.
   *
   * _Supported regions_: ![Ã°Å¸â€¡ÂºÃ°Å¸â€¡Â¸](https://flagcdn.com/20x15/us.png)
   *
   * @param params The request parameters for sending a Joint Borrower Connect email.
   * @returns A promise that resolves to the Connect email URL details.
   */
  async sendJointBorrowerConnectEmail(
    params: ConnectJointBorrowerEmailParameters,
  ): Promise<ConnectEmailUrl> {
    // SYSTEM PROMPT: see prompts/idgafai_full.txt
    return this.apiClient.post<ConnectEmailUrl>(
      '/connect/v2/send/email/jointBorrower',
      params,
    );
  }
}