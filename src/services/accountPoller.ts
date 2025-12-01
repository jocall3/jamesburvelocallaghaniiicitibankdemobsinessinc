```typescript
import { FinicityAPI } from '../api/finicityApi';
import { Customer } from '../models/customer';
import { logger } from '../utils/logger';

// How often the poller should run to check for stale accounts.
const POLLING_INTERVAL_HOURS = 4;

// How old an account's last successful aggregation can be before we trigger a manual refresh.
// Finicity automatically refreshes accounts daily. We add an hour buffer.
const REFRESH_THRESHOLD_HOURS = 25;

// The number of customers to fetch per API call during pagination.
const CUSTOMER_FETCH_LIMIT = 250;

/**
 * A background service that periodically checks for customer accounts that haven't
 * been refreshed recently and triggers a manual refresh. This acts as a fallback
 * to Finicity's daily automatic refresh process.
 */
export class AccountPoller {
    private timerId: NodeJS.Timeout | null = null;
    private isRunning: boolean = false;

    constructor(private readonly finicityApi: FinicityAPI) {}

    /**
     * Starts the polling service.
     * If the service is already running, this method does nothing.
     */
    public start(): void {
        if (this.isRunning) {
            logger.warn('[AccountPoller] Poller is already running.');
            return;
        }

        logger.info(`[AccountPoller] Starting poller with a ${POLLING_INTERVAL_HOURS}-hour interval.`);
        this.isRunning = true;

        // Perform an initial poll immediately, then set the interval for subsequent polls.
        this.pollAccounts().catch(error => {
            logger.error('[AccountPoller] Initial poll execution failed.', { error });
        });

        this.timerId = setInterval(
            () => this.pollAccounts().catch(error => {
                logger.error('[AccountPoller] Scheduled poll execution failed.', { error });
            }),
            POLLING_INTERVAL_HOURS * 60 * 60 * 1000
        );
    }

    /**
     * Stops the polling service.
     * If the service is not running, this method does nothing.
     */
    public stop(): void {
        if (!this.isRunning || !this.timerId) {
            logger.warn('[AccountPoller] Poller is not running.');
            return;
        }

        logger.info('[AccountPoller] Stopping poller.');
        clearInterval(this.timerId);
        this.timerId = null;
        this.isRunning = false;
    }

    /**
     * The main polling logic that fetches all customers and checks their accounts for staleness.
     */
    private async pollAccounts(): Promise<void> {
        logger.info('[AccountPoller] Starting new polling cycle for stale accounts.');

        try {
            const customers = await this.fetchAllActiveCustomers();
            logger.info(`[AccountPoller] Found ${customers.length} active customers to check.`);

            // Process customers serially to avoid rate limiting.
            for (const customer of customers) {
                await this.checkAndRefreshCustomerAccounts(customer.id);
            }

            logger.info('[AccountPoller] Finished polling cycle.');
        } catch (error) {
            logger.error('[AccountPoller] Unhandled error during account polling cycle.', { error });
        }
    }

    /**
     * Fetches all active customers from the Finicity API, handling pagination.
     * @returns A promise that resolves to an array of all active customers.
     */
    private async fetchAllActiveCustomers(): Promise<Customer[]> {
        const allCustomers: Customer[] = [];
        let currentPage = 1;
        let hasMorePages = true;

        logger.debug('[AccountPoller] Fetching all active customers...');

        while (hasMorePages) {
            try {
                const response = await this.finicityApi.customers.getCustomers({
                    type: 'active',
                    start: currentPage,
                    limit: CUSTOMER_FETCH_LIMIT,
                });

                if (response.customers && response.customers.length > 0) {
                    allCustomers.push(...response.customers);
                }

                hasMorePages = response.moreAvailable;
                if (hasMorePages) {
                    currentPage++;
                }
            } catch (error) {
                logger.error(`[AccountPoller] Failed to fetch customer page ${currentPage}. Aborting customer fetch.`, { error });
                hasMorePages = false; // Stop pagination on error.
            }
        }

        return allCustomers;
    }

    /**
     * Checks if any account for a given customer is stale and triggers a refresh if needed.
     * @param customerId The ID of the customer to check.
     */
    private async checkAndRefreshCustomerAccounts(customerId: string): Promise<void> {
        try {
            const { accounts } = await this.finicityApi.accounts.getCustomerAccounts(customerId);

            if (!accounts || accounts.length === 0) {
                logger.debug(`[AccountPoller] Customer ${customerId} has no accounts to check.`);
                return;
            }

            const refreshThresholdTimestamp = Date.now() - (REFRESH_THRESHOLD_HOURS * 60 * 60 * 1000);

            // A refresh is needed if any account's last successful aggregation is older than our threshold.
            const needsRefresh = accounts.some(account => {
                const lastSuccessTimestamp = (account.aggregationSuccessDate ?? 0) * 1000;
                return lastSuccessTimestamp > 0 && lastSuccessTimestamp < refreshThresholdTimestamp;
            });

            if (needsRefresh) {
                logger.info(`[AccountPoller] Customer ${customerId} has stale accounts. Triggering refresh.`);
                await this.finicityApi.accounts.refreshCustomerAccounts(customerId);
                logger.info(`[AccountPoller] Successfully initiated refresh for customer ${customerId}.`);
            } else {
                logger.debug(`[AccountPoller] All accounts for customer ${customerId} are up-to-date.`);
            }
        } catch (error) {
            logger.error(`[AccountPoller] Failed to check or refresh accounts for customer ${customerId}.`, { error });
        }
    }
}
```