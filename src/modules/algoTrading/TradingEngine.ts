```typescript
import { EventEmitter } from 'events';

interface TradingStrategy {
    name: string;
    init: (engine: TradingEngine) => void;
    execute: (engine: TradingEngine) => void;
}

interface MarketData {
    symbol: string;
    price: number;
    volume: number;
    timestamp: Date;
}

interface Order {
    id: string;
    symbol: string;
    type: 'buy' | 'sell';
    quantity: number;
    price: number;
    status: 'open' | 'filled' | 'cancelled';
}

interface AccountState {
    balance: number;
    holdings: { [symbol: string]: number };
}

class TradingEngine extends EventEmitter {

    private strategies: TradingStrategy[] = [];
    private marketData: { [symbol: string]: MarketData } = {};
    private orders: { [id: string]: Order } = {};
    public accountState: AccountState = { balance: 100000, holdings: {} }; // Initial balance
    private isRunning: boolean = false;
    private lastTick: Date = new Date();

    constructor() {
        super();
    }

    public loadStrategy(strategy: TradingStrategy): void {
        this.strategies.push(strategy);
        strategy.init(this);
        console.log(`Strategy "${strategy.name}" loaded.`);
    }

    public receiveMarketData(data: MarketData): void {
        this.marketData[data.symbol] = data;
        this.emit('market_update', data);
        //console.log(`Market data received for ${data.symbol}: Price = ${data.price}, Volume = ${data.volume}`);
    }

    public getMarketData(symbol: string): MarketData | undefined {
        return this.marketData[symbol];
    }

    public submitOrder(order: Order): void {
        this.orders[order.id] = order;
        this.emit('order_submitted', order);
        console.log(`Order submitted: ${order.type} ${order.quantity} ${order.symbol} @ ${order.price}`);

        // Simulate order execution (for now)
        setTimeout(() => {
            this.executeOrder(order.id);
        }, 100);
    }

    private executeOrder(orderId: string): void {
        const order = this.orders[orderId];
        if (!order) {
            console.warn(`Order with ID ${orderId} not found.`);
            return;
        }

        if (order.status !== 'open') {
            console.warn(`Order with ID ${orderId} is not open.`);
            return;
        }

        order.status = 'filled';
        const marketData = this.getMarketData(order.symbol);

        if (!marketData) {
            console.warn(`Market data not found for ${order.symbol}.`);
            return;
        }

        const tradePrice = marketData.price;

        if (order.type === 'buy') {
            const cost = tradePrice * order.quantity;
            if (this.accountState.balance >= cost) {
                this.accountState.balance -= cost;
                this.accountState.holdings[order.symbol] = (this.accountState.holdings[order.symbol] || 0) + order.quantity;
                console.log(`BUY order filled: ${order.quantity} ${order.symbol} @ ${tradePrice}. New balance: ${this.accountState.balance}`);
                this.emit('order_filled', order);
            } else {
                console.warn(`Insufficient balance to execute BUY order for ${order.symbol}.`);
                order.status = 'cancelled';
                this.emit('order_cancelled', order);
            }
        } else if (order.type === 'sell') {
            const holding = this.accountState.holdings[order.symbol] || 0;
            if (holding >= order.quantity) {
                this.accountState.balance += tradePrice * order.quantity;
                this.accountState.holdings[order.symbol] -= order.quantity;
                if (this.accountState.holdings[order.symbol] === 0) {
                    delete this.accountState.holdings[order.symbol];
                }
                console.log(`SELL order filled: ${order.quantity} ${order.symbol} @ ${tradePrice}. New balance: ${this.accountState.balance}`);
                this.emit('order_filled', order);
            } else {
                console.warn(`Insufficient holdings to execute SELL order for ${order.symbol}.`);
                order.status = 'cancelled';
                this.emit('order_cancelled', order);
            }
        }

        this.orders[orderId] = order; // Update the order in the order book
    }

    public getAccountBalance(): number {
        return this.accountState.balance;
    }

    public getHoldings(): { [symbol: string]: number } {
        return this.accountState.holdings;
    }

    public start(): void {
        if (this.isRunning) return;

        this.isRunning = true;
        console.log('Trading engine started.');

        this.strategies.forEach(strategy => {
            console.log(`Executing strategy: ${strategy.name}`);
            strategy.execute(this);
        });

        this.lastTick = new Date();
    }

    public stop(): void {
        this.isRunning = false;
        console.log('Trading engine stopped.');
    }

    public isTrading(): boolean {
        return this.isRunning;
    }

    public getLastTick(): Date {
        return this.lastTick;
    }

}

export { TradingEngine, TradingStrategy, MarketData, Order };
```