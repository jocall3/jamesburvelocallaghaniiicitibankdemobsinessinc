import { XMLParser, X2jOptions } from 'fast-xml-parser';
import { ValidationService, ValidationError } from './validationService';
import { Document } from '../types';

/**
 * Custom error for issues during string parsing (JSON or XML).
 */
export class ParsingError extends Error {
  constructor(message: string, public readonly originalError?: unknown) {
    super(message);
    this.name = 'ParsingError';
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ParsingError);
    }
  }
}

/**
 * A service to safely parse and validate incoming JSON or XML strings
 * into strongly-typed ISO 20022 TypeScript objects.
 */
export class ParsingService {
  private readonly xmlParser: XMLParser;

  /**
   * Initializes a new instance of the ParsingService.
   * @param validationService An instance of ValidationService to validate parsed objects.
   */
  constructor(private readonly validationService: ValidationService) {
    const xmlParserOptions: Partial<X2jOptions> = {
      // Keep attributes, prefixed with '@_'
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      
      // Convert values like "true", "false", and numbers from strings
      parseAttributeValue: true,
      parseTagValue: true,
      
      // Trim whitespace from values
      trimValues: true,
      
      // Remove namespace prefixes from tags and attributes for easier processing.
      // e.g., <ns1:Document> becomes "Document"
      // This is a simplification; for complex schemas with name collisions,
      // a more sophisticated namespace handling strategy might be needed.
      transformTagName: (tagName) => tagName.replace(/^.*:/, ''),
      transformAttributeName: (attributeName) => attributeName.replace(/^.*:/, ''),

      // It's crucial for consumers to know if a tag can appear multiple times.
      // The `isArray` predicate tells the parser to always create an array for certain tags,
      // preventing ambiguity between single and multiple elements.
      // This is highly schema-dependent and should be configured with knowledge
      // of the specific ISO 20022 message types being processed.
      // Example for pain.001: 
      // isArray: (_tagName, jpath) => jpath.endsWith('.PmtInf') || jpath.endsWith('.TxInf'),
    };
    
    this.xmlParser = new XMLParser(xmlParserOptions);
  }

  /**
   * Parses a JSON string into a strongly-typed, validated ISO 20022 object.
   * @param jsonString The raw JSON string to parse.
   * @param schemaId A unique identifier for the schema to validate against (e.g., 'pain.001.001.09').
   * @returns A validated, strongly-typed object of type T.
   * @throws {ParsingError} If the JSON string is malformed.
   * @throws {ValidationError} If the parsed object fails schema validation.
   */
  public parseJson<T extends Document>(jsonString: string, schemaId: string): T {
    let parsedObject: unknown;

    try {
      parsedObject = JSON.parse(jsonString);
    } catch (error) {
      throw new ParsingError('Failed to parse JSON string.', error);
    }

    if (typeof parsedObject !== 'object' || parsedObject === null) {
      throw new ParsingError('Parsed JSON is not a valid object.');
    }

    // The validation service is expected to throw a ValidationError on failure.
    this.validationService.validate(schemaId, parsedObject);

    return parsedObject as T;
  }

  /**
   * Parses an XML string into a strongly-typed, validated ISO 20022 object.
   * The resulting object structure mirrors the XML hierarchy.
   * @param xmlString The raw XML string to parse.
   * @param schemaId A unique identifier for the schema to validate against (e.g., 'pain.001.001.09').
   * @returns A validated, strongly-typed object of type T.
   * @throws {ParsingError} If the XML string is malformed.
   * @throws {ValidationError} If the parsed object fails schema validation.
   */
  public parseXml<T extends Document>(xmlString: string, schemaId: string): T {
    let parsedObject: unknown;

    try {
      parsedObject = this.xmlParser.parse(xmlString);
    } catch (error) {
      throw new ParsingError('Failed to parse XML string.', error);
    }
    
    if (typeof parsedObject !== 'object' || parsedObject === null) {
        throw new ParsingError('Parsed XML did not result in an object.');
    }

    // The validation service is expected to throw a ValidationError on failure.
    // The schema used for validation must match the structure produced by the XML parser.
    this.validationService.validate(schemaId, parsedObject);
    
    return parsedObject as T;
  }
}