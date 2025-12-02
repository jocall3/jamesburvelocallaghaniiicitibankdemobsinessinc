/**
 * Defines the core TypeScript data structures for the GEIN Data Fabric.
 * GEIN (Global Entity Interaction Network) uses a graph-based structure
 * to manage relationships between various entities in the system.
 */

/**
 * Unique identifier for any entity within the GEIN Data Fabric.
 */
export type EntityID = string;

/**
 * Discriminator for the type of entity node. 
 * Extendable to include all major types managed by the system.
 */
export type EntityKind = 
    | 'USER' 
    | 'SALES_DEAL' 
    | 'SALES_CONTACT' 
    | 'PARTNER' 
    | 'ACTIVITY' 
    | 'COMPANY'
    | (string & {}); // Allows for external extension

/**
 * Metadata associated with an entity node, tracking fabric-level information.
 */
export interface EntityMetadata {
    /** ISO date string */
    createdAt: string; 
    /** ISO date string */
    updatedAt: string; 
    ownerId?: EntityID;
    /** Internal version tracking for schema changes or updates */
    version: number;
    /** The external system or source where this data originated (e.g., 'CRM', 'MarketingDB') */
    sourceSystem: string; 
}

/**
 * Represents a directed connection (edge) between entities.
 */
export interface EntityConnection {
    /** The ID of the target entity node */
    targetId: EntityID;
    /** Type of relationship (e.g., 'OWNS', 'MANAGES', 'IS_RELATED_TO') */
    relationshipType: string; 
    /** Numerical strength or priority of the connection */
    weight?: number;
    /** Contextual attributes specific to the connection itself (e.g., date of association) */
    attributes?: Record<string, any>; 
}

/**
 * The core data structure for an Entity Node in the GEIN Data Fabric.
 * It encapsulates the ID, type, raw data payload, and fabric-level metadata.
 * @template T - The specific data payload type (e.g., SalesDealExtended).
 * @template K - The specific kind (discriminator) of the entity.
 */
export interface EntityNode<T = Record<string, any>, K extends EntityKind = EntityKind> {
    id: EntityID;
    kind: K;
    /** The specific, application-level data structure for this entity */
    data: T; 
    metadata: EntityMetadata;
}

/**
 * A map defining the structure of the GEIN graph (adjacency list format). 
 * Key is the EntityID (source node).
 * Value is an array of outgoing connections (edges) from that node.
 */
export type ConnectionMap = Record<EntityID, EntityConnection[]>;
```