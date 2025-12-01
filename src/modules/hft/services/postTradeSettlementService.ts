```typescript
import { Injectable } from '@nestjs/common';
import { SESE02300109 } from '../interfaces/sese.023.001.09.interface';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PostTradeSettlementService {
  generateSESE023(tradeDetails: any): SESE02300109 {
    // TODO: Implement logic to map trade details to the SESE023 message structure
    // This is a placeholder implementation

    const message: SESE02300109 = {
      AppHdr: {
        Fr: {
          FIId: {
            FinInstnId: {
              BICFI: 'BANKXYZ', // Replace with actual BIC
            },
          },
        },
        To: {
          FIId: {
            FinInstnId: {
              BICFI: 'CSDABCDE', // Replace with actual CSD BIC
            },
          },
        },
        BizMsgIdr: uuidv4(),
        MsgDefIdr: 'sese.023.001.09',
        BizSvc: 'SETR',
        CreDt: new Date().toISOString(),
      },
      PrcgReq: {
        StmtTp: 'COMP',
        ReqdExctnDt: new Date().toISOString(),
        SctiesMvmntTp: 'DELI', // Example: Delivery
        Pmt: true,
      },
      SctiesSttlmInstr: {
        SttlmParams: {
          SctiesMvmntTp: 'DELI',
          CshTrfTp: 'DMOP',
          RcvrsSdFees: false,
        },
        SctiesQty: {
          UnitsNb: tradeDetails.quantity, // Example Quantity
        },
        FinInstrmId: {
          Id: {
            ISIN: tradeDetails.isin, // Example ISIN
          },
        },
        TradInf: {
          TradDt: tradeDetails.tradeDate, // Example Trade Date
          ExctnDtls: [
            {
              LnkdTxId: uuidv4(),
              ExctnId: uuidv4(),
              ExctnDtTm: new Date().toISOString(),
              LastPx: {
                Val: tradeDetails.price, // Example price
              },
              OrderQty: {
                UnitsNb: tradeDetails.quantity, // Example quantity again
              },
            },
          ],
        },
      },
    };

    return message;
  }
}
```