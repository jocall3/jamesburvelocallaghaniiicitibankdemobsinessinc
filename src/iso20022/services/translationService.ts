```typescript
import { v4 as uuidv4 } from 'uuid';

/**
 * Represents a simplified structure of an ISO 20022 pacs.008 message.
 * In a real-world scenario, this would be a comprehensive set of interfaces
 * generated from the ISO 20022 XSD schemas.
 */
export interface Pacs008 {
  FIToFICstmrCdtTrf: {
    GrpHdr: {
      MsgId: string;
      CreDtTm: string; // ISO DateTime format
      NbOfTxs: string;
      CtrlSum?: number;
      InitgPty: {
        Nm?: string;
        Id?: {
          OrgId: {
            AnyBIC?: string;
          };
        };
      };
    };
    CdtTrfTxInf: {
      PmtId: {
        InstrId: string;
        EndToEndId: string;
      };
      IntrBkSttlmAmt: {
        Amt: number;
        Ccy: string; // ISO 4217 Currency Code
      };
      IntrBkSttlmDt: string; // ISO Date format (YYYY-MM-DD)
      Dbtr: {
        Nm: string;
        PstlAdr?: {
          StrtNm?: string;
          BldgNb?: string;
          PstCd?: string;
          TwnNm?: string;
          Ctry?: string;
        };
      };
      DbtrAcct: {
        Id: {
          IBAN: string;
        };
      };
      DbtrAgt: {
        FinInstnId: {
          BICFI: string;
        };
      };
      CdtrAgt: {
        FinInstnId: {
          BICFI: string;
        };
      };
      Cdtr: {
        Nm: string;
        PstlAdr?: {
          StrtNm?: string;
          BldgNb?: string;
          PstCd?: string;
          TwnNm?: string;
          Ctry?: string;
        };
      };
      CdtrAcct: {
        Id: {
          IBAN: string;
        };
      };
      RmtInf?: {
        Ustrd: string;
      };
    };
  };
}


/**
 * A custom error class for handling translation-specific failures.
 */
export class TranslationError extends Error {
  constructor(message: string, public readonly context?: any) {
    super(message);
    this.name = 'TranslationError';
  }
}

/**
 * The TranslationService acts as a "Rosetta Stone" for converting between
 * legacy financial message formats, such as SWIFT MT, and the modern
 * ISO 20022 standard used natively by the platform.
 *
 * This implementation provides a simplified example focusing on the
 * translation between SWIFT MT103 and ISO 20022 pacs.008.
 */
export class TranslationService {

  /**
   * Translates a SWIFT MT103 message string into an ISO 20022 pacs.008 object.
   * @param mt103Message The raw SWIFT MT103 message string.
   * @returns An object representing the pacs.008 message.
   * @throws {TranslationError} if the MT message is invalid or a required field is missing.
   */
  public mt103ToPacs008(mt103Message: string): Pacs008 {
    try {
      const parsedFields = this.parseMtMessage(mt103Message, '103');

      const [valueDateStr, currency, amountStr] = this.parseField32A(parsedFields['32A']);

      const pacs008: Pacs008 = {
        FIToFICstmrCdtTrf: {
          GrpHdr: {
            MsgId: uuidv4(),
            CreDtTm: new Date().toISOString(),
            NbOfTxs: '1',
            CtrlSum: parseFloat(amountStr),
            InitgPty: {
                Id: {
                    OrgId: {
                        AnyBIC: this.extractBicFromHeader(mt103Message)
                    }
                }
            }
          },
          CdtTrfTxInf: {
            PmtId: {
              InstrId: parsedFields['20'],
              EndToEndId: parsedFields['23E'] || 'NOTPROVIDED',
            },
            IntrBkSttlmAmt: {
              Amt: parseFloat(amountStr),
              Ccy: currency,
            },
            IntrBkSttlmDt: valueDateStr,
            Dbtr: this.parsePartyField(parsedFields['50K'] || parsedFields['50F']),
            DbtrAcct: {
              Id: {
                IBAN: this.parsePartyField(parsedFields['50K'] || parsedFields['50F']).account,
              },
            },
            DbtrAgt: {
              FinInstnId: {
                BICFI: parsedFields['52A'] || this.extractBicFromHeader(mt103Message),
              },
            },
            CdtrAgt: {
              FinInstnId: {
                BICFI: parsedFields['57A'],
              },
            },
            Cdtr: this.parsePartyField(parsedFields['59'] || parsedFields['59F']),
            CdtrAcct: {
              Id: {
                IBAN: this.parsePartyField(parsedFields['59'] || parsedFields['59F']).account,
              },
            },
            RmtInf: {
              Ustrd: parsedFields['70'] || '',
            },
          },
        },
      };

      return pacs008;
    } catch (error) {
      if (error instanceof TranslationError) {
          throw error;
      }
      throw new TranslationError(`Failed to translate MT103 to pacs.008: ${error.message}`, { originalMessage: mt103Message });
    }
  }

  /**
   * Translates an ISO 20022 pacs.008 object into a SWIFT MT103 message string.
   * @param pacs008 An object representing the pacs.008 message.
   * @returns The raw SWIFT MT103 message string.
   * @throws {TranslationError} if the pacs.008 object is missing required fields for MT103.
   */
  public pacs008ToMt103(pacs008: Pacs008): string {
    try {
      const tx = pacs008.FIToFICstmrCdtTrf.CdtTrfTxInf;
      const hdr = pacs008.FIToFICstmrCdtTrf.GrpHdr;

      if (!tx || !hdr) {
          throw new TranslationError("Missing CdtTrfTxInf or GrpHdr in pacs.008 message.");
      }

      const senderBic = tx.DbtrAgt.FinInstnId.BICFI;
      const receiverBic = tx.CdtrAgt.FinInstnId.BICFI;

      // Basic Header (Block 1)
      const block1 = `{1:F01${senderBic}0000000000}`;

      // Application Header (Block 2)
      const block2 = `{2:I103${receiverBic}N}`;

      // User Header (Block 3) - often empty or contains specific keys
      const block3 = `{3:}`;

      // Text Block (Block 4)
      const fields: string[] = [];
      fields.push(`:20:${tx.PmtId.InstrId}`);
      fields.push(`:23B:CRED`);
      fields.push(`:32A:${this.formatMtDate(tx.IntrBkSttlmDt)}${tx.IntrBkSttlmAmt.Ccy}${this.formatMtAmount(tx.IntrBkSttlmAmt.Amt)}`);
      fields.push(`:50K:/${tx.DbtrAcct.Id.IBAN}\n${tx.Dbtr.Nm}`);
      fields.push(`:52A:${tx.DbtrAgt.FinInstnId.BICFI}`);
      fields.push(`:57A:${tx.CdtrAgt.FinInstnId.BICFI}`);
      fields.push(`:59:/${tx.CdtrAcct.Id.IBAN}\n${tx.Cdtr.Nm}`);
      if (tx.RmtInf?.Ustrd) {
          fields.push(`:70:${tx.RmtInf.Ustrd.replace(/\n/g, '\n')}`);
      }
      fields.push(`:71A:SHA`);


      const block4 = `{4:\n${fields.join('\n')}\n-}`;
      
      // Trailer Block (Block 5) - often empty or contains checksum
      const block5 = `{5:}`;

      return [block1, block2, block3, block4, block5].join('');
    } catch (error) {
      if (error instanceof TranslationError) {
        throw error;
      }
      throw new TranslationError(`Failed to translate pacs.008 to MT103: ${error.message}`, { originalMessage: pacs008 });
    }
  }


  /**
   * A simplified parser for SWIFT MT messages. It extracts key-value pairs from block 4.
   * A real-world implementation would require a much more robust, grammar-aware parser.
   * @param message The raw MT message.
   * @param type The expected message type (e.g., '103').
   * @returns A dictionary of field tags and their values.
   */
  private parseMtMessage(message: string, type: string): Record<string, string> {
    const typeCheckRegex = new RegExp(`{2:I${type}`);
    if (!typeCheckRegex.test(message)) {
      throw new TranslationError(`Message is not of expected type MT${type}.`);
    }

    const block4Match = message.match(/{4:([\s\S]*?)-}/);
    if (!block4Match) {
      throw new TranslationError('Could not find Block 4 in the MT message.');
    }

    const block4Content = block4Match[1].trim();
    const fields: Record<string, string> = {};
    const fieldRegex = /:([0-9]{2}[A-Z]?):([\s\S]*?)(?=\n:[0-9]{2}[A-Z]?:|$)/g;
    
    let match;
    while ((match = fieldRegex.exec(block4Content)) !== null) {
      const key = match[1];
      const value = match[2].trim();
      fields[key] = value;
    }
    
    if (Object.keys(fields).length === 0) {
        throw new TranslationError('No fields found in Block 4.');
    }

    return fields;
  }

  /**
   * Parses the content of a SWIFT MT field 32A.
   * @param value The raw value of the 32A field (e.g., '231025USD12345,67').
   * @returns An array containing [isoDate, currency, amount].
   */
  private parseField32A(value: string): [string, string, string] {
    if (!value || value.length < 9) {
      throw new TranslationError('Invalid or missing field :32A:');
    }
    const year = `20${value.substring(0, 2)}`;
    const month = value.substring(2, 4);
    const day = value.substring(4, 6);
    const currency = value.substring(6, 9);
    const amount = value.substring(9).replace(',', '.');

    return [`${year}-${month}-${day}`, currency, amount];
  }

  /**
   * Parses party identifier fields like 50K or 59.
   * This is a simplified parser assuming a common structure.
   * @param value The raw value of the field.
   * @returns An object with account, name, and address lines.
   */
  private parsePartyField(value: string): { account: string; Nm: string; PstlAdr?: any } {
    if (!value) {
        throw new TranslationError('Invalid or missing party field (e.g., :50K:, :59:).');
    }
    const lines = value.split('\n');
    const account = lines[0].startsWith('/') ? lines.shift()!.substring(1) : 'NOTPROVIDED';
    const name = lines.shift() || '';
    
    // Simplistic address parsing
    const address = lines.length > 0 ? { StrtNm: lines[0], TwnNm: lines[1] || '' } : undefined;

    return { account, Nm: name, PstlAdr: address };
  }

  /**
   * Extracts the sender's BIC from the MT message header (Block 1 or 2).
   * @param message The raw MT message.
   * @returns The 11-character BIC of the sender.
   */
  private extractBicFromHeader(message: string): string {
    const block1Match = message.match(/{1:F01([A-Z0-9]{11})/);
    if (block1Match && block1Match[1]) {
        return block1Match[1];
    }
    const block2Match = message.match(/{2:O[0-9]{3}[0-9]{4}[0-9]{6}([A-Z0-9]{11})/);
    if (block2Match && block2Match[1]) {
        return block2Match[1];
    }
    throw new TranslationError("Could not determine sender's BIC from message headers.");
  }

  /**
   * Formats a date string (YYYY-MM-DD) into the MT format (YYMMDD).
   * @param isoDate The date in YYYY-MM-DD format.
   * @returns The date in YYMMDD format.
   */
  private formatMtDate(isoDate: string): string {
    return isoDate.replace(/-/g, '').substring(2);
  }

  /**
   * Formats a number into the MT amount format (with a comma as decimal separator).
   * @param amount The numeric amount.
   * @returns The amount string for an MT message.
   */
  private formatMtAmount(amount: number): string {
    return amount.toFixed(2).replace('.', ',');
  }
}
```