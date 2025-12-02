// src/core/data/EntityGraphService.ts

// --- TYPE DEFINITIONS (Assumed to be imported from a central types file) ---

/**
 * Represents a contact person, typically associated with a sales deal or partner.
 */
export type SalesContact = {
    id: string;
    name: string;
    email: string;
    phone: string;
    title: string;
    company: string;
};

/**
 * Represents a sales deal with extended details.
 */
export type SalesDealExtended = {
    id: string;
    name: string;
    value: number;
    stage: 'Prospecting' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
    status: 'Open' | 'Closed Won' | 'Closed Lost';
    company: string;
    ownerId: string;
    createdAt: Date;
    expectedCloseDate: Date;
    productsServices: string[];
    contacts: SalesContact[];
};

/**
 * Represents a member of the sales team.
 */
export type SalesTeamMember = {
    id: string;
    name: string;
    email: string;
    role: string;
};

/**
 * Represents a partner company.
 */
export interface Partner {
    id: string;
    name: string;
    tier: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
    industryFocus: string[];
}

/**
 * Represents a deal originating from a partner.
 */
export interface PartnerDeal {
    id: string;
    partnerId: string;
    dealName: string;
    value: number;
    stage: 'Prospecting' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
}

/**
 * Represents a Venture Capital firm.
 */
export interface VCFirm {
    id: string;
    name: string;
    focusArea: string[]; // e.g., ['SaaS', 'Fintech']
}

/**
 * Represents an investment event.
 */
export interface Investment {
    id: string;
    vcFirmId: string;
    companyName: string; // The company that received the investment
    amount: number;
    round: 'Seed' | 'Series A' | 'Series B' | 'Series C' | 'Other';
    date: Date;
}


// --- GRAPH STRUCTURE DEFINITIONS ---

export type NodeType =
    | 'Company'
    | 'Contact'
    | 'Deal'
    | 'PartnerProfile'
    | 'SalesTeamMember'
    | 'VCFirm'
    | 'Product';

// A union of all possible data types a node can hold.
export type AnyEntityType =
    | SalesDealExtended
    | SalesContact
    | SalesTeamMember
    | Partner
    | VCFirm
    | { id: string; name: string }; // Generic type for Companies and Products

export interface GraphNode<T = AnyEntityType> {
    id: string; // Unique, normalized ID (e.g., 'company-tech-innovators-inc')
    type: NodeType;
    data: T;
    // Store edge IDs for quick traversal
    edges: Set<string>;
}

export type EdgeLabel =
    | 'WORKS_AT'        // Contact -> Company
    | 'CONTACT_FOR'     // Contact -> Deal
    | 'OWNS'            // SalesTeamMember -> Deal
    | 'ASSOCIATED_DEAL' // Company -> Deal
    | 'IS_PARTNER'      // Company -> PartnerProfile
    | 'INVESTED_IN'     // VCFirm -> Company
    | 'USES_PRODUCT';   // Company -> Product

export interface GraphEdge {
    id: string; // Unique ID, e.g., 'sourceId->label->targetId'
    source: string; // source node ID
    target: string; // target node ID
    label: EdgeLabel;
    metadata?: Record<string, any>; // e.g., role in a deal, investment amount
}

/**
 * Manages the unified entity graph, linking disparate data points.
 * This service acts as a singleton to maintain a single graph state.
 */
export class EntityGraphService {
    private static instance: EntityGraphService;

    private nodes: Map<string, GraphNode> = new Map();
    private edges: Map<string, GraphEdge> = new Map();

    private constructor() {
        // Private constructor ensures singleton pattern.
    }

    /**
     * Gets the singleton instance of the EntityGraphService.
     */
    public static getInstance(): EntityGraphService {
        if (!EntityGraphService.instance) {
            EntityGraphService.instance = new EntityGraphService();
        }
        return EntityGraphService.instance;
    }

    // --- Graph Mutation Methods ---

    /**
     * Clears all nodes and edges from the graph.
     */
    public clearGraph(): void {
        this.nodes.clear();
        this.edges.clear();
        console.log('Entity graph cleared.');
    }

    /**
     * Adds a node to the graph. If a node with the same ID exists, it returns the existing node.
     * @param node The node to add.
     * @returns The added or existing GraphNode.
     */
    private addNode<T extends AnyEntityType>(node: Pick<GraphNode<T>, 'id' | 'type' | 'data'>): GraphNode<T> {
        if (this.nodes.has(node.id)) {
            // Optionally merge data here if needed, for now, return existing
            return this.nodes.get(node.id) as GraphNode<T>;
        }
        const newNode: GraphNode<T> = { ...node, edges: new Set() };
        this.nodes.set(node.id, newNode);
        return newNode;
    }

    /**
     * Adds an edge between two nodes. Creates a unique ID for the edge.
     * If the edge already exists, it returns the existing edge.
     * @param edgeData The edge data containing source, target, and label.
     * @returns The added or existing GraphEdge.
     */
    private addEdge(edgeData: Omit<GraphEdge, 'id'>): GraphEdge | null {
        const { source, target, label } = edgeData;
        if (!this.nodes.has(source) || !this.nodes.has(target)) {
            console.warn(`Cannot create edge: source ('${source}') or target ('${target}') node not found.`);
            return null;
        }

        const edgeId = `${source}->${label}->${target}`;
        if (this.edges.has(edgeId)) {
            return this.edges.get(edgeId)!;
        }

        const newEdge: GraphEdge = { ...edgeData, id: edgeId };
        this.edges.set(edgeId, newEdge);

        // Update the edge sets on the connected nodes
        this.nodes.get(source)!.edges.add(edgeId);
        this.nodes.get(target)!.edges.add(edgeId);

        return newEdge;
    }

    // --- Data Ingestion Methods ---

    /**
     * Processes an array of sales deals and populates the graph.
     * @param deals An array of SalesDealExtended objects.
     */
    public ingestSalesData(deals: SalesDealExtended[]): void {
        deals.forEach(deal => {
            // 1. Add Deal Node
            const dealNode = this.addNode({ id: `deal-${deal.id}`, type: 'Deal', data: deal });

            // 2. Add Company Node and link to Deal
            const companyId = `company-${this.normalizeId(deal.company)}`;
            const companyNode = this.addNode({
                id: companyId,
                type: 'Company',
                data: { id: companyId, name: deal.company },
            });
            this.addEdge({ source: companyNode.id, target: dealNode.id, label: 'ASSOCIATED_DEAL' });

            // 3. Add SalesTeamMember (Owner) Node and link to Deal
            const ownerId = `sales-member-${this.normalizeId(deal.ownerId)}`;
            const ownerNode = this.addNode({
                id: ownerId,
                type: 'SalesTeamMember',
                data: { id: ownerId, name: deal.ownerId }, // Assuming we don't have the full owner object here
            });
            this.addEdge({ source: ownerNode.id, target: dealNode.id, label: 'OWNS' });

            // 4. Add Contact Nodes and link them
            deal.contacts.forEach(contact => {
                const contactId = `contact-${this.normalizeId(contact.email)}`;
                const contactNode = this.addNode({ id: contactId, type: 'Contact', data: contact });

                // Link Contact to Company
                this.addEdge({ source: contactNode.id, target: companyNode.id, label: 'WORKS_AT' });
                // Link Contact to Deal
                this.addEdge({ source: contactNode.id, target: dealNode.id, label: 'CONTACT_FOR' });
            });

            // 5. Add Product Nodes and link them
            deal.productsServices.forEach(productName => {
                const productId = `product-${this.normalizeId(productName)}`;
                const productNode = this.addNode({
                    id: productId,
                    type: 'Product',
                    data: { id: productId, name: productName },
                });
                this.addEdge({ source: companyNode.id, target: productNode.id, label: 'USES_PRODUCT' });
            });
        });
        console.log(`Ingested ${deals.length} sales deals into the graph.`);
    }

    /**
     * Processes partner and partner deal data into the graph.
     * @param partners An array of Partner objects.
     */
    public ingestPartnerData(partners: Partner[]): void {
        partners.forEach(partner => {
            // 1. Find or create the corresponding Company node
            const companyId = `company-${this.normalizeId(partner.name)}`;
            const companyNode = this.addNode({
                id: companyId,
                type: 'Company',
                data: { id: companyId, name: partner.name },
            });

            // 2. Add PartnerProfile Node and link to Company
            const partnerProfileNode = this.addNode({
                id: `partner-${partner.id}`,
                type: 'PartnerProfile',
                data: partner
            });
            this.addEdge({ source: companyNode.id, target: partnerProfileNode.id, label: 'IS_PARTNER' });
        });
        console.log(`Ingested ${partners.length} partners into the graph.`);
    }

    /**
     * Processes VC investment data into the graph.
     * @param investments An array of Investment objects.
     * @param vcFirms An array of VCFirm objects.
     */
    public ingestVCData(investments: Investment[], vcFirms: VCFirm[]): void {
        const vcFirmMap = new Map(vcFirms.map(f => [f.id, f]));

        investments.forEach(investment => {
            const vcFirm = vcFirmMap.get(investment.vcFirmId);
            if (!vcFirm) return;

            // 1. Add VCFirm Node
            const vcFirmId = `vc-${this.normalizeId(vcFirm.name)}`;
            const vcFirmNode = this.addNode({ id: vcFirmId, type: 'VCFirm', data: vcFirm });

            // 2. Add invested Company Node
            const companyId = `company-${this.normalizeId(investment.companyName)}`;
            const companyNode = this.addNode({
                id: companyId,
                type: 'Company',
                data: { id: companyId, name: investment.companyName },
            });

            // 3. Link VCFirm to Company
            this.addEdge({
                source: vcFirmNode.id,
                target: companyNode.id,
                label: 'INVESTED_IN',
                metadata: {
                    amount: investment.amount,
                    round: investment.round,
                    date: investment.date,
                },
            });
        });
        console.log(`Ingested ${investments.length} investments into the graph.`);
    }

    // --- Graph Query Methods ---

    /**
     * Retrieves a node by its unique ID.
     * @param id The ID of the node.
     */
    public getNode(id: string): GraphNode | undefined {
        return this.nodes.get(id);
    }

    /**
     * Retrieves all nodes and edges connected to a given node.
     * @param nodeId The ID of the starting node.
     * @returns An array of objects, each containing a connected node and the edge connecting them.
     */
    public getConnectedNodes(nodeId: string): { node: GraphNode; edge: GraphEdge }[] {
        const startNode = this.getNode(nodeId);
        if (!startNode) return [];

        const connections: { node: GraphNode; edge: GraphEdge }[] = [];
        startNode.edges.forEach(edgeId => {
            const edge = this.edges.get(edgeId);
            if (!edge) return;

            const targetNodeId = edge.source === nodeId ? edge.target : edge.source;
            const targetNode = this.getNode(targetNodeId);
            if (targetNode) {
                connections.push({ node: targetNode, edge });
            }
        });

        return connections;
    }

    /**
     * Finds the full ecosystem of a company: its deals, contacts, partners, investors, etc.
     * @param companyName The name of the company to query.
     */
    public getCompanyEcosystem(companyName: string): { root: GraphNode; connections: { node: GraphNode; edge: GraphEdge }[] } | null {
        const companyId = `company-${this.normalizeId(companyName)}`;
        const companyNode = this.getNode(companyId);
        if (!companyNode) {
            return null;
        }
        return {
            root: companyNode,
            connections: this.getConnectedNodes(companyId),
        };
    }
    
    /**
     * Finds the shortest path between two nodes using Breadth-First Search.
     * @param startNodeId The ID of the starting node.
     * @param endNodeId The ID of the target node.
     * @param maxDepth The maximum number of steps to search.
     * @returns An array representing the path of nodes, or null if no path is found.
     */
    public findPath(startNodeId: string, endNodeId: string, maxDepth: number = 5): GraphNode[] | null {
        if (!this.nodes.has(startNodeId) || !this.nodes.has(endNodeId)) {
            return null;
        }
        if (startNodeId === endNodeId) {
            return [this.nodes.get(startNodeId)!];
        }

        const queue: { nodeId: string; path: string[] }[] = [{ nodeId: startNodeId, path: [startNodeId] }];
        const visited = new Set<string>([startNodeId]);

        while (queue.length > 0) {
            const { nodeId, path } = queue.shift()!;

            if (path.length > maxDepth) {
                continue;
            }

            const connections = this.getConnectedNodes(nodeId);

            for (const { node: neighbor } of connections) {
                if (neighbor.id === endNodeId) {
                    const finalPath = [...path, neighbor.id];
                    return finalPath.map(id => this.nodes.get(id)!);
                }

                if (!visited.has(neighbor.id)) {
                    visited.add(neighbor.id);
                    const newPath = [...path, neighbor.id];
                    queue.push({ nodeId: neighbor.id, path: newPath });
                }
            }
        }

        return null; // No path found
    }

    /**
     * Searches for nodes by a query string matching against node data.
     * @param query The search string.
     * @param type Optional filter by NodeType.
     * @returns An array of matching GraphNodes.
     */
    public searchNodes(query: string, type?: NodeType): GraphNode[] {
        const lowerCaseQuery = query.toLowerCase();
        const results: GraphNode[] = [];

        for (const node of this.nodes.values()) {
            if (type && node.type !== type) {
                continue;
            }

            const dataString = JSON.stringify(node.data).toLowerCase();
            if (dataString.includes(lowerCaseQuery)) {
                results.push(node);
            }
        }
        return results;
    }

    /**
     * Returns a plain object representation of the graph for visualization or serialization.
     */
    public getGraphData(): { nodes: GraphNode[], edges: GraphEdge[] } {
        return {
            nodes: Array.from(this.nodes.values()),
            edges: Array.from(this.edges.values()),
        };
    }

    /**
     * A helper function to normalize string IDs.
     * @param str The input string.
     */
    private normalizeId(str: string): string {
        return str.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    }
}
