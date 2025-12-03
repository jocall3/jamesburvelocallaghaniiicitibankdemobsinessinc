// apps/corporate-finance/src/views/SupplyChainFinanceView.tsx

// --- Type Definitions ---
interface Supplier {
    id: string;
    name: string;
    rating: 'A' | 'B' | 'C';
}

interface Invoice {
    id: string;
    supplierId: string;
    invoiceNumber: string;
    amount: number;
    issueDate: Date;
    dueDate: Date;
    status: 'Pending Approval' | 'Approved for Financing' | 'Financed' | 'Paid';
}

interface SupplyChainFinanceState {
    suppliers: Supplier[];
    invoices: Invoice[];
    filterStatus: string;
    selectedInvoiceId: string | null;
}

// --- Main View Class ---
export class SupplyChainFinanceView {
    private container: HTMLElement;
    private state: SupplyChainFinanceState;

    constructor(containerId: string) {
        const containerElement = document.getElementById(containerId);
        if (!containerElement) {
            throw new Error(`Container with id "${containerId}" not found.`);
        }
        this.container = containerElement;
        this.state = this.getInitialState();

        this.injectStyles();
        this.render();
    }

    private getInitialState(): SupplyChainFinanceState {
        const today = new Date();
        const suppliers: Supplier[] = [
            { id: 'S001', name: 'Global Components Inc.', rating: 'A' },
            { id: 'S002', name: 'Precision Parts Ltd.', rating: 'B' },
            { id: 'S003', name: 'Raw Materials Co.', rating: 'A' },
            { id: 'S004', name: 'Logistics & Transport', rating: 'C' },
        ];

        const invoices: Invoice[] = [
            { id: 'INV001', supplierId: 'S001', invoiceNumber: 'GC-2023-101', amount: 50000, issueDate: new Date(today.getTime() - 30 * 86400000), dueDate: new Date(today.getTime() + 30 * 86400000), status: 'Pending Approval' },
            { id: 'INV002', supplierId: 'S002', invoiceNumber: 'PP-2023-056', amount: 75000, issueDate: new Date(today.getTime() - 25 * 86400000), dueDate: new Date(today.getTime() + 35 * 86400000), status: 'Approved for Financing' },
            { id: 'INV003', supplierId: 'S003', invoiceNumber: 'RMC-2023-789', amount: 120000, issueDate: new Date(today.getTime() - 15 * 86400000), dueDate: new Date(today.getTime() + 45 * 86400000), status: 'Financed' },
            { id: 'INV004', supplierId: 'S001', invoiceNumber: 'GC-2023-105', amount: 35000, issueDate: new Date(today.getTime() - 10 * 86400000), dueDate: new Date(today.getTime() + 20 * 86400000), status: 'Paid' },
            { id: 'INV005', supplierId: 'S004', invoiceNumber: 'LT-2023-012', amount: 22000, issueDate: new Date(today.getTime() - 5 * 86400000), dueDate: new Date(today.getTime() + 25 * 86400000), status: 'Pending Approval' },
            { id: 'INV006', supplierId: 'S002', invoiceNumber: 'PP-2023-061', amount: 95000, issueDate: new Date(today.getTime() - 20 * 86400000), dueDate: new Date(today.getTime() + 40 * 86400000), status: 'Approved for Financing' },
        ];

        return {
            suppliers,
            invoices,
            filterStatus: 'All',
            selectedInvoiceId: null,
        };
    }

    private setState(newState: Partial<SupplyChainFinanceState>) {
        this.state = { ...this.state, ...newState };
        this.render();
    }

    private formatDate(date: Date): string {
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    private formatCurrency(amount: number): string {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    }

    private getSupplierName(supplierId: string): string {
        const supplier = this.state.suppliers.find(s => s.id === supplierId);
        return supplier ? supplier.name : 'Unknown Supplier';
    }

    private handleFilterChange = (event: Event) => {
        const target = event.target as HTMLSelectElement;
        this.setState({ filterStatus: target.value });
    }

    private handleActionClick = (invoiceId: string) => {
        this.setState({ selectedInvoiceId: invoiceId });
    }
    
    private handleCloseModal = () => {
        this.setState({ selectedInvoiceId: null });
    }

    private handleConfirmAction = () => {
        if (!this.state.selectedInvoiceId) return;

        const invoice = this.state.invoices.find(inv => inv.id === this.state.selectedInvoiceId);
        if (!invoice) return;

        let nextStatus: Invoice['status'] | null = null;
        switch (invoice.status) {
            case 'Pending Approval':
                nextStatus = 'Approved for Financing';
                break;
            case 'Approved for Financing':
                nextStatus = 'Financed';
                break;
            case 'Financed':
                nextStatus = 'Paid';
                break;
        }

        if (nextStatus) {
            const updatedInvoices = this.state.invoices.map(inv =>
                inv.id === this.state.selectedInvoiceId ? { ...inv, status: nextStatus! } : inv
            );
            this.setState({ invoices: updatedInvoices, selectedInvoiceId: null });
        } else {
            this.setState({ selectedInvoiceId: null });
        }
    }

    public render() {
        this.container.innerHTML = ''; // Clear previous content

        const wrapper = document.createElement('div');
        wrapper.className = 'scf-wrapper';

        const header = document.createElement('header');
        header.className = 'scf-header';
        const title = document.createElement('h1');
        title.textContent = 'Supply Chain Finance Dashboard';
        header.appendChild(title);
        wrapper.appendChild(header);

        wrapper.appendChild(this.createDashboard());

        const main = document.createElement('main');
        main.className = 'scf-main';
        main.appendChild(this.createControls());
        main.appendChild(this.createInvoiceTable());
        wrapper.appendChild(main);
        
        if (this.state.selectedInvoiceId) {
            wrapper.appendChild(this.createModal());
        }

        this.container.appendChild(wrapper);
        this.attachEventListeners();
    }

    private createDashboard(): HTMLElement {
        const dashboard = document.createElement('section');
        dashboard.className = 'scf-dashboard';

        const totalFinanced = this.state.invoices
            .filter(inv => inv.status === 'Financed' || inv.status === 'Paid')
            .reduce((sum, inv) => sum + inv.amount, 0);

        const outstanding = this.state.invoices
            .filter(inv => inv.status === 'Financed')
            .reduce((sum, inv) => sum + inv.amount, 0);
            
        const pendingApproval = this.state.invoices.filter(inv => inv.status === 'Pending Approval').length;

        const metrics = [
            { label: 'Total Financed Volume', value: this.formatCurrency(totalFinanced) },
            { label: 'Outstanding Financed Amount', value: this.formatCurrency(outstanding) },
            { label: 'Invoices Pending Approval', value: pendingApproval.toString() },
            { label: 'Active Suppliers', value: this.state.suppliers.length.toString() },
        ];

        metrics.forEach(metric => {
            const card = document.createElement('div');
            card.className = 'scf-metric-card';
            const valueEl = document.createElement('div');
            valueEl.className = 'scf-metric-value';
            valueEl.textContent = metric.value;
            const labelEl = document.createElement('div');
            labelEl.className = 'scf-metric-label';
            labelEl.textContent = metric.label;
            card.appendChild(valueEl);
            card.appendChild(labelEl);
            dashboard.appendChild(card);
        });

        return dashboard;
    }

    private createControls(): HTMLElement {
        const controls = document.createElement('div');
        controls.className = 'scf-controls';

        const filterLabel = document.createElement('label');
        filterLabel.setAttribute('for', 'status-filter');
        filterLabel.textContent = 'Filter by status:';

        const filterSelect = document.createElement('select');
        filterSelect.id = 'status-filter';
        filterSelect.className = 'scf-select';

        const statuses = ['All', 'Pending Approval', 'Approved for Financing', 'Financed', 'Paid'];
        statuses.forEach(status => {
            const option = document.createElement('option');
            option.value = status;
            option.textContent = status;
            if (status === this.state.filterStatus) {
                option.selected = true;
            }
            filterSelect.appendChild(option);
        });

        controls.appendChild(filterLabel);
        controls.appendChild(filterSelect);

        return controls;
    }

    private createInvoiceTable(): HTMLElement {
        const tableContainer = document.createElement('div');
        tableContainer.className = 'scf-table-container';

        const table = document.createElement('table');
        table.className = 'scf-table';

        const thead = document.createElement('thead');
        thead.innerHTML = `
            <tr>
                <th>Invoice #</th>
                <th>Supplier</th>
                <th>Amount</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Action</th>
            </tr>
        `;
        table.appendChild(thead);

        const tbody = document.createElement('tbody');
        const filteredInvoices = this.state.invoices.filter(inv =>
            this.state.filterStatus === 'All' || inv.status === this.state.filterStatus
        );

        if (filteredInvoices.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 7;
            td.textContent = 'No invoices match the current filter.';
            td.style.textAlign = 'center';
            tr.appendChild(td);
            tbody.appendChild(tr);
        } else {
            filteredInvoices.forEach(invoice => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${invoice.invoiceNumber}</td>
                    <td>${this.getSupplierName(invoice.supplierId)}</td>
                    <td>${this.formatCurrency(invoice.amount)}</td>
                    <td>${this.formatDate(invoice.issueDate)}</td>
                    <td>${this.formatDate(invoice.dueDate)}</td>
                    <td><span class="scf-status scf-status-${invoice.status.toLowerCase().replace(/ /g, '-')}">${invoice.status}</span></td>
                `;
                
                const actionTd = document.createElement('td');
                if (invoice.status !== 'Paid') {
                    const actionButton = document.createElement('button');
                    actionButton.className = 'scf-button scf-button-primary';
                    actionButton.dataset.invoiceId = invoice.id;
                    
                    let buttonText = '';
                    switch (invoice.status) {
                        case 'Pending Approval': buttonText = 'Approve'; break;
                        case 'Approved for Financing': buttonText = 'Finance'; break;
                        case 'Financed': buttonText = 'Mark as Paid'; break;
                    }
                    actionButton.textContent = buttonText;
                    actionTd.appendChild(actionButton);
                } else {
                    actionTd.textContent = '—';
                }
                tr.appendChild(actionTd);
                tbody.appendChild(tr);
            });
        }

        table.appendChild(tbody);
        tableContainer.appendChild(table);
        return tableContainer;
    }
    
    private createModal(): HTMLElement {
        const invoice = this.state.invoices.find(inv => inv.id === this.state.selectedInvoiceId);
        if (!invoice) return document.createElement('div');

        const overlay = document.createElement('div');
        overlay.className = 'scf-modal-overlay';

        const modal = document.createElement('div');
        modal.className = 'scf-modal';

        const modalHeader = document.createElement('div');
        modalHeader.className = 'scf-modal-header';
        const modalTitle = document.createElement('h3');
        
        let actionText = '';
        let confirmationText = '';
        switch (invoice.status) {
            case 'Pending Approval': 
                actionText = 'Approve Invoice';
                confirmationText = `Are you sure you want to approve invoice ${invoice.invoiceNumber} for financing?`;
                break;
            case 'Approved for Financing': 
                actionText = 'Finance Invoice';
                confirmationText = `Proceed with financing for invoice ${invoice.invoiceNumber} (${this.formatCurrency(invoice.amount)})?`;
                break;
            case 'Financed': 
                actionText = 'Mark Invoice as Paid';
                confirmationText = `Confirm that invoice ${invoice.invoiceNumber} has been paid in full.`;
                break;
        }
        modalTitle.textContent = actionText;
        modalHeader.appendChild(modalTitle);
        
        const closeButton = document.createElement('button');
        closeButton.className = 'scf-modal-close';
        closeButton.innerHTML = '&times;';
        closeButton.id = 'scf-modal-close-btn';
        modalHeader.appendChild(closeButton);
        
        const modalBody = document.createElement('div');
        modalBody.className = 'scf-modal-body';
        modalBody.textContent = confirmationText;

        const modalFooter = document.createElement('div');
        modalFooter.className = 'scf-modal-footer';
        
        const cancelButton = document.createElement('button');
        cancelButton.className = 'scf-button scf-button-secondary';
        cancelButton.textContent = 'Cancel';
        cancelButton.id = 'scf-modal-cancel-btn';

        const confirmButton = document.createElement('button');
        confirmButton.className = 'scf-button scf-button-primary';
        confirmButton.textContent = 'Confirm';
        confirmButton.id = 'scf-modal-confirm-btn';

        modalFooter.appendChild(cancelButton);
        modalFooter.appendChild(confirmButton);

        modal.appendChild(modalHeader);
        modal.appendChild(modalBody);
        modal.appendChild(modalFooter);
        overlay.appendChild(modal);

        return overlay;
    }

    private attachEventListeners() {
        const filterSelect = this.container.querySelector('#status-filter');
        if (filterSelect) {
            filterSelect.addEventListener('change', this.handleFilterChange);
        }

        const actionButtons = this.container.querySelectorAll('.scf-button-primary[data-invoice-id]');
        actionButtons.forEach(button => {
            const btn = button as HTMLButtonElement;
            btn.addEventListener('click', () => this.handleActionClick(btn.dataset.invoiceId!));
        });
        
        const closeModalBtn = this.container.querySelector('#scf-modal-close-btn');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', this.handleCloseModal);
        }
        
        const cancelModalBtn = this.container.querySelector('#scf-modal-cancel-btn');
        if (cancelModalBtn) {
            cancelModalBtn.addEventListener('click', this.handleCloseModal);
        }
        
        const confirmModalBtn = this.container.querySelector('#scf-modal-confirm-btn');
        if (confirmModalBtn) {
            confirmModalBtn.addEventListener('click', this.handleConfirmAction);
        }
        
        const modalOverlay = this.container.querySelector('.scf-modal-overlay');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    this.handleCloseModal();
                }
            });
        }
    }

    private injectStyles() {
        const styleId = 'scf-view-styles';
        if (document.getElementById(styleId)) return;

        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
            :root {
                --scf-primary-color: #0052cc;
                --scf-secondary-color: #f4f5f7;
                --scf-text-color: #172b4d;
                --scf-text-light-color: #5e6c84;
                --scf-border-color: #dfe1e6;
                --scf-bg-color: #ffffff;
                --scf-font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                --scf-border-radius: 4px;
                --scf-box-shadow: 0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24);
            }
            .scf-wrapper {
                font-family: var(--scf-font-family);
                color: var(--scf-text-color);
                background-color: var(--scf-secondary-color);
                padding: 24px;
                height: 100vh;
                box-sizing: border-box;
                overflow-y: auto;
            }
            .scf-header {
                margin-bottom: 24px;
            }
            .scf-header h1 {
                font-size: 28px;
                font-weight: 600;
                margin: 0;
            }
            .scf-dashboard {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
                gap: 20px;
                margin-bottom: 24px;
            }
            .scf-metric-card {
                background-color: var(--scf-bg-color);
                padding: 20px;
                border-radius: var(--scf-border-radius);
                box-shadow: var(--scf-box-shadow);
            }
            .scf-metric-value {
                font-size: 24px;
                font-weight: 600;
                margin-bottom: 8px;
            }
            .scf-metric-label {
                font-size: 14px;
                color: var(--scf-text-light-color);
            }
            .scf-main {
                background-color: var(--scf-bg-color);
                padding: 24px;
                border-radius: var(--scf-border-radius);
                box-shadow: var(--scf-box-shadow);
            }
            .scf-controls {
                margin-bottom: 20px;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .scf-select {
                padding: 8px 12px;
                border: 1px solid var(--scf-border-color);
                border-radius: var(--scf-border-radius);
                font-size: 14px;
                background-color: white;
            }
            .scf-table-container {
                overflow-x: auto;
            }
            .scf-table {
                width: 100%;
                border-collapse: collapse;
            }
            .scf-table th, .scf-table td {
                padding: 12px 15px;
                text-align: left;
                border-bottom: 1px solid var(--scf-border-color);
                white-space: nowrap;
            }
            .scf-table th {
                font-weight: 600;
                font-size: 12px;
                text-transform: uppercase;
                color: var(--scf-text-light-color);
            }
            .scf-table tbody tr:last-child td {
                border-bottom: none;
            }
            .scf-status {
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 500;
            }
            .scf-status-pending-approval { background-color: #fffae6; color: #974f0c; }
            .scf-status-approved-for-financing { background-color: #e6f7ff; color: #0052cc; }
            .scf-status-financed { background-color: #deebff; color: #0747a6; }
            .scf-status-paid { background-color: #e3fcef; color: #006644; }
            .scf-button {
                border: none;
                border-radius: var(--scf-border-radius);
                padding: 8px 16px;
                font-size: 14px;
                cursor: pointer;
                transition: background-color 0.2s;
                font-weight: 500;
            }
            .scf-button-primary {
                background-color: var(--scf-primary-color);
                color: white;
            }
            .scf-button-primary:hover {
                background-color: #0065ff;
            }
            .scf-button-secondary {
                background-color: #dfe1e6;
                color: var(--scf-text-color);
            }
            .scf-button-secondary:hover {
                background-color: #c1c7d0;
            }
            .scf-modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(9, 30, 66, 0.54);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 1000;
            }
            .scf-modal {
                background-color: var(--scf-bg-color);
                border-radius: var(--scf-border-radius);
                box-shadow: 0 4px 8px rgba(0,0,0,0.2);
                width: 90%;
                max-width: 500px;
            }
            .scf-modal-header {
                padding: 16px 24px;
                border-bottom: 1px solid var(--scf-border-color);
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            .scf-modal-header h3 {
                margin: 0;
                font-size: 20px;
            }
            .scf-modal-close {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: var(--scf-text-light-color);
                padding: 0;
                line-height: 1;
            }
            .scf-modal-body {
                padding: 24px;
                font-size: 16px;
                line-height: 1.5;
            }
            .scf-modal-footer {
                padding: 16px 24px;
                border-top: 1px solid var(--scf-border-color);
                display: flex;
                justify-content: flex-end;
                gap: 10px;
            }
        `;
        document.head.appendChild(style);
    }
}