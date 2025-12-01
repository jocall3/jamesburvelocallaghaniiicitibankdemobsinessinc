```typescript
import { createHmac } from 'crypto';

export class WebhookSignatureValidator {
  private readonly secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  /**
   * Validates the signature of a webhook payload.
   *
   * @param payload The raw JSON payload from the webhook.
   * @param signature The 'MT-Signature' header value.
   * @param timestamp The 'MT-Timestamp' header value.
   * @returns True if the signature is valid, false otherwise.
   */
  public isValid(payload: string, signature: string, timestamp: string): boolean {
    if (!payload || !signature || !timestamp) {
      return false;
    }

    try {
      const calculatedSignature = this.calculateSignature(timestamp, payload);
      return this.compareSignatures(signature, calculatedSignature);
    } catch (error) {
      console.error('Error validating webhook signature:', error); // Log the error
      return false;
    }
  }

  /**
   * Calculates the HMAC-SHA256 signature for a given payload.
   *
   * @param timestamp The timestamp from the 'MT-Timestamp' header.
   * @param payload The raw JSON payload.
   * @returns The calculated signature.
   */
  private calculateSignature(timestamp: string, payload: string): string {
    const signedPayload = `${timestamp}.${payload}`;
    const hmac = createHmac('sha256', this.secret);
    hmac.update(signedPayload);
    return hmac.digest('hex');
  }


  /**
   * Compares two signatures for equality in a way that prevents timing attacks.
   *
   * @param signature1 The first signature.
   * @param signature2 The second signature.
   * @returns True if the signatures are equal, false otherwise.
   */
  private compareSignatures(signature1: string, signature2: string): boolean {
      if (signature1.length !== signature2.length) {
          return false;
      }

      let result = 0;
      for (let i = 0; i < signature1.length; i++) {
          result |= signature1.charCodeAt(i) ^ signature2.charCodeAt(i);
      }
      return result === 0;
  }
}
```