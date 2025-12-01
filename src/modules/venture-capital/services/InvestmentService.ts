```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentOrder } from '../entities/payment-order.entity'; // Assuming a PaymentOrder entity
import { Counterparty } from '../entities/counterparty.entity'; // Assuming a Counterparty entity
import { InternalAccount } from '../entities/internal-account.entity'; // Assuming an InternalAccount entity
import { ExternalAccount } from '../entities/external-account.entity'; // Assuming an ExternalAccount entity
import { LedgerTransactionService } from '../../ledger/services/ledger-transaction.service'; // Assuming LedgerTransactionService
import { CreatePaymentOrderDto } from '../dto/create-payment-order.dto'; // Assuming a CreatePaymentOrderDto
import { PaymentsService } from './payments.service'; // Assuming PaymentsService
import { ReturnService } from './returns.service'; // Assuming ReturnService
import { ReversalService } from './reversals.service';
import { CreateReturnDto } from '../dto/create-return.dto'; // Assuming CreateReturnDto
import { CreateReversalDto } from '../dto/create-reversal.dto'; // Assuming CreateReversalDto
import { PaymentOrderType } from '../types/payment-order-type.enum';
import { PaymentOrderPriority } from '../types/payment-order-priority.enum';


@Injectable()
export class InvestmentService {
    constructor(
        @InjectRepository(PaymentOrder)
        private readonly paymentOrderRepository: Repository<PaymentOrder>,
        @InjectRepository(Counterparty)
        private readonly counterpartyRepository: Repository<Counterparty>,
        @InjectRepository(InternalAccount)
        private readonly internalAccountRepository: Repository<InternalAccount>,
        @InjectRepository(ExternalAccount)
        private readonly externalAccountRepository: Repository<ExternalAccount>,
        private readonly ledgerTransactionService: LedgerTransactionService,
        private readonly paymentsService: PaymentsService,
        private readonly returnService: ReturnService,
        private readonly reversalService: ReversalService,
    ) { }

    async executeInvestment(
        investmentDetails: {
            amount: number;
            currency: string;
            counterpartyName: string;
            counterpartyEmail: string;
            internalAccountId: string;
            externalAccountId: string;
            description?: string;
        },
        paymentOrderOverrides?: Partial<CreatePaymentOrderDto>
    ): Promise<PaymentOrder> {
        const {
            amount,
            currency,
            counterpartyName,
            counterpartyEmail,
            internalAccountId,
            externalAccountId,
            description
        } = investmentDetails;

        // 1. Create or Retrieve Counterparty
        let counterparty = await this.counterpartyRepository.findOne({
            where: { email: counterpartyEmail }
        });
        if (!counterparty) {
            counterparty = this.counterpartyRepository.create({
                name: counterpartyName,
                email: counterpartyEmail
            });
            counterparty = await this.counterpartyRepository.save(counterparty);
        }

        // 2. Retrieve Internal Account
        const internalAccount = await this.internalAccountRepository.findOne({
            where: { id: internalAccountId }
        });
        if (!internalAccount) {
            throw new NotFoundException('Internal account not found');
        }

        // 3. Retrieve External Account
        const externalAccount = await this.externalAccountRepository.findOne({
            where: { id: externalAccountId }
        });
        if (!externalAccount) {
            throw new NotFoundException('External account not found');
        }

        // 4. Build Payment Order DTO
        const createPaymentOrderDto: CreatePaymentOrderDto = {
            type: PaymentOrderType.wire,
            amount: amount,
            currency: currency,
            counterparty_id: counterparty.id,
            originating_account_id: internalAccountId,
            receiving_account_id: externalAccountId,
            description: description || 'Investment Payment',
            priority: PaymentOrderPriority.high,
            ...paymentOrderOverrides,
        };


        // 5. Create Payment Order
        const paymentOrder = await this.paymentsService.createPaymentOrder(createPaymentOrderDto);

        // 6. Optionally perform ledger actions after payment order creation.  This will depend on the structure of your system

        return paymentOrder;
    }

    async initiateReturn(paymentOrderId: string, returnDetails: { reason: string, code: string, }): Promise<any> {

        const paymentOrder = await this.paymentsService.getPaymentOrder(paymentOrderId);
        if (!paymentOrder) {
            throw new NotFoundException("Payment order not found")
        }

        const createReturnDto: CreateReturnDto = {
            returnable_id: paymentOrderId,
            returnable_type: "payment_order",
            reason: returnDetails.reason,
            code: returnDetails.code
        };

        const createdReturn = await this.returnService.createReturn(createReturnDto);

        return createdReturn;
    }

    async initiateReversal(paymentOrderId: string, reversalDetails: { reason: string }): Promise<any> {
        const paymentOrder = await this.paymentsService.getPaymentOrder(paymentOrderId);
        if (!paymentOrder) {
            throw new NotFoundException("Payment order not found");
        }

        const createReversalDto: CreateReversalDto = {
            payment_order_id: paymentOrderId,
            reason: reversalDetails.reason
        };

        const createdReversal = await this.reversalService.createReversal(createReversalDto);

        return createdReversal;
    }


}
```