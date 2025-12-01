```typescript
/**
 * A service to serialize structured ISO 20022 TypeScript objects into valid,
 * well-formed JSON or XML message strings for transmission.
 */
export class GenerationService {
    /**
     * Serializes a TypeScript object into a JSON string.
     * @param data The object to serialize.
     * @param prettyPrint Whether to format the JSON for readability with an indent of 2 spaces.
     * @returns A JSON string representation of the object.
     * @throws {Error} if the input data is null/undefined or if serialization fails.
     */
    public serializeToJson(data: Record<string, any>, prettyPrint = false): string {
        if (!data) {
            throw new Error('Input data for JSON serialization cannot be null or undefined.');
        }
        try {
            return JSON.stringify(data, null, prettyPrint ? 2 : undefined);
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            throw new Error(`Failed to serialize data to JSON: ${message}`);
        }
    }

    /**
     * Serializes a TypeScript object into an XML string.
     * @param data The object to serialize.
     * @param rootElement The name of the root element for the XML document.
     * @param prettyPrint Whether to format the XML for readability with an indent of 2 spaces.
     * @returns An XML string representation of the object.
     * @throws {Error} if input data or rootElement is invalid, or if serialization fails.
     */
    public serializeToXml(data: Record<string, any>, rootElement: string, prettyPrint = false): string {
        if (!data) {
            throw new Error('Input data for XML serialization cannot be null or undefined.');
        }
        if (!rootElement || !/^[a-zA-Z_][a-zA-Z0-9_.-]*$/.test(rootElement)) {
            throw new Error('A valid root element name must be provided for XML serialization.');
        }

        try {
            const declaration = '<?xml version="1.0" encoding="UTF-8"?>';
            const xmlBody = this.convertObjectToXml(data, rootElement, prettyPrint, 0);
            
            return `${declaration}${prettyPrint ? '\n' : ''}${xmlBody.trimEnd()}`;
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            throw new Error(`Failed to serialize data to XML: ${message}`);
        }
    }

    /**
     * Recursively converts a TypeScript object into an XML element string.
     * @param obj The object to convert.
     * @param tagName The tag name for the resulting XML element.
     * @param pretty Whether to format the XML.
     * @param indentLevel The current indentation level.
     * @returns An XML string for the object.
     */
    private convertObjectToXml(obj: Record<string, any>, tagName: string, pretty: boolean, indentLevel: number): string {
        const indentStr = pretty ? ' '.repeat(indentLevel * 2) : '';
        const newline = pretty ? '\n' : '';

        let attributes = '';
        let children = '';

        for (const key in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, key)) {
                if (key.startsWith('$')) {
                    const attrName = key.substring(1);
                    if (obj[key] !== null && obj[key] !== undefined) {
                      const attrValue = this.escapeXml(String(obj[key]));
                      attributes += ` ${attrName}="${attrValue}"`;
                    }
                } else {
                    children += this.convertValueToXml(obj[key], key, pretty, indentLevel + 1);
                }
            }
        }

        if (children) {
            return `${indentStr}<${tagName}${attributes}>${newline}${children}${indentStr}</${tagName}>${newline}`;
        }
        return `${indentStr}<${tagName}${attributes}/>${newline}`;
    }

    /**
     * Converts any TypeScript value into an XML string fragment. This acts as a dispatcher.
     * @param value The value to convert.
     * @param tagName The tag name for the element(s).
     * @param pretty Whether to format the XML.
     * @param indentLevel The current indentation level.
     * @returns An XML string fragment representing the value.
     */
    private convertValueToXml(value: any, tagName: string, pretty: boolean, indentLevel: number): string {
        const indentStr = pretty ? ' '.repeat(indentLevel * 2) : '';
        const newline = pretty ? '\n' : '';

        if (value === null || value === undefined) {
            return `${indentStr}<${tagName}/>${newline}`;
        }

        if (Array.isArray(value)) {
            return value.map(item => this.convertValueToXml(item, tagName, pretty, indentLevel)).join('');
        }

        if (typeof value === 'object') {
            return this.convertObjectToXml(value, tagName, pretty, indentLevel);
        }

        const content = this.escapeXml(String(value));
        return `${indentStr}<${tagName}>${content}</${tagName}>${newline}`;
    }

    /**
     * Escapes special characters for XML content and attribute values.
     * @param unsafe The string to escape.
     * @returns The escaped string.
     */
    private escapeXml(unsafe: string): string {
        return unsafe.replace(/[<>&'"]/g, (c) => {
            switch (c) {
                case '<': return '&lt;';
                case '>': return '&gt;';
                case '&': return '&amp;';
                case "'": return '&apos;';
                case '"': return '&quot;';
                default: return c;
            }
        });
    }
}
```