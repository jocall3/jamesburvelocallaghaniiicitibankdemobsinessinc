```typescript
import Ajv, { ValidateFunction, ErrorObject } from 'ajv';
import * as iso20022Schema from '../resources/iso20022.schema.json';

/**
 * Defines the structure of a validation result.
 */
export interface ValidationResult {
    /**
     * A boolean indicating whether the validation was successful.
     */
    isValid: boolean;
    /**
     * An array of validation errors, present only if validation fails.
     */
    errors?: ErrorObject[] | null;
}

/**
 * A core service that validates ISO 20022 message objects against the master schema
 * to ensure compliance before processing or transmission.
 *
 * This service is implemented as a singleton to avoid the performance overhead
 * of compiling the large ISO 20022 schema multiple times.
 */
export class ValidationService {
    private static instance: ValidationService;
    private readonly ajv: Ajv;
    private readonly mainValidator: ValidateFunction;

    /**
     * The private constructor to enforce the singleton pattern.
     * It initializes the Ajv validator and compiles the master ISO 20022 schema.
     */
    private constructor() {
        this.ajv = new Ajv({ allErrors: true });
        
        // Add the master schema to the Ajv instance with a unique key.
        // This allows referencing sub-schemas (like definitions) efficiently.
        this.ajv.addSchema(iso20022Schema, 'iso20022MasterSchema');
        
        // Get the compiled validation function for the entire schema.
        const validator = this.ajv.getSchema('iso20022MasterSchema');
        if (!validator) {
            // This should not happen if the schema is valid and added correctly.
            throw new Error('Failed to compile the master ISO 20022 schema.');
        }
        this.mainValidator = validator;
    }

    /**
     * Gets the singleton instance of the ValidationService.
     * @returns {ValidationService} The singleton instance.
     */
    public static getInstance(): ValidationService {
        if (!ValidationService.instance) {
            ValidationService.instance = new ValidationService();
        }
        return ValidationService.instance;
    }

    /**
     * Validates a given ISO 20022 message object against the root of the master schema.
     * A valid object will contain one or more properties defined in the schema's root `properties` object.
     *
     * @param {unknown} data The message object to validate.
     * @returns {ValidationResult} An object containing the validation result.
     */
    public validateMessage(data: unknown): ValidationResult {
        const isValid = this.mainValidator(data);
        return {
            isValid,
            errors: this.mainValidator.errors,
        };
    }

    /**
     * Validates a specific data type against its definition in the master schema.
     * This is useful for validating fragments, individual fields, or values of external code lists.
     *
     * @param {string} typeName The name of the type definition (e.g., 'ExternalAcceptedReason1Code').
     * @param {unknown} data The data to validate against the type definition.
     * @returns {ValidationResult} An object containing the validation result.
     * @throws {Error} If the specified typeName does not exist in the schema's definitions.
     */
    public validateType(typeName: string, data: unknown): ValidationResult {
        // The master schema references definitions using JSON Pointers.
        // We can get a specific validator for any definition within the compiled master schema.
        const validator = this.ajv.getSchema(`iso20022MasterSchema#/definitions/${typeName}`);

        if (!validator) {
            throw new Error(`Schema definition not found for type: ${typeName}`);
        }

        const isValid = validator(data);
        return {
            isValid,
            errors: validator.errors,
        };
    }
}
```