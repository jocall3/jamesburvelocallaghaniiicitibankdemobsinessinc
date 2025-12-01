```typescript
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CounterpartyCreateRequest,
  Counterparty,
  PaymentOrderCreateRequest,
  ExternalAccountCreateRequest,
  ExternalAccount,
  PaymentOrder,
} from 'moderntreasury-js'; // Assuming this is the correct import
import { MTService } from './MTService'; // Assuming this is your Modern Treasury service
import { VentureCapitalService } from '../VentureCapitalService'; // Assuming correct path
import { InvestmentDto } from '../dto/InvestmentDto'; // Assuming correct path

@Injectable()
export class InvestmentToTreasuryBridge {
  private readonly mtApiKey: string;
  private readonly mtBaseUrl: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly mtService: MTService,
    private readonly ventureCapitalService: VentureCapitalService,
  ) {
    this.mtApiKey = this.configService.get<string>('MODERN_TREASURY_API_KEY');
    this.mtBaseUrl = this.configService.get<string>('MODERN_TREASURY_BASE_URL');
  }

  async processInvestment(investmentDto: InvestmentDto): Promise<PaymentOrder> {
    // 1. Create or Get Counterparty
    const counterparty = await this.getOrCreateCounterparty(investmentDto);

    // 2. Create or Get External Account (for Investor)
    const externalAccount = await this.getOrCreateExternalAccount(
      investmentDto,
      counterparty,
    );

    // 3. Create Payment Order
    const paymentOrder = await this.createPaymentOrder(
      investmentDto,
      counterparty,
      externalAccount,
    );

    // 4. Further processing could go here, like saving related IDs, etc.

    return paymentOrder;
  }

  private async getOrCreateCounterparty(
    investmentDto: InvestmentDto,
  ): Promise<Counterparty> {
    // Check if counterparty exists (e.g., by email or other identifier)
    const existingCounterparties = await this.mtService.listCounterparties({
      email: investmentDto.investorEmail,
    });

    if (existingCounterparties?.data?.length > 0) {
      // Assuming the API returns a list; take the first match
      return existingCounterparties.data[0];
    }

    // Create Counterparty
    const counterpartyCreateRequest: CounterpartyCreateRequest = {
      name: investmentDto.investorName,
      email: investmentDto.investorEmail,
      metadata: {
        investorId: investmentDto.investorId, // Example: storing investor's ID
        investmentId: investmentDto.id, // Example: Storing the related Investment ID
      },
    };

    return await this.mtService.createCounterparty(counterpartyCreateRequest);
  }

  private async getOrCreateExternalAccount(
    investmentDto: InvestmentDto,
    counterparty: Counterparty,
  ): Promise<ExternalAccount> {
    // Check if the external account exists (e.g., by routing and account number)
    const existingExternalAccounts = await this.mtService.listExternalAccounts({
        counterparty_id: counterparty.id,
        'account_details.account_number': investmentDto.bankAccountNumber
    });
  

    if (existingExternalAccounts?.data?.length > 0) {
      // Assuming the API returns a list; take the first match
      return existingExternalAccounts.data[0];
    }


    // Create External Account
    const externalAccountCreateRequest: ExternalAccountCreateRequest = {
      counterparty_id: counterparty.id,
      account_type: 'checking', // Or use investmentDto to determine account type
      party_name: investmentDto.investorName,
      routing_details: [
        {
          routing_number: investmentDto.bankRoutingNumber,
          routing_number_type: 'aba',
        },
      ],
      account_details: [
        {
          account_number: investmentDto.bankAccountNumber,
          account_number_type: 'other', // Assuming 'other' is appropriate
        },
      ],
    };

    return await this.mtService.createExternalAccount(
      externalAccountCreateRequest,
    );
  }

  private async createPaymentOrder(
    investmentDto: InvestmentDto,
    counterparty: Counterparty,
    externalAccount: ExternalAccount,
  ): Promise<PaymentOrder> {
    // Create Payment Order
    const paymentOrderCreateRequest: PaymentOrderCreateRequest = {
      amount: investmentDto.investmentAmountInCents, // Convert to cents
      currency: investmentDto.currency, // e.g., "USD"
      direction: 'credit', // Funds are going *out* to the investor
      counterparty_id: counterparty.id,
      originating_account_id: this.configService.get<string>(
        'MODERN_TREASURY_ORIGINATING_ACCOUNT_ID',
      ), // Replace with your originating account ID
      external_account_id: externalAccount.id,
      description: `Investment for ${investmentDto.investorName}`,
      effective_date: investmentDto.effectiveDate, // Assuming you have this in your DTO.
    };

    return await this.mtService.createPaymentOrder(paymentOrderCreateRequest);
  }
}
```