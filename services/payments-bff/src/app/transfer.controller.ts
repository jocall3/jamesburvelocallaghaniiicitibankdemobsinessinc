import { IncomingMessage, ServerResponse } from 'http';
import { URL } from 'url';

// --- Type Definitions ---

/**
 * Represents the payload for initiating a new payment transfer.
 */
export interface InitiateTransferRequest {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  currency: string;
  idempotencyKey: string;
}

/**
 * Represents the state of a payment transfer.
 */
export type TransferStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

/**
 * Represents a payment transfer resource.
 */
export interface Transfer {
  id: string;
  status: TransferStatus;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  currency: string;
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Standard API error response structure.
 */
export interface ApiError {
  message: string;
  details?: unknown;
}

// --- Mock Payment Service ---
// In a real application, this would be a client for a remote microservice.
// For this self-contained example, it's an in-memory simulation.

class MockPaymentService {
  private transfers: Map<string, Transfer> = new Map();
  private idempotencyKeys: Map<string, string> = new Map(); // idempotencyKey -> transferId

  /**
   * Initiates a new payment transfer, handling idempotency.
   * @param data The transfer request data.
   * @returns A promise that resolves to the newly created or existing transfer.
   */
  public async initiateTransfer(data: InitiateTransferRequest): Promise<Transfer> {
    // Check for idempotency: if the key was used before, return the original response.
    if (this.idempotencyKeys.has(data.idempotencyKey)) {
      const existingId = this.idempotencyKeys.get(data.idempotencyKey)!;
      const existingTransfer = this.transfers.get(existingId);
      if (existingTransfer) {
        return existingTransfer;
      }
    }

    const now = new Date().toISOString();
    const newTransfer: Transfer = {
      id: `tr_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      status: 'PENDING',
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    this.transfers.set(newTransfer.id, newTransfer);
    this.idempotencyKeys.set(data.idempotencyKey, newTransfer.id);

    // Simulate asynchronous processing and eventual status update
    setTimeout(() => {
      const transfer = this.transfers.get(newTransfer.id);
      if (transfer) {
        // Simulate a 90% success rate
        transfer.status = Math.random() > 0.1 ? 'COMPLETED' : 'FAILED';
        transfer.updatedAt = new Date().toISOString();
      }
    }, 2000);

    return Promise.resolve(newTransfer);
  }

  /**
   * Retrieves a payment transfer by its ID.
   * @param id The ID of the transfer to retrieve.
   * @returns A promise that resolves to the transfer, or null if not found.
   */
  public async getTransferById(id: string): Promise<Transfer | null> {
    const transfer = this.transfers.get(id);
    return Promise.resolve(transfer || null);
  }
}

// --- Controller ---

/**
 * Handles HTTP requests for payment transfers.
 * It routes requests to the appropriate service methods and formats the responses
 * using only Node.js built-in modules.
 */
export class TransferController {
  private readonly paymentService: MockPaymentService;

  constructor() {
    // In a real application, a service client would be injected here.
    this.paymentService = new MockPaymentService();
  }

  /**
   * Main request handler for all transfer-related routes.
   * @param req The incoming HTTP request.
   * @param res The server response.
   */
  public async handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const { method, url } = req;
    const parsedUrl = new URL(url || '', `http://${req.headers.host}`);
    const path = parsedUrl.pathname;

    try {
      // Route: POST /transfers
      if (path === '/transfers' && method === 'POST') {
        await this.initiateTransfer(req, res);
      // Route: GET /transfers/:id
      } else if (path.startsWith('/transfers/') && method === 'GET') {
        const id = path.split('/')[2];
        if (id) {
          await this.getTransfer(req, res, id);
        } else {
          this.sendError(res, 400, 'Transfer ID is missing in the URL.');
        }
      } else {
        this.sendError(res, 404, 'Not Found');
      }
    } catch (error) {
      console.error('Unhandled error in TransferController:', error);
      // Ensure a response is sent even for unexpected errors
      if (!res.writableEnded) {
        this.sendError(res, 500, 'An internal server error occurred.');
      }
    }
  }

  /**
   * Handles the initiation of a new payment transfer.
   * POST /transfers
   */
  private async initiateTransfer(req: IncomingMessage, res: ServerResponse): Promise<void> {
    try {
      const body = await this.parseJsonBody<InitiateTransferRequest>(req);

      // Basic validation
      if (!body.fromAccountId || !body.toAccountId || !body.amount || !body.currency || !body.idempotencyKey) {
        return this.sendError(res, 400, 'Missing required fields: fromAccountId, toAccountId, amount, currency, idempotencyKey.');
      }
      if (typeof body.amount !== 'number' || body.amount <= 0) {
        return this.sendError(res, 400, 'Amount must be a positive number.');
      }

      const newTransfer = await this.paymentService.initiateTransfer(body);
      this.sendJson(res, 201, newTransfer);
    } catch (error) {
      if (error instanceof SyntaxError) {
        this.sendError(res, 400, 'Invalid JSON in request body.');
      } else {
        this.sendError(res, 500, 'Failed to initiate transfer.', error);
      }
    }
  }

  /**
   * Handles the retrieval of a specific payment transfer.
   * GET /transfers/:id
   */
  private async getTransfer(req: IncomingMessage, res: ServerResponse, id: string): Promise<void> {
    try {
      const transfer = await this.paymentService.getTransferById(id);
      if (transfer) {
        this.sendJson(res, 200, transfer);
      } else {
        this.sendError(res, 404, `Transfer with ID '${id}' not found.`);
      }
    } catch (error) {
      this.sendError(res, 500, 'Failed to retrieve transfer.', error);
    }
  }

  // --- Utility Methods ---

  /**
   * Sends a JSON response.
   * @param res The server response object.
   * @param statusCode The HTTP status code.
   * @param data The data to send as JSON.
   */
  private sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
    res.setHeader('Content-Type', 'application/json');
    res.writeHead(statusCode);
    res.end(JSON.stringify(data, null, 2)); // Pretty-print for readability
  }

  /**
   * Sends a standardized error response.
   * @param res The server response object.
   * @param statusCode The HTTP status code.
   * @param message The error message.
   * @param details Optional additional error details (omitted in production).
   */
  private sendError(res: ServerResponse, statusCode: number, message: string, details?: unknown): void {
    const errorResponse: ApiError = { message };
    // Avoid leaking sensitive stack traces or implementation details in production
    if (process.env.NODE_ENV !== 'production' && details) {
      errorResponse.details = details instanceof Error ? { name: details.name, message: details.message } : details;
    }
    this.sendJson(res, statusCode, errorResponse);
  }

  /**
   * Parses the JSON body from an incoming request.
   * @param req The incoming HTTP request.
   * @returns A promise that resolves to the parsed JSON object.
   */
  private parseJsonBody<T>(req: IncomingMessage): Promise<T> {
    return new Promise((resolve, reject) => {
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      req.on('end', () => {
        if (body === '') {
            // Handle empty body for POST/PUT requests
            return reject(new Error('Request body is empty.'));
        }
        try {
          resolve(JSON.parse(body));
        } catch (error) {
          reject(error);
        }
      });
      req.on('error', (err) => {
        reject(err);
      });
    });
  }
}