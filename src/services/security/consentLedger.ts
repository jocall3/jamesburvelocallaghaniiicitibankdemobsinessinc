```typescript
import {
  GenerateThirdPartyAccessKeyRequest,
  UpdateThirdPartyAccessKeyRequest,
} from '../../models/finicity/thirdPartyAccess';
import {
  ThirdPartyAccessKeyReceiptData,
  ThirdPartyAccessKeyReceipt,
  ThirdPartyAccessProductTypes,
  ThirdPartyAccessProvenance,
  ThirdPartyAccessProduct,
  ThirdPartyAccessPeriod,
  ThirdPartyAccessPeriodTypes,
} from '../../models/finicity/thirdPartyAccess';
import { FinicityService } from '../finicityService';
import { DateTimeWithZone } from '../../models/finicity/common';

export class ConsentLedgerService {
  private finicityService: FinicityService;

  constructor(finicityService: FinicityService) {
    this.finicityService = finicityService;
  }

  public async createThirdPartyAccessKey(
    customerId: string,
    partnerId: string,
    thirdPartyPartnerId: string,
    products: ThirdPartyAccessProductTypes[],
    provenance?: ThirdPartyAccessProvenance,
  ): Promise<ThirdPartyAccessKeyReceiptData> {
    const requestBody: GenerateThirdPartyAccessKeyRequest = {
      customerId,
      partnerId,
      thirdPartyPartnerId,
      products: this.buildThirdPartyAccessProducts(products),
      provenance,
    };

    const response = await this.finicityService.post<ThirdPartyAccessKeyReceiptData>(
      '/aggregation/v1/partners/accessKey',
      requestBody,
    );
    return response;
  }

  public async updateThirdPartyAccessKey(
    consentReceiptId: string,
    products: ThirdPartyAccessProductTypes[],
  ): Promise<ThirdPartyAccessKeyReceiptData> {
    const requestBody: UpdateThirdPartyAccessKeyRequest = {
      products: this.buildThirdPartyAccessProducts(products),
    };

    const response = await this.finicityService.put<ThirdPartyAccessKeyReceiptData>(
      `/aggregation/v1/partners/accessKey/${consentReceiptId}`,
      requestBody,
    );
    return response;
  }

  public async revokeThirdPartyAccessKey(consentReceiptId: string): Promise<void> {
    await this.finicityService.delete(`/aggregation/v1/partners/accessKey/${consentReceiptId}`);
  }

  private buildThirdPartyAccessProducts(products: ThirdPartyAccessProductTypes[]): ThirdPartyAccessProduct[] {
    return products.map((product) => ({
      product,
      accountId: 'string',
      accessPeriod: this.getDefaultAccessPeriod(),
    }));
  }

  private getDefaultAccessPeriod(): ThirdPartyAccessPeriod {
    const now = new Date();
    const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    return {
      type: ThirdPartyAccessPeriodTypes.timeframe,
      startTime: this.getDateTimeWithZone(now),
      endTime: this.getDateTimeWithZone(twoHoursLater),
    };
  }

  private getDateTimeWithZone(date: Date): DateTimeWithZone {
      const isoString = date.toISOString();
      return isoString.substring(0, isoString.length - 1) + 'Z';
  }
}
```