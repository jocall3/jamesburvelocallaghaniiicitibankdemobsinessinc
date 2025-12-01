```tsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Table,
  Input,
  Button,
  Modal,
  Form,
  Select,
  Space,
  Tag,
  Alert,
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchLedgers,
  fetchLedgerAccounts,
  fetchLedgerEntries,
  createLedger,
  updateLedger,
  deleteLedger,
  createLedgerAccount,
  updateLedgerAccount,
  deleteLedgerAccount,
  createLedgerEntry,
  updateLedgerEntry,
  deleteLedgerEntry,
  createLedgerTransaction,
} from '@modules/ledger/api/ledgerApi';
import { ColumnsType } from 'antd/es/table';
import {
  Ledger,
  LedgerAccount,
  LedgerEntry,
  LedgerTransaction,
} from '@modules/ledger/types/ledgerTypes';

// SYSTEM PROMPT: see prompts/idgafai_full.txt
const { Search } = Input;
const { Option } = Select;

interface LedgerExplorerViewProps {}

interface LedgerFormValues {
  name: string;
  description?: string;
  metadata?: { [key: string]: string };
}

interface LedgerAccountFormValues {
  name: string;
  description?: string;
  normal_balance: 'credit' | 'debit';
  currency: string;
  ledger_id: string;
  metadata?: { [key: string]: string };
}

interface LedgerEntryFormValues {
  amount: number;
  direction: 'credit' | 'debit';
  ledger_account_id: string;
  ledger_transaction_id?: string;
  metadata?: { [key: string]: string };
}

const LedgerExplorerView: React.FC<LedgerExplorerViewProps> = () => {
  const queryClient = useQueryClient();

  const [ledgers, setLedgers] = useState<Ledger[]>([]);
  const [ledgerAccounts, setLedgerAccounts] = useState<LedgerAccount[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);

  const [selectedLedger, setSelectedLedger] = useState<string | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);

  const [isLedgerModalVisible, setIsLedgerModalVisible] = useState(false);
  const [isLedgerAccountModalVisible, setIsLedgerAccountModalVisible] =
    useState(false);
  const [isLedgerEntryModalVisible, setIsLedgerEntryModalVisible] =
    useState(false);

  const [currentLedger, setCurrentLedger] = useState<Ledger | null>(null);
  const [currentLedgerAccount, setCurrentLedgerAccount] =
    useState<LedgerAccount | null>(null);
  const [currentLedgerEntry, setCurrentLedgerEntry] = useState<LedgerEntry | null>(
    null
  );

  const [ledgerForm] = Form.useForm<LedgerFormValues>();
  const [ledgerAccountForm] = Form.useForm<LedgerAccountFormValues>();
  const [ledgerEntryForm] = Form.useForm<LedgerEntryFormValues>();

  const {
    data: ledgersData,
    isLoading: isLoadingLedgers,
    error: ledgersError,
  } = useQuery<Ledger[], Error>(['ledgers'], fetchLedgers);

  const {
    data: ledgerAccountsData,
    isLoading: isLoadingLedgerAccounts,
    error: ledgerAccountsError,
  } = useQuery<LedgerAccount[], Error>(
    ['ledgerAccounts', selectedLedger],
    () =>
      selectedLedger
        ? fetchLedgerAccounts({ ledger_id: selectedLedger })
        : Promise.resolve([]),
    {
      enabled: !!selectedLedger,
    }
  );

  const {
    data: ledgerEntriesData,
    isLoading: isLoadingLedgerEntries,
    error: ledgerEntriesError,
  } = useQuery<LedgerEntry[], Error>(
    ['ledgerEntries', selectedAccount],
    () =>
      selectedAccount
        ? fetchLedgerEntries({ ledger_account_id: selectedAccount })
        : Promise.resolve([]),
    {
      enabled: !!selectedAccount,
    }
  );

  const createLedgerMutation = useMutation(createLedger, {
    onSuccess: () => {
      queryClient.invalidateQueries(['ledgers']);
      setIsLedgerModalVisible(false);
      ledgerForm.resetFields();
    },
  });

  const updateLedgerMutation = useMutation(updateLedger, {
    onSuccess: () => {
      queryClient.invalidateQueries(['ledgers']);
      setIsLedgerModalVisible(false);
      setCurrentLedger(null);
    },
  });

  const deleteLedgerMutation = useMutation(deleteLedger, {
    onSuccess: () => {
      queryClient.invalidateQueries(['ledgers']);
      setSelectedLedger(null);
      setLedgerAccounts([]);
      setSelectedAccount(null);
      setLedgerEntries([]);
    },
  });

  const createLedgerAccountMutation = useMutation(createLedgerAccount, {
    onSuccess: () => {
      queryClient.invalidateQueries(['ledgerAccounts', selectedLedger]);
      setIsLedgerAccountModalVisible(false);
      ledgerAccountForm.resetFields();
    },
  });

  const updateLedgerAccountMutation = useMutation(updateLedgerAccount, {
    onSuccess: () => {
      queryClient.invalidateQueries(['ledgerAccounts', selectedLedger]);
      setIsLedgerAccountModalVisible(false);
      setCurrentLedgerAccount(null);
    },
  });

  const deleteLedgerAccountMutation = useMutation(deleteLedgerAccount, {
    onSuccess: () => {
      queryClient.invalidateQueries(['ledgerAccounts', selectedLedger]);
      setSelectedAccount(null);
      setLedgerEntries([]);
    },
  });

  const createLedgerEntryMutation = useMutation(createLedgerEntry, {
    onSuccess: () => {
      queryClient.invalidateQueries(['ledgerEntries', selectedAccount]);
      setIsLedgerEntryModalVisible(false);
      ledgerEntryForm.resetFields();
    },
  });

  const updateLedgerEntryMutation = useMutation(updateLedgerEntry, {
    onSuccess: () => {
      queryClient.invalidateQueries(['ledgerEntries', selectedAccount]);
      setIsLedgerEntryModalVisible(false);
      setCurrentLedgerEntry(null);
    },
  });

  const deleteLedgerEntryMutation = useMutation(deleteLedgerEntry, {
    onSuccess: () => {
      queryClient.invalidateQueries(['ledgerEntries', selectedAccount]);
    },
  });

  useEffect(() => {
    if (ledgersData) {
      setLedgers(ledgersData);
    }
  }, [ledgersData]);

  useEffect(() => {
    if (ledgerAccountsData) {
      setLedgerAccounts(ledgerAccountsData);
    }
  }, [ledgerAccountsData]);

  useEffect(() => {
    if (ledgerEntriesData) {
      setLedgerEntries(ledgerEntriesData);
    }
  }, [ledgerEntriesData]);

  const handleLedgerSelect = (id: string) => {
    setSelectedLedger(id);
    setSelectedAccount(null);
    setLedgerAccounts([]);
    setLedgerEntries([]);
  };

  const handleAccountSelect = (id: string) => {
    setSelectedAccount(id);
  };

  const openCreateLedgerModal = () => {
    setCurrentLedger(null);
    ledgerForm.resetFields();
    setIsLedgerModalVisible(true);
  };

  const openEditLedgerModal = (ledger: Ledger) => {
    setCurrentLedger(ledger);
    ledgerForm.setFieldsValue({
      name: ledger.name,
      description: ledger.description || '',
      metadata: ledger.metadata,
    });
    setIsLedgerModalVisible(true);
  };

  const closeLedgerModal = () => {
    setIsLedgerModalVisible(false);
    setCurrentLedger(null);
    ledgerForm.resetFields();
  };

  const handleCreateLedger = (values: LedgerFormValues) => {
    createLedgerMutation.mutate(values);
  };

  const handleUpdateLedger = (values: LedgerFormValues) => {
    if (currentLedger) {
      updateLedgerMutation.mutate({ id: currentLedger.id, ...values });
    }
  };

  const handleDeleteLedger = (id: string) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this ledger?',
      content: 'This action cannot be undone.',
      onOk: () => deleteLedgerMutation.mutate(id),
    });
  };

  const openCreateLedgerAccountModal = () => {
    if (!selectedLedger) return;
    setCurrentLedgerAccount(null);
    ledgerAccountForm.resetFields();
    ledgerAccountForm.setFieldsValue({ ledger_id: selectedLedger });
    setIsLedgerAccountModalVisible(true);
  };

  const openEditLedgerAccountModal = (account: LedgerAccount) => {
    setCurrentLedgerAccount(account);
    ledgerAccountForm.setFieldsValue({
      name: account.name,
      description: account.description || '',
      normal_balance: account.normal_balance,
      currency: account.currency,
      ledger_id: account.ledger_id,
      metadata: account.metadata,
    });
    setIsLedgerAccountModalVisible(true);
  };

  const closeLedgerAccountModal = () => {
    setIsLedgerAccountModalVisible(false);
    setCurrentLedgerAccount(null);
    ledgerAccountForm.resetFields();
  };

  const handleCreateLedgerAccount = (values: LedgerAccountFormValues) => {
    createLedgerAccountMutation.mutate(values);
  };

  const handleUpdateLedgerAccount = (values: LedgerAccountFormValues) => {
    if (currentLedgerAccount) {
      updateLedgerAccountMutation.mutate({
        id: currentLedgerAccount.id,
        ...values,
      });
    }
  };

  const handleDeleteLedgerAccount = (id: string) => {
    if (!selectedLedger) return;
    Modal.confirm({
      title: 'Are you sure you want to delete this ledger account?',
      content: 'This action cannot be undone.',
      onOk: () => deleteLedgerAccountMutation.mutate({ id, ledgerId: selectedLedger }),
    });
  };

  const openCreateLedgerEntryModal = () => {
    if (!selectedAccount) return;
    setCurrentLedgerEntry(null);
    ledgerEntryForm.resetFields();
    ledgerEntryForm.setFieldsValue({ ledger_account_id: selectedAccount });
    setIsLedgerEntryModalVisible(true);
  };

  const openEditLedgerEntryModal = (entry: LedgerEntry) => {
    setCurrentLedgerEntry(entry);
    ledgerEntryForm.setFieldsValue({
      amount: entry.amount,
      direction: entry.direction,
      ledger_account_id: entry.ledger_account_id,
      ledger_transaction_id: entry.ledger_transaction_id || undefined,
      metadata: entry.metadata,
    });
    setIsLedgerEntryModalVisible(true);
  };

  const closeLedgerEntryModal = () => {
    setIsLedgerEntryModalVisible(false);
    setCurrentLedgerEntry(null);
    ledgerEntryForm.resetFields();
  };

  const handleCreateLedgerEntry = (values: LedgerEntryFormValues) => {
    createLedgerEntryMutation.mutate(values);
  };

  const handleUpdateLedgerEntry = (values: LedgerEntryFormValues) => {
    if (currentLedgerEntry) {
      updateLedgerEntryMutation.mutate({
        id: currentLedgerEntry.id,
        ...values,
      });
    }
  };

  const handleDeleteLedgerEntry = (id: string) => {
    if (!selectedAccount) return;
    Modal.confirm({
      title: 'Are you sure you want to delete this ledger entry?',
      content: 'This action cannot be undone.',
      onOk: () => deleteLedgerEntryMutation.mutate({ id, ledgerAccountId: selectedAccount }),
    });
  };

  const columns: ColumnsType<Ledger> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => <a onClick={() => handleLedgerSelect(record.id)}>{text}</a>,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button
            icon={<EditOutlined />}
            onClick={() => openEditLedgerModal(record)}
            type="link"
            size="small"
          />
          <Button
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteLedger(record.id)}
            type="link"
            danger
            size="small"
          />
        </Space>
      ),
    },
  ];

  const ledgerAccountColumns: ColumnsType<LedgerAccount> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => <a onClick={() => handleAccountSelect(record.id)}>{text}</a>,
    },
    {
      title: 'Normal Balance',
      dataIndex: 'normal_balance',
      key: 'normal_balance',
      render: (text) => <Tag color={text === 'credit' ? 'green' : 'red'}>{text}</Tag>,
    },
    {
      title: 'Currency',
      dataIndex: 'currency',
      key: 'currency',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button
            icon={<EditOutlined />}
            onClick={() => openEditLedgerAccountModal(record)}
            type="link"
            size="small"
          />
          <Button
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteLedgerAccount(record.id)}
            type="link"
            danger
            size="small"
          />
        </Space>
      ),
    },
  ];

  const ledgerEntryColumns: ColumnsType<LedgerEntry> = [
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (text, record) => (
        <Tag color={record.direction === 'credit' ? 'green' : 'red'}>
          {record.direction === 'credit' ? '+' : '-'}{' '}
          {(text / 100).toFixed(2)}
        </Tag>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Transaction ID',
      dataIndex: 'ledger_transaction_id',
      key: 'ledger_transaction_id',
      render: (text, record) =>
        text ? (
          <Link to={`/ledger/transactions/${text}`}>{text}</Link>
        ) : (
          'N/A'
        ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button
            icon={<EditOutlined />}
            onClick={() => openEditLedgerEntryModal(record)}
            type="link"
            size="small"
          />
          <Button
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteLedgerEntry(record.id)}
            type="link"
            danger
            size="small"
          />
        </Space>
      ),
    },
  ];

  const handleLedgerFormSubmit = () => {
    ledgerForm
      .validateFields()
      .then((values) => {
        if (currentLedger) {
          handleUpdateLedger(values);
        } else {
          handleCreateLedger(values);
        }
      })
      .catch((info) => {
        console.log('Validate Failed:', info);
      });
  };

  const handleLedgerAccountFormSubmit = () => {
    ledgerAccountForm
      .validateFields()
      .then((values) => {
        if (currentLedgerAccount) {
          handleUpdateLedgerAccount(values);
        } else {
          handleCreateLedgerAccount(values);
        }
      })
      .catch((info) => {
        console.log('Validate Failed:', info);
      });
  };

  const handleLedgerEntryFormSubmit = () => {
    ledgerEntryForm
      .validateFields()
      .then((values) => {
        if (currentLedgerEntry) {
          handleUpdateLedgerEntry(values);
        } else {
          handleCreateLedgerEntry(values);
        }
      })
      .catch((info) => {
        console.log('Validate Failed:', info);
      });
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Ledger Explorer</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreateLedgerModal}>
          New Ledger
        </Button>
      </div>

      {(ledgersError || ledgerAccountsError || ledgerEntriesError) && (
        <Alert
          message="Error loading data"
          description={
            (ledgersError as Error)?.message ||
            (ledgerAccountsError as Error)?.message ||
            (ledgerEntriesError as Error)?.message
          }
          type="error"
          showIcon
          className="mb-6"
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-1 md:col-span-1 border rounded-lg p-4 shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Ledgers</h2>
            <Search
              placeholder="Search ledgers"
              allowClear
              onSearch={(value) => console.log('Search ledger:', value)}
              style={{ width: 200 }}
              size="small"
            />
          </div>
          {isLoadingLedgers ? (
            <p>Loading ledgers...</p>
          ) : (
            <Table
              columns={columns}
              dataSource={ledgers}
              rowKey="id"
              pagination={false}
              size="small"
              onRow={(record) => ({
                onClick: () => handleLedgerSelect(record.id),
              })}
              rowClassName={(record) =>
                record.id === selectedLedger ? 'bg-blue-100' : ''
              }
            />
          )}
        </div>

        <div className="col-span-1 md:col-span-1 border rounded-lg p-4 shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">
              Accounts ({selectedLedger ? '' : 'Select a ledger'})
            </h2>
            {selectedLedger && (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={openCreateLedgerAccountModal}
                size="small"
              >
                New Account
              </Button>
            )}
          </div>
          {isLoadingLedgerAccounts ? (
            <p>Loading accounts...</p>
          ) : (
            <Table
              columns={ledgerAccountColumns}
              dataSource={ledgerAccounts}
              rowKey="id"
              pagination={false}
              size="small"
              onRow={(record) => ({
                onClick: () => handleAccountSelect(record.id),
              })}
              rowClassName={(record) =>
                record.id === selectedAccount ? 'bg-blue-100' : ''
              }
            />
          )}
        </div>

        <div className="col-span-1 md:col-span-1 border rounded-lg p-4 shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">
              Entries ({selectedAccount ? '' : 'Select an account'})
            </h2>
            {selectedAccount && (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={openCreateLedgerEntryModal}
                size="small"
              >
                New Entry
              </Button>
            )}
          </div>
          {isLoadingLedgerEntries ? (
            <p>Loading entries...</p>
          ) : (
            <Table
              columns={ledgerEntryColumns}
              dataSource={ledgerEntries}
              rowKey="id"
              pagination={false}
              size="small"
            />
          )}
        </div>
      </div>

      {/* Ledger Modal */}
      <Modal
        title={currentLedger ? 'Edit Ledger' : 'Create Ledger'}
        visible={isLedgerModalVisible}
        onCancel={closeLedgerModal}
        footer={[
          <Button key="cancel" onClick={closeLedgerModal}>
            Cancel
          </Button>,
          <Button key="submit" type="primary" onClick={handleLedgerFormSubmit} loading={createLedgerMutation.isLoading || updateLedgerMutation.isLoading}>
            {currentLedger ? 'Update Ledger' : 'Create Ledger'}
          </Button>,
        ]}
      >
        <Form form={ledgerForm} layout="vertical" name="ledgerForm">
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: 'Please input ledger name!' }]}
          >
            <Input placeholder="Ledger Name" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input placeholder="Ledger Description" />
          </Form.Item>
          {/* Add metadata input here if needed */}
        </Form>
      </Modal>

      {/* Ledger Account Modal */}
      <Modal
        title={currentLedgerAccount ? 'Edit Ledger Account' : 'Create Ledger Account'}
        visible={isLedgerAccountModalVisible}
        onCancel={closeLedgerAccountModal}
        footer={[
          <Button key="cancel" onClick={closeLedgerAccountModal}>
            Cancel
          </Button>,
          <Button key="submit" type="primary" onClick={handleLedgerAccountFormSubmit} loading={createLedgerAccountMutation.isLoading || updateLedgerAccountMutation.isLoading}>
            {currentLedgerAccount ? 'Update Account' : 'Create Account'}
          </Button>,
        ]}
      >
        <Form form={ledgerAccountForm} layout="vertical" name="ledgerAccountForm">
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: 'Please input account name!' }]}
          >
            <Input placeholder="Account Name" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input placeholder="Account Description" />
          </Form.Item>
          <Form.Item
            label="Normal Balance"
            name="normal_balance"
            rules={[{ required: true, message: 'Please select normal balance!' }]}
          >
            <Select placeholder="Select Normal Balance">
              <Option value="credit">Credit</Option>
              <Option value="debit">Debit</Option>
            </Select>
          </Form.Item>
          <Form.Item
            label="Currency"
            name="currency"
            rules={[{ required: true, message: 'Please select currency!' }]}
          >
            <Select placeholder="Select Currency">
              <Option value="USD">USD</Option>
              <Option value="EUR">EUR</Option>
              <Option value="GBP">GBP</Option>
            </Select>
          </Form.Item>
          <Form.Item name="ledger_id" style={{ display: 'none' }}>
            <Input type="hidden" />
          </Form.Item>
          {/* Add metadata input here if needed */}
        </Form>
      </Modal>

      {/* Ledger Entry Modal */}
      <Modal
        title={currentLedgerEntry ? 'Edit Ledger Entry' : 'Create Ledger Entry'}
        visible={isLedgerEntryModalVisible}
        onCancel={closeLedgerEntryModal}
        footer={[
          <Button key="cancel" onClick={closeLedgerEntryModal}>
            Cancel
          </Button>,
          <Button key="submit" type="primary" onClick={handleLedgerEntryFormSubmit} loading={createLedgerEntryMutation.isLoading || updateLedgerEntryMutation.isLoading}>
            {currentLedgerEntry ? 'Update Entry' : 'Create Entry'}
          </Button>,
        ]}
      >
        <Form form={ledgerEntryForm} layout="vertical" name="ledgerEntryForm">
          <Form.Item
            label="Amount"
            name="amount"
            rules={[{ required: true, message: 'Please input amount!' }]}
          >
            <Input type="number" placeholder="Amount (in cents)" />
          </Form.Item>
          <Form.Item
            label="Direction"
            name="direction"
            rules={[{ required: true, message: 'Please select direction!' }]}
          >
            <Select placeholder="Select Direction">
              <Option value="credit">Credit</Option>
              <Option value="debit">Debit</Option>
            </Select>
          </Form.Item>
          <Form.Item name="ledger_account_id" style={{ display: 'none' }}>
            <Input type="hidden" />
          </Form.Item>
          <Form.Item label="Transaction ID" name="ledger_transaction_id">
            <Input placeholder="Optional Transaction ID" />
          </Form.Item>
          {/* Add metadata input here if needed */}
        </Form>
      </Modal>
    </div>
  );
};

export default LedgerExplorerView;
```