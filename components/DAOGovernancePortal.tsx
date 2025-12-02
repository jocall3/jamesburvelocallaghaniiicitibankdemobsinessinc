import React, { useState, useEffect, useCallback, useMemo, createContext, useContext } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Grid,
  Paper,
  Box,
  Button,
  Tabs,
  Tab,
  Card,
  CardContent,
  CardActions,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  LinearProgress,
  Chip,
  Tooltip,
  IconButton,
  Menu,
  MenuList,
  ListItemIcon,
  CircularProgress,
  Snackbar,
  Alert,
  Badge,
  ToggleButtonGroup,
  ToggleButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  InputAdornment,
  Link,
} from '@mui/material';
import {
  AccountBalanceWalletOutlined,
  HowToVoteOutlined,
  HistoryOutlined,
  GroupOutlined,
  SettingsOutlined,
  SearchOutlined,
  FilterListOutlined,
  SortOutlined,
  AddOutlined,
  ArrowForwardIosOutlined,
  CheckCircleOutline,
  CancelOutlined,
  HourglassEmptyOutlined,
  GavelOutlined,
  VisibilityOutlined,
  ShareOutlined,
  ForumOutlined,
  MonetizationOnOutlined,
  AccountTreeOutlined,
  PeopleAltOutlined,
  ExpandMoreOutlined,
  ExpandLessOutlined,
  InfoOutlined,
  WarningOutlined,
  ErrorOutline,
  DoneAllOutlined,
  BlockOutlined,
  VerifiedUserOutlined,
  PersonAddOutlined,
  SendOutlined,
  EditOutlined,
  DeleteOutlined,
  RefreshOutlined,
  DashboardOutlined,
  BarChartOutlined,
  PieChartOutlined,
  TimelineOutlined,
  DescriptionOutlined,
  AttachMoneyOutlined,
  CalendarTodayOutlined,
  AccessTimeOutlined,
  PublicOutlined,
  CodeOutlined,
  OpenInNewOutlined,
  AccountCircleOutlined,
  ThumbUpOutlined,
  ThumbDownOutlined,
  MoreVertOutlined,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

// --- Utility Functions ---
const shortenAddress = (address: string, chars = 4): string => {
  if (!address) return '';
  return `${address.substring(0, chars + 2)}...${address.substring(address.length - chars)}`;
};

const formatDate = (timestamp: number | Date): string => {
  const date = typeof timestamp === 'number' ? new Date(timestamp) : timestamp;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatNumber = (num: number, decimals = 2): string => {
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

const calculateTimeRemaining = (endTime: number): string => {
  const now = Date.now();
  const diff = endTime - now;

  if (diff <= 0) return 'Ended';

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ${hours % 24}h remaining`;
  if (hours > 0) return `${hours}h ${minutes % 60}m remaining`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s remaining`;
  return `${seconds}s remaining`;
};

// --- Data Interfaces ---
interface DAO {
  id: string;
  name: string;
  logoUrl: string;
  description: string;
  website: string;
  chainId: number;
  contractAddress: string;
  treasuryAddress: string;
  totalVotingPower: number;
  activeProposalsCount: number;
  membersCount: number;
  governanceTokenSymbol: string;
  governanceTokenAddress: string;
  treasuryValueUSD: number;
  lastUpdated: number;
}

type ProposalStatus = 'Active' | 'Passed' | 'Failed' | 'Executed' | 'Queued' | 'Canceled';

interface ProposalChoice {
  id: string;
  text: string;
  votes: number;
  percentage: number;
}

interface Proposal {
  id: string;
  daoId: string;
  title: string;
  description: string;
  proposer: string;
  status: ProposalStatus;
  startBlock: number;
  endBlock: number;
  snapshotBlock: number;
  choices: ProposalChoice[];
  totalVotes: number;
  quorumRequired: number; // as a percentage, e.g., 0.2 for 20%
  minVotingPowerToPropose: number;
  discussionLink: string;
  createdAt: number;
  endsAt: number;
  executionHash?: string;
  tags: string[];
  votersCount: number;
}

interface Vote {
  voterAddress: string;
  choiceId: string;
  votingPower: number;
  timestamp: number;
  transactionHash: string;
}

interface TreasuryAsset {
  id: string;
  name: string;
  symbol: string;
  amount: number;
  valueUSD: number;
  contractAddress: string;
  type: 'ERC20' | 'ERC721' | 'Native';
  logoUrl?: string;
}

interface TreasuryTransaction {
  id: string;
  hash: string;
  type: 'deposit' | 'withdrawal' | 'transfer' | 'swap';
  from: string;
  to: string;
  assetSymbol: string;
  amount: number;
  valueUSD: number;
  timestamp: number;
  description?: string;
}

interface Delegation {
  id: string;
  delegatorAddress: string;
  delegateeAddress: string;
  votingPower: number;
  timestamp: number;
  daoId: string;
  status: 'active' | 'revoked';
}

interface UserVotingPower {
  daoId: string;
  address: string;
  totalPower: number;
  delegatedPower: number;
  selfStakedPower: number;
  delegateeAddress?: string; // If user has delegated their power
}

interface GovernanceMetric {
  id: string;
  daoId: string;
  name: string;
  value: number;
  unit: string;
  description: string;
  trend?: 'up' | 'down' | 'stable';
  lastUpdated: number;
}

// --- Mock Data ---
const MOCK_USER_ADDRESS = '0xUserWalletAddress1234567890abcdef';

const mockDAOs: DAO[] = [
  {
    id: 'dao-1',
    name: 'Aave DAO',
    logoUrl: 'https://cryptologos.cc/logos/aave-aave-logo.png?v=023',
    description: 'A decentralized non-custodial liquidity protocol where users can participate as depositors or borrowers.',
    website: 'https://aave.com/',
    chainId: 1,
    contractAddress: '0x7Fc66500cEaB39895ceC49FfE87Eda4A9C0f6f02',
    treasuryAddress: '0x464C71f6c2F760DdA60d88dEaD97952BfC4d6540',
    totalVotingPower: 16000000,
    activeProposalsCount: 3,
    membersCount: 15000,
    governanceTokenSymbol: 'AAVE',
    governanceTokenAddress: '0x7Fc66500cEaB39895ceC49FfE87Eda4A9C0f6f02',
    treasuryValueUSD: 500000000,
    lastUpdated: Date.now() - 3600000,
  },
  {
    id: 'dao-2',
    name: 'Uniswap DAO',
    logoUrl: 'https://cryptologos.cc/logos/uniswap-uni-logo.png?v=023',
    description: 'The Uniswap Protocol is a suite of persistent, non-upgradable smart contracts that together create an automated market maker.',
    website: 'https://uniswap.org/',
    chainId: 1,
    contractAddress: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
    treasuryAddress: '0x1a9C8182C09F5078319d76Fa90Fc23F1bA5f4A89',
    totalVotingPower: 1000000000,
    activeProposalsCount: 1,
    membersCount: 25000,
    governanceTokenSymbol: 'UNI',
    governanceTokenAddress: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
    treasuryValueUSD: 1200000000,
    lastUpdated: Date.now() - 7200000,
  },
  {
    id: 'dao-3',
    name: 'Compound DAO',
    logoUrl: 'https://cryptologos.cc/logos/compound-comp-logo.png?v=023',
    description: 'Compound is an algorithmic, autonomous interest rate protocol built for developers, to unlock a universe of open financial applications.',
    website: 'https://compound.finance/',
    chainId: 1,
    contractAddress: '0xc00e94Cb662C3520282E6f5717214004A7f2f6Dc',
    treasuryAddress: '0x6d903f600bd247ddf17277e89b4e1b2e5e2b8e8e',
    totalVotingPower: 10000000,
    activeProposalsCount: 0,
    membersCount: 8000,
    governanceTokenSymbol: 'COMP',
    governanceTokenAddress: '0xc00e94Cb662C3520282E6f5717214004A7f2f6Dc',
    treasuryValueUSD: 300000000,
    lastUpdated: Date.now() - 1800000,
  },
  {
    id: 'dao-4',
    name: 'MakerDAO',
    logoUrl: 'https://cryptologos.cc/logos/maker-mkr-logo.png?v=023',
    description: 'MakerDAO is a decentralized autonomous organization that allows users to borrow, lend, and save using cryptocurrencies.',
    website: 'https://makerdao.com/',
    chainId: 1,
    contractAddress: '0x9f8F72aa9304c8B593d555F12eF6589cC3A579A2',
    treasuryAddress: '0x831D992212920820083226222222222222222222',
    totalVotingPower: 1000000,
    activeProposalsCount: 2,
    membersCount: 10000,
    governanceTokenSymbol: 'MKR',
    governanceTokenAddress: '0x9f8F72aa9304c8B593d555F12eF6589cC3A579A2',
    treasuryValueUSD: 2000000000,
    lastUpdated: Date.now() - 5400000,
  },
  {
    id: 'dao-5',
    name: 'Arbitrum DAO',
    logoUrl: 'https://cryptologos.cc/logos/arbitrum-arb-logo.png?v=023',
    description: 'The Arbitrum DAO governs the Arbitrum One and Arbitrum Nova networks, focusing on scaling Ethereum.',
    website: 'https://arbitrum.io/',
    chainId: 42161,
    contractAddress: '0x912CE59144191C1f099fFCDa6C78679efDc5bAe3',
    treasuryAddress: '0x7777777777777777777777777777777777777777',
    totalVotingPower: 10000000000,
    activeProposalsCount: 5,
    membersCount: 50000,
    governanceTokenSymbol: 'ARB',
    governanceTokenAddress: '0x912CE59144191C1f099fFCDa6C78679efDc5bAe3',
    treasuryValueUSD: 3000000000,
    lastUpdated: Date.now() - 900000,
  },
];

const mockProposals: Proposal[] = [
  {
    id: 'prop-aave-1',
    daoId: 'dao-1',
    title: 'AIP-100: Introduce sDAI as collateral on Aave V3 Ethereum',
    description: 'This proposal seeks to list sDAI as a collateral asset on Aave V3 Ethereum, enabling users to deposit sDAI and borrow other assets.',
    proposer: '0xProposerAave1',
    status: 'Active',
    startBlock: 18000000,
    endBlock: 18005000,
    snapshotBlock: 17999999,
    choices: [
      { id: 'yes', text: 'Yes', votes: 1200000, percentage: 0 },
      { id: 'no', text: 'No', votes: 300000, percentage: 0 },
      { id: 'abstain', text: 'Abstain', votes: 50000, percentage: 0 },
    ],
    totalVotes: 1550000,
    quorumRequired: 0.2,
    minVotingPowerToPropose: 80000,
    discussionLink: 'https://governance.aave.com/t/aip-100-introduce-sdai-as-collateral/1234',
    createdAt: Date.now() - 86400000 * 3,
    endsAt: Date.now() + 86400000 * 2,
    tags: ['collateral', 'Aave V3', 'sDAI'],
    votersCount: 1200,
  },
  {
    id: 'prop-aave-2',
    daoId: 'dao-1',
    title: 'AIP-99: Adjust interest rate parameters for USDC on Polygon',
    description: 'This proposal aims to adjust the interest rate model for USDC on Aave V3 Polygon to reflect current market conditions and optimize capital efficiency.',
    proposer: '0xProposerAave2',
    status: 'Passed',
    startBlock: 17900000,
    endBlock: 17905000,
    snapshotBlock: 17899999,
    choices: [
      { id: 'for', text: 'For', votes: 2500000, percentage: 0 },
      { id: 'against', text: 'Against', votes: 100000, percentage: 0 },
    ],
    totalVotes: 2600000,
    quorumRequired: 0.2,
    minVotingPowerToPropose: 80000,
    discussionLink: 'https://governance.aave.com/t/aip-99-adjust-usdc-polygon-rates/1233',
    createdAt: Date.now() - 86400000 * 10,
    endsAt: Date.now() - 86400000 * 5,
    executionHash: '0xexecAave99',
    tags: ['interest rates', 'USDC', 'Polygon'],
    votersCount: 2000,
  },
  {
    id: 'prop-uni-1',
    daoId: 'dao-2',
    title: 'UIP-007: Deploy Uniswap V3 on Scroll',
    description: 'This proposal seeks community approval to deploy Uniswap V3 smart contracts on the Scroll zkEVM network, expanding Uniswap\'s reach.',
    proposer: '0xProposerUni1',
    status: 'Active',
    startBlock: 18000000,
    endBlock: 18010000,
    snapshotBlock: 17999999,
    choices: [
      { id: 'yes', text: 'Yes', votes: 50000000, percentage: 0 },
      { id: 'no', text: 'No', votes: 10000000, percentage: 0 },
    ],
    totalVotes: 60000000,
    quorumRequired: 0.04,
    minVotingPowerToPropose: 2500000,
    discussionLink: 'https://gov.uniswap.org/t/uip-007-deploy-v3-on-scroll/5678',
    createdAt: Date.now() - 86400000 * 2,
    endsAt: Date.now() + 86400000 * 3,
    tags: ['deployment', 'Scroll', 'V3'],
    votersCount: 5000,
  },
  {
    id: 'prop-maker-1',
    daoId: 'dao-4',
    title: 'MIP-10: Increase Stability Fee for ETH-A Vaults',
    description: 'This proposal suggests increasing the stability fee for ETH-A vaults to manage risk and maintain DAI peg stability.',
    proposer: '0xProposerMaker1',
    status: 'Active',
    startBlock: 18000000,
    endBlock: 18007000,
    snapshotBlock: 17999999,
    choices: [
      { id: 'approve', text: 'Approve', votes: 50000, percentage: 0 },
      { id: 'reject', text: 'Reject', votes: 10000, percentage: 0 },
    ],
    totalVotes: 60000,
    quorumRequired: 0.05,
    minVotingPowerToPropose: 10000,
    discussionLink: 'https://forum.makerdao.com/t/mip-10-increase-stability-fee-eth-a/9876',
    createdAt: Date.now() - 86400000 * 4,
    endsAt: Date.now() + 86400000 * 1,
    tags: ['stability fee', 'risk management', 'ETH-A'],
    votersCount: 500,
  },
  {
    id: 'prop-arb-1',
    daoId: 'dao-5',
    title: 'AIP-1: Establish Arbitrum Foundation Budget for Q4 2023',
    description: 'This proposal outlines the budget allocation for the Arbitrum Foundation for the fourth quarter of 2023, covering operational costs, grants, and ecosystem development.',
    proposer: '0xProposerArb1',
    status: 'Active',
    startBlock: 12345678,
    endBlock: 12350000,
    snapshotBlock: 12345677,
    choices: [
      { id: 'approve', text: 'Approve Budget', votes: 100000000, percentage: 0 },
      { id: 'reject', text: 'Reject Budget', votes: 10000000, percentage: 0 },
      { id: 'amend', text: 'Request Amendments', votes: 5000000, percentage: 0 },
    ],
    totalVotes: 115000000,
    quorumRequired: 0.02,
    minVotingPowerToPropose: 5000000,
    discussionLink: 'https://forum.arbitrum.foundation/t/aip-1-q4-2023-budget/1',
    createdAt: Date.now() - 86400000 * 1,
    endsAt: Date.now() + 86400000 * 4,
    tags: ['budget', 'foundation', 'grants'],
    votersCount: 10000,
  },
  {
    id: 'prop-arb-2',
    daoId: 'dao-5',
    title: 'AIP-2: Community Grant Program for dApp Development',
    description: 'A proposal to launch a new grant program specifically for dApp developers building on Arbitrum, with a total allocation of 10M ARB tokens.',
    proposer: '0xProposerArb2',
    status: 'Queued',
    startBlock: 12350001,
    endBlock: 12355000,
    snapshotBlock: 12350000,
    choices: [
      { id: 'yes', text: 'Yes, launch program', votes: 0, percentage: 0 },
      { id: 'no', text: 'No, do not launch', votes: 0, percentage: 0 },
    ],
    totalVotes: 0,
    quorumRequired: 0.02,
    minVotingPowerToPropose: 5000000,
    discussionLink: 'https://forum.arbitrum.foundation/t/aip-2-dapp-grant-program/2',
    createdAt: Date.now() - 86400000 * 0.5,
    endsAt: Date.now() + 86400000 * 7,
    tags: ['grants', 'development', 'ecosystem'],
    votersCount: 0,
  },
  {
    id: 'prop-arb-3',
    daoId: 'dao-5',
    title: 'AIP-3: Elect New Security Council Members',
    description: 'This proposal seeks to elect 5 new members to the Arbitrum Security Council to enhance the protocol\'s security posture.',
    proposer: '0xProposerArb3',
    status: 'Active',
    startBlock: 12355001,
    endBlock: 12360000,
    snapshotBlock: 12355000,
    choices: [
      { id: 'candidate-a', text: 'Candidate A', votes: 20000000, percentage: 0 },
      { id: 'candidate-b', text: 'Candidate B', votes: 15000000, percentage: 0 },
      { id: 'candidate-c', text: 'Candidate C', votes: 10000000, percentage: 0 },
      { id: 'candidate-d', text: 'Candidate D', votes: 5000000, percentage: 0 },
      { id: 'candidate-e', text: 'Candidate E', votes: 3000000, percentage: 0 },
    ],
    totalVotes: 53000000,
    quorumRequired: 0.03,
    minVotingPowerToPropose: 5000000,
    discussionLink: 'https://forum.arbitrum.foundation/t/aip-3-security-council-election/3',
    createdAt: Date.now() - 86400000 * 2,
    endsAt: Date.now() + 86400000 * 5,
    tags: ['security', 'governance', 'election'],
    votersCount: 8000,
  },
  {
    id: 'prop-arb-4',
    daoId: 'dao-5',
    title: 'AIP-4: Integrate Chainlink Automation for Protocol Upgrades',
    description: 'Proposal to integrate Chainlink Automation to streamline and secure future protocol upgrades on Arbitrum.',
    proposer: '0xProposerArb4',
    status: 'Active',
    startBlock: 12360001,
    endBlock: 12365000,
    snapshotBlock: 12360000,
    choices: [
      { id: 'yes', text: 'Yes, integrate Chainlink', votes: 30000000, percentage: 0 },
      { id: 'no', text: 'No, explore alternatives', votes: 2000000, percentage: 0 },
    ],
    totalVotes: 32000000,
    quorumRequired: 0.025,
    minVotingPowerToPropose: 5000000,
    discussionLink: 'https://forum.arbitrum.foundation/t/aip-4-chainlink-automation/4',
    createdAt: Date.now() - 86400000 * 3,
    endsAt: Date.now() + 86400000 * 6,
    tags: ['infrastructure', 'upgrades', 'Chainlink'],
    votersCount: 4000,
  },
  {
    id: 'prop-arb-5',
    daoId: 'dao-5',
    title: 'AIP-5: Fund a Bug Bounty Program with Immunefi',
    description: 'Allocate 5M ARB tokens to establish a comprehensive bug bounty program in partnership with Immunefi to enhance protocol security.',
    proposer: '0xProposerArb5',
    status: 'Active',
    startBlock: 12365001,
    endBlock: 12370000,
    snapshotBlock: 12365000,
    choices: [
      { id: 'approve', text: 'Approve Bug Bounty', votes: 40000000, percentage: 0 },
      { id: 'reject', text: 'Reject Bug Bounty', votes: 1000000, percentage: 0 },
    ],
    totalVotes: 41000000,
    quorumRequired: 0.02,
    minVotingPowerToPropose: 5000000,
    discussionLink: 'https://forum.arbitrum.foundation/t/aip-5-bug-bounty-immunefi/5',
    createdAt: Date.now() - 86400000 * 4,
    endsAt: Date.now() + 86400000 * 8,
    tags: ['security', 'bug bounty', 'Immunefi'],
    votersCount: 6000,
  },
];

// Calculate percentages for mock proposals
mockProposals.forEach(proposal => {
  const totalVotes = proposal.choices.reduce((sum, choice) => sum + choice.votes, 0);
  proposal.totalVotes = totalVotes;
  proposal.choices.forEach(choice => {
    choice.percentage = totalVotes > 0 ? (choice.votes / totalVotes) * 100 : 0;
  });
});

const mockTreasuryAssets: { [daoId: string]: TreasuryAsset[] } = {
  'dao-1': [
    { id: 'asset-aave-1', name: 'Aave', symbol: 'AAVE', amount: 100000, valueUSD: 8000000, contractAddress: '0x7Fc66500cEaB39895ceC49FfE87Eda4A9C0f6f02', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/aave-aave-logo.png?v=023' },
    { id: 'asset-aave-2', name: 'Wrapped Ether', symbol: 'WETH', amount: 2000, valueUSD: 6000000, contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/ethereum-eth-logo.png?v=023' },
    { id: 'asset-aave-3', name: 'USD Coin', symbol: 'USDC', amount: 5000000, valueUSD: 5000000, contractAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png?v=023' },
    { id: 'asset-aave-4', name: 'Dai Stablecoin', symbol: 'DAI', amount: 3000000, valueUSD: 3000000, contractAddress: '0x6B175474E89094C44Da98b954EedeAC495271d0F', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/dai-dai-logo.png?v=023' },
  ],
  'dao-2': [
    { id: 'asset-uni-1', name: 'Uniswap', symbol: 'UNI', amount: 500000, valueUSD: 3500000, contractAddress: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/uniswap-uni-logo.png?v=023' },
    { id: 'asset-uni-2', name: 'Wrapped Ether', symbol: 'WETH', amount: 5000, valueUSD: 15000000, contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/ethereum-eth-logo.png?v=023' },
    { id: 'asset-uni-3', name: 'USD Coin', symbol: 'USDC', amount: 10000000, valueUSD: 10000000, contractAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png?v=023' },
  ],
  'dao-4': [
    { id: 'asset-mkr-1', name: 'Maker', symbol: 'MKR', amount: 5000, valueUSD: 10000000, contractAddress: '0x9f8F72aa9304c8B593d555F12eF6589cC3A579A2', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/maker-mkr-logo.png?v=023' },
    { id: 'asset-mkr-2', name: 'Dai Stablecoin', symbol: 'DAI', amount: 100000000, valueUSD: 100000000, contractAddress: '0x6B175474E89094C44Da98b954EedeAC495271d0F', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/dai-dai-logo.png?v=023' },
    { id: 'asset-mkr-3', name: 'Wrapped Bitcoin', symbol: 'WBTC', amount: 500, valueUSD: 15000000, contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/wrapped-bitcoin-wbtc-logo.png?v=023' },
  ],
  'dao-5': [
    { id: 'asset-arb-1', name: 'Arbitrum', symbol: 'ARB', amount: 10000000, valueUSD: 10000000, contractAddress: '0x912CE59144191C1f099fFCDa6C78679efDc5bAe3', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/arbitrum-arb-logo.png?v=023' },
    { id: 'asset-arb-2', name: 'Ethereum', symbol: 'ETH', amount: 5000, valueUSD: 15000000, contractAddress: '0x0000000000000000000000000000000000000000', type: 'Native', logoUrl: 'https://cryptologos.cc/logos/ethereum-eth-logo.png?v=023' },
    { id: 'asset-arb-3', name: 'USDT', symbol: 'USDT', amount: 20000000, valueUSD: 20000000, contractAddress: '0xdAC17F958D2ee523a2206206994597C13D831ec7', type: 'ERC20', logoUrl: 'https://cryptologos.cc/logos/tether-usdt-logo.png?v=023' },
  ],
};

const mockTreasuryTransactions: { [daoId: string]: TreasuryTransaction[] } = {
  'dao-1': [
    { id: 'tx-aave-1', hash: '0xhashAaveTx1', type: 'deposit', from: '0xSenderAave1', to: '0x464C71f6c2F760DdA60d88dEaD97952BfC4d6540', assetSymbol: 'AAVE', amount: 1000, valueUSD: 80000, timestamp: Date.now() - 86400000 * 5, description: 'Grant from ecosystem fund' },
    { id: 'tx-aave-2', hash: '0xhashAaveTx2', type: 'withdrawal', from: '0x464C71f6c2F760DdA60d88dEaD97952BfC4d6540', to: '0xRecipientAave1', assetSymbol: 'USDC', amount: 50000, valueUSD: 50000, timestamp: Date.now() - 86400000 * 10, description: 'Operational expenses' },
  ],
  'dao-2': [
    { id: 'tx-uni-1', hash: '0xhashUniTx1', type: 'deposit', from: '0xSenderUni1', to: '0x1a9C8182C09F5078319d76Fa90Fc23F1bA5f4A89', assetSymbol: 'UNI', amount: 5000, valueUSD: 35000, timestamp: Date.now() - 86400000 * 3, description: 'Community fund top-up' },
  ],
  'dao-4': [
    { id: 'tx-mkr-1', hash: '0xhashMkrTx1', type: 'transfer', from: '0xSenderMkr1', to: '0x831D992212920820083226222222222222222222', assetSymbol: 'DAI', amount: 1000000, valueUSD: 1000000, timestamp: Date.now() - 86400000 * 7, description: 'Stability fee collection' },
  ],
  'dao-5': [
    { id: 'tx-arb-1', hash: '0xhashArbTx1', type: 'deposit', from: '0xSenderArb1', to: '0x7777777777777777777777777777777777777777', assetSymbol: 'ARB', amount: 100000, valueUSD: 100000, timestamp: Date.now() - 86400000 * 1, description: 'Initial treasury funding' },
    { id: 'tx-arb-2', hash: '0xhashArbTx2', type: 'withdrawal', from: '0x7777777777777777777777777777777777777777', to: '0xRecipientArb1', assetSymbol: 'ETH', amount: 100, valueUSD: 300000, timestamp: Date.now() - 86400000 * 2, description: 'Grant for dApp development' },
    { id: 'tx-arb-3', hash: '0xhashArbTx3', type: 'swap', from: '0x7777777777777777777777777777777777777777', to: '0x7777777777777777777777777777777777777777', assetSymbol: 'USDT', amount: 500000, valueUSD: 500000, timestamp: Date.now() - 86400000 * 3, description: 'Swap ETH for USDT for liquidity' },
  ],
};

const mockDelegations: { [daoId: string]: Delegation[] } = {
  'dao-1': [
    { id: 'del-aave-1', daoId: 'dao-1', delegatorAddress: MOCK_USER_ADDRESS, delegateeAddress: '0xDelegateeAave1', votingPower: 5000, timestamp: Date.now() - 86400000 * 3, status: 'active' },
    { id: 'del-aave-2', daoId: 'dao-1', delegatorAddress: '0xAnotherUserAave', delegateeAddress: '0xDelegateeAave2', votingPower: 10000, timestamp: Date.now() - 86400000 * 10, status: 'active' },
  ],
  'dao-2': [
    { id: 'del-uni-1', daoId: 'dao-2', delegatorAddress: '0xAnotherUserUni', delegateeAddress: '0xDelegateeUni1', votingPower: 100000, timestamp: Date.now() - 86400000 * 5, status: 'active' },
  ],
  'dao-5': [
    { id: 'del-arb-1', daoId: 'dao-5', delegatorAddress: MOCK_USER_ADDRESS, delegateeAddress: '0xDelegateeArb1', votingPower: 100000, timestamp: Date.now() - 86400000 * 1, status: 'active' },
    { id: 'del-arb-2', daoId: 'dao-5', delegatorAddress: '0xAnotherUserArb', delegateeAddress: '0xDelegateeArb2', votingPower: 500000, timestamp: Date.now() - 86400000 * 2, status: 'active' },
  ],
};

const mockUserVotingPower: { [daoId: string]: UserVotingPower } = {
  'dao-1': {
    daoId: 'dao-1',
    address: MOCK_USER_ADDRESS,
    totalPower: 5000,
    delegatedPower: 5000,
    selfStakedPower: 0,
    delegateeAddress: '0xDelegateeAave1',
  },
  'dao-2': {
    daoId: 'dao-2',
    address: MOCK_USER_ADDRESS,
    totalPower: 0,
    delegatedPower: 0,
    selfStakedPower: 0,
  },
  'dao-5': {
    daoId: 'dao-5',
    address: MOCK_USER_ADDRESS,
    totalPower: 100000,
    delegatedPower: 100000,
    selfStakedPower: 0,
    delegateeAddress: '0xDelegateeArb1',
  },
};

const mockGovernanceMetrics: { [daoId: string]: GovernanceMetric[] } = {
  'dao-1': [
    { id: 'gm-aave-1', daoId: 'dao-1', name: 'Total Proposals', value: 150, unit: '', description: 'Total number of proposals submitted', trend: 'up', lastUpdated: Date.now() },
    { id: 'gm-aave-2', daoId: 'dao-1', name: 'Avg. Voting Turnout', value: 0.35, unit: '%', description: 'Average percentage of total voting power participating in votes', trend: 'stable', lastUpdated: Date.now() },
    { id: 'gm-aave-3', daoId: 'dao-1', name: 'Proposals Passed', value: 120, unit: '', description: 'Number of proposals that have passed', trend: 'up', lastUpdated: Date.now() },
  ],
  'dao-5': [
    { id: 'gm-arb-1', daoId: 'dao-5', name: 'Total Proposals', value: 25, unit: '', description: 'Total number of proposals submitted', trend: 'up', lastUpdated: Date.now() },
    { id: 'gm-arb-2', daoId: 'dao-5', name: 'Avg. Voting Turnout', value: 0.15, unit: '%', description: 'Average percentage of total voting power participating in votes', trend: 'up', lastUpdated: Date.now() },
    { id: 'gm-arb-3', daoId: 'dao-5', name: 'Proposals Passed', value: 18, unit: '', description: 'Number of proposals that have passed', trend: 'up', lastUpdated: Date.now() },
  ],
};

// --- Context for DAO Data ---
interface DAOContextType {
  selectedDAO: DAO | null;
  proposals: Proposal[];
  treasuryAssets: TreasuryAsset[];
  treasuryTransactions: TreasuryTransaction[];
  delegations: Delegation[];
  userVotingPower: UserVotingPower | null;
  governanceMetrics: GovernanceMetric[];
  loading: boolean;
  error: string | null;
  refetchDAOData: () => void;
}

const DAOContext = createContext<DAOContextType | undefined>(undefined);

const useDAOData = (daoId: string | null) => {
  const [selectedDAO, setSelectedDAO] = useState<DAO | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [treasuryAssets, setTreasuryAssets] = useState<TreasuryAsset[]>([]);
  const [treasuryTransactions, setTreasuryTransactions] = useState<TreasuryTransaction[]>([]);
  const [delegations, setDelegations] = useState<Delegation[]>([]);
  const [userVotingPower, setUserVotingPower] = useState<UserVotingPower | null>(null);
  const [governanceMetrics, setGovernanceMetrics] = useState<GovernanceMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!daoId) {
      setSelectedDAO(null);
      setProposals([]);
      setTreasuryAssets([]);
      setTreasuryTransactions([]);
      setDelegations([]);
      setUserVotingPower(null);
      setGovernanceMetrics([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));

      const dao = mockDAOs.find(d => d.id === daoId) || null;
      if (!dao) {
        throw new Error('DAO not found');
      }
      setSelectedDAO(dao);
      setProposals(mockProposals.filter(p => p.daoId === daoId));
      setTreasuryAssets(mockTreasuryAssets[daoId] || []);
      setTreasuryTransactions(mockTreasuryTransactions[daoId] || []);
      setDelegations(mockDelegations[daoId] || []);
      setUserVotingPower(mockUserVotingPower[daoId] || null);
      setGovernanceMetrics(mockGovernanceMetrics[daoId] || []);

    } catch (err: any) {
      setError(err.message || 'Failed to fetch DAO data');
      console.error('Error fetching DAO data:', err);
    } finally {
      setLoading(false);
    }
  }, [daoId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetchDAOData = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return {
    selectedDAO,
    proposals,
    treasuryAssets,
    treasuryTransactions,
    delegations,
    userVotingPower,
    governanceMetrics,
    loading,
    error,
    refetchDAOData,
  };
};

const DAODataProvider: React.FC<{ daoId: string | null; children: React.ReactNode }> = ({ daoId, children }) => {
  const data = useDAOData(daoId);
  return <DAOContext.Provider value={data}>{children}</DAOContext.Provider>;
};

const useDAO = () => {
  const context = useContext(DAOContext);
  if (context === undefined) {
    throw new Error('useDAO must be used within a DAODataProvider');
  }
  return context;
};

// --- Sub-Components ---

interface DAOHeaderProps {
  dao: DAO;
  userVotingPower: UserVotingPower | null;
}

const DAOHeader: React.FC<DAOHeaderProps> = ({ dao, userVotingPower }) => (
  <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
    <Grid container spacing={3} alignItems="center">
      <Grid item>
        <Avatar src={dao.logoUrl} alt={dao.name} sx={{ width: 80, height: 80, border: '2px solid', borderColor: 'primary.main' }} />
      </Grid>
      <Grid item xs>
        <Typography variant="h4" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          {dao.name} DAO
          <Chip
            label={`Chain ID: ${dao.chainId}`}
            size="small"
            sx={{ ml: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}
            icon={<PublicOutlined fontSize="small" />}
          />
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          {dao.description}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 1 }}>
          <Chip
            icon={<GroupOutlined />}
            label={`${formatNumber(dao.membersCount, 0)} Members`}
            variant="outlined"
            color="info"
          />
          <Chip
            icon={<HowToVoteOutlined />}
            label={`${formatNumber(dao.totalVotingPower, 0)} ${dao.governanceTokenSymbol} Total Voting Power`}
            variant="outlined"
            color="primary"
          />
          <Chip
            icon={<MonetizationOnOutlined />}
            label={`Treasury: $${formatNumber(dao.treasuryValueUSD / 1000000, 2)}M`}
            variant="outlined"
            color="success"
          />
          <Link href={dao.website} target="_blank" rel="noopener" sx={{ textDecoration: 'none' }}>
            <Chip
              icon={<OpenInNewOutlined />}
              label="Website"
              clickable
              color="default"
              variant="outlined"
            />
          </Link>
        </Box>
      </Grid>
      <Grid item>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
          <Typography variant="subtitle1" color="text.secondary" gutterBottom>
            Your Voting Power
          </Typography>
          <Typography variant="h5" color="primary.main">
            {userVotingPower ? formatNumber(userVotingPower.totalPower, 0) : '0'} {dao.governanceTokenSymbol}
          </Typography>
          {userVotingPower?.delegateeAddress && (
            <Tooltip title={`Delegated to ${userVotingPower.delegateeAddress}`}>
              <Chip
                label={`Delegated to ${shortenAddress(userVotingPower.delegateeAddress)}`}
                size="small"
                icon={<VerifiedUserOutlined />}
                sx={{ mt: 1 }}
              />
            </Tooltip>
          )}
          {!userVotingPower?.totalPower && (
            <Tooltip title="You currently have no voting power in this DAO. Acquire governance tokens or delegate power to participate.">
              <Chip
                label="No Voting Power"
                size="small"
                icon={<WarningOutlined />}
                color="warning"
                sx={{ mt: 1 }}
              />
            </Tooltip>
          )}
        </Paper>
      </Grid>
    </Grid>
  </Paper>
);

interface ProposalCardProps {
  proposal: Proposal;
  onViewDetails: (proposal: Proposal) => void;
  onVote: (proposal: Proposal) => void;
  userVotingPower: UserVotingPower | null;
}

const ProposalCard: React.FC<ProposalCardProps> = ({ proposal, onViewDetails, onVote, userVotingPower }) => {
  const totalVotes = proposal.choices.reduce((sum, choice) => sum + choice.votes, 0);
  const quorumReached = totalVotes >= (proposal.quorumRequired * (mockDAOs.find(d => d.id === proposal.daoId)?.totalVotingPower || 0));
  const timeRemaining = calculateTimeRemaining(proposal.endsAt);

  const getStatusChip = (status: ProposalStatus) => {
    switch (status) {
      case 'Active': return <Chip label="Active" color="primary" size="small" icon={<HourglassEmptyOutlined />} />;
      case 'Passed': return <Chip label="Passed" color="success" size="small" icon={<CheckCircleOutline />} />;
      case 'Failed': return <Chip label="Failed" color="error" size="small" icon={<CancelOutlined />} />;
      case 'Executed': return <Chip label="Executed" color="success" size="small" icon={<DoneAllOutlined />} />;
      case 'Queued': return <Chip label="Queued" color="info" size="small" icon={<TimelineOutlined />} />;
      case 'Canceled': return <Chip label="Canceled" color="warning" size="small" icon={<BlockOutlined />} />;
      default: return <Chip label={status} size="small" />;
    }
  };

  const canVote = proposal.status === 'Active' && (userVotingPower?.totalPower || 0) > 0;

  return (
    <Card elevation={1} sx={{ mb: 2, borderRadius: 2, transition: '0.3s', '&:hover': { boxShadow: 6 } }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="overline" color="text.secondary">
            Proposal #{proposal.id.split('-').pop()}
          </Typography>
          {getStatusChip(proposal.status)}
        </Box>
        <Typography variant="h6" component="div" gutterBottom>
          {proposal.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {proposal.description}
        </Typography>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          {proposal.tags.map((tag, index) => (
            <Chip key={index} label={tag} size="small" variant="outlined" />
          ))}
        </Box>

        <Grid container spacing={1} alignItems="center" sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
              <AccessTimeOutlined fontSize="small" color="action" sx={{ mr: 1 }} />
              <Typography variant="body2">
                {proposal.status === 'Active' ? `Ends: ${timeRemaining}` : `Ended: ${formatDate(proposal.endsAt)}`}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <AccountCircleOutlined fontSize="small" color="action" sx={{ mr: 1 }} />
              <Typography variant="body2">
                Proposer: {shortenAddress(proposal.proposer)}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
              <GavelOutlined fontSize="small" color="action" sx={{ mr: 1 }} />
              <Typography variant="body2">
                Quorum: {formatNumber(proposal.quorumRequired * 100, 0)}% ({quorumReached ? 'Reached' : 'Not Reached'})
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <HowToVoteOutlined fontSize="small" color="action" sx={{ mr: 1 }} />
              <Typography variant="body2">
                Total Votes: {formatNumber(proposal.totalVotes, 0)}
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {proposal.status === 'Active' && (
          <Box sx={{ mt: 2 }}>
            {proposal.choices.map((choice) => (
              <Box key={choice.id} sx={{ mb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">{choice.text}</Typography>
                  <Typography variant="body2" fontWeight="medium">{formatNumber(choice.percentage, 1)}%</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={choice.percentage}
                  sx={{ height: 8, borderRadius: 4, bgcolor: 'grey.300' }}
                  color={choice.percentage > 50 ? 'success' : 'primary'}
                />
              </Box>
            ))}
          </Box>
        )}
      </CardContent>
      <CardActions sx={{ justifyContent: 'flex-end', p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Button size="small" onClick={() => onViewDetails(proposal)} startIcon={<VisibilityOutlined />}>
          View Details
        </Button>
        <Button
          size="small"
          variant="contained"
          color="primary"
          onClick={() => onVote(proposal)}
          disabled={!canVote}
          startIcon={<HowToVoteOutlined />}
        >
          {canVote ? 'Vote' : 'Cannot Vote'}
        </Button>
      </CardActions>
    </Card>
  );
};

interface ProposalDetailsModalProps {
  open: boolean;
  onClose: () => void;
  proposal: Proposal | null;
  onVote: (proposal: Proposal) => void;
  userVotingPower: UserVotingPower | null;
}

const ProposalDetailsModal: React.FC<ProposalDetailsModalProps> = ({ open, onClose, proposal, onVote, userVotingPower }) => {
  if (!proposal) return null;

  const totalVotes = proposal.choices.reduce((sum, choice) => sum + choice.votes, 0);
  const dao = mockDAOs.find(d => d.id === proposal.daoId);
  const quorumReached = totalVotes >= (proposal.quorumRequired * (dao?.totalVotingPower || 0));
  const timeRemaining = calculateTimeRemaining(proposal.endsAt);
  const canVote = proposal.status === 'Active' && (userVotingPower?.totalPower || 0) > 0;

  const getStatusChip = (status: ProposalStatus) => {
    switch (status) {
      case 'Active': return <Chip label="Active" color="primary" size="small" icon={<HourglassEmptyOutlined />} />;
      case 'Passed': return <Chip label="Passed" color="success" size="small" icon={<CheckCircleOutline />} />;
      case 'Failed': return <Chip label="Failed" color="error" size="small" icon={<CancelOutlined />} />;
      case 'Executed': return <Chip label="Executed" color="success" size="small" icon={<DoneAllOutlined />} />;
      case 'Queued': return <Chip label="Queued" color="info" size="small" icon={<TimelineOutlined />} />;
      case 'Canceled': return <Chip label="Canceled" color="warning" size="small" icon={<BlockOutlined />} />;
      default: return <Chip label={status} size="small" />;
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF19AF'];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h5" component="span">
            {proposal.title}
          </Typography>
          <Box sx={{ mt: 1 }}>
            {getStatusChip(proposal.status)}
            <Chip
              label={`Proposer: ${shortenAddress(proposal.proposer)}`}
              size="small"
              sx={{ ml: 1 }}
              icon={<AccountCircleOutlined />}
            />
          </Box>
        </Box>
        <IconButton onClick={onClose}>
          <CancelOutlined />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>Description</Typography>
            <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-wrap' }}>
              {proposal.description}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" gutterBottom>Details</Typography>
            <List dense>
              <ListItem disableGutters>
                <ListItemIcon><CalendarTodayOutlined fontSize="small" /></ListItemIcon>
                <ListItemText primary="Created At" secondary={formatDate(proposal.createdAt)} />
              </ListItem>
              <ListItem disableGutters>
                <ListItemIcon><AccessTimeOutlined fontSize="small" /></ListItemIcon>
                <ListItemText primary="Ends At" secondary={`${formatDate(proposal.endsAt)} (${timeRemaining})`} />
              </ListItem>
              <ListItem disableGutters>
                <ListItemIcon><CodeOutlined fontSize="small" /></ListItemIcon>
                <ListItemText primary="Snapshot Block" secondary={proposal.snapshotBlock} />
              </ListItem>
              <ListItem disableGutters>
                <ListItemIcon><GavelOutlined fontSize="small" /></ListItemIcon>
                <ListItemText primary="Quorum Required" secondary={`${formatNumber(proposal.quorumRequired * 100, 0)}%`} />
              </ListItem>
              <ListItem disableGutters>
                <ListItemIcon><ForumOutlined fontSize="small" /></ListItemIcon>
                <ListItemText
                  primary="Discussion"
                  secondary={
                    <Link href={proposal.discussionLink} target="_blank" rel="noopener">
                      View Discussion <OpenInNewOutlined sx={{ fontSize: 14, verticalAlign: 'middle' }} />
                    </Link>
                  }
                />
              </ListItem>
              {proposal.executionHash && (
                <ListItem disableGutters>
                  <ListItemIcon><DoneAllOutlined fontSize="small" /></ListItemIcon>
                  <ListItemText
                    primary="Execution Transaction"
                    secondary={
                      <Link href={`https://etherscan.io/tx/${proposal.executionHash}`} target="_blank" rel="noopener">
                        {shortenAddress(proposal.executionHash)} <OpenInNewOutlined sx={{ fontSize: 14, verticalAlign: 'middle' }} />
                      </Link>
                    }
                  />
                </ListItem>
              )}
            </List>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" gutterBottom>Tags</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {proposal.tags.map((tag, index) => (
                <Chip key={index} label={tag} size="small" variant="outlined" />
              ))}
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" gutterBottom>Discussion Threads (Placeholder)</Typography>
            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'action.hover' }}>
              <Typography variant="body2" color="text.secondary">
                Integration with a decentralized forum (e.g., Snapshot, Discourse) would display real-time discussion here.
              </Typography>
              <Button size="small" variant="outlined" sx={{ mt: 1 }} startIcon={<ForumOutlined />}>
                Go to Discussion Forum
              </Button>
            </Paper>

          </Grid>
          <Grid item xs={12} md={4}>
            <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom>Voting Results</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={proposal.choices}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="votes"
                      nameKey="text"
                    >
                      {proposal.choices.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip formatter={(value: number) => `${formatNumber(value, 0)} votes (${formatNumber((value / totalVotes) * 100, 1)}%)`} />
                    <Legend layout="vertical" align="right" verticalAlign="middle" />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              <Typography variant="body1" sx={{ mb: 1 }}>
                Total Votes: <Typography component="span" fontWeight="bold">{formatNumber(totalVotes, 0)}</Typography>
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                Voters: <Typography component="span" fontWeight="bold">{formatNumber(proposal.votersCount, 0)}</Typography>
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                Quorum Status: <Chip
                  label={quorumReached ? 'Reached' : 'Not Reached'}
                  color={quorumReached ? 'success' : 'warning'}
                  size="small"
                  icon={quorumReached ? <CheckCircleOutline /> : <WarningOutlined />}
                />
              </Typography>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom>Your Voting Power</Typography>
              <Typography variant="h5" color="primary.main">
                {userVotingPower ? formatNumber(userVotingPower.totalPower, 0) : '0'} {dao?.governanceTokenSymbol || ''}
              </Typography>
              {userVotingPower?.delegateeAddress && (
                <Tooltip title={`Delegated to ${userVotingPower.delegateeAddress}`}>
                  <Chip
                    label={`Delegated to ${shortenAddress(userVotingPower.delegateeAddress)}`}
                    size="small"
                    icon={<VerifiedUserOutlined />}
                    sx={{ mt: 1 }}
                  />
                </Tooltip>
              )}
              {!userVotingPower?.totalPower && (
                <Tooltip title="You currently have no voting power in this DAO. Acquire governance tokens or delegate power to participate.">
                  <Chip
                    label="No Voting Power"
                    size="small"
                    icon={<WarningOutlined />}
                    color="warning"
                    sx={{ mt: 1 }}
                  />
                </Tooltip>
              )}
            </Paper>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} color="secondary">
          Close
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={() => { onVote(proposal); onClose(); }}
          disabled={!canVote}
          startIcon={<HowToVoteOutlined />}
        >
          {canVote ? 'Cast Your Vote' : 'Voting Not Available'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

interface VoteModalProps {
  open: boolean;
  onClose: () => void;
  proposal: Proposal | null;
  onConfirmVote: (proposalId: string, choiceId: string) => void;
  userVotingPower: UserVotingPower | null;
}

const VoteModal: React.FC<VoteModalProps> = ({ open, onClose, proposal, onConfirmVote, userVotingPower }) => {
  const [selectedChoice, setSelectedChoice] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedChoice('');
      setIsSubmitting(false);
    }
  }, [open]);

  if (!proposal) return null;

  const handleVote = async () => {
    if (!selectedChoice) return;
    setIsSubmitting(true);
    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, 1500));
    onConfirmVote(proposal.id, selectedChoice);
    setIsSubmitting(false);
    onClose();
  };

  const dao = mockDAOs.find(d => d.id === proposal.daoId);
  const canVote = proposal.status === 'Active' && (userVotingPower?.totalPower || 0) > 0;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Cast Vote for: {proposal.title}</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body1" gutterBottom>
          Your current voting power for this DAO:
          <Typography component="span" fontWeight="bold" color="primary.main" sx={{ ml: 1 }}>
            {userVotingPower ? formatNumber(userVotingPower.totalPower, 0) : '0'} {dao?.governanceTokenSymbol || ''}
          </Typography>
        </Typography>
        {userVotingPower?.delegateeAddress && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Your voting power is currently delegated to {shortenAddress(userVotingPower.delegateeAddress)}.
            Casting a vote will automatically revoke your delegation for this proposal.
          </Alert>
        )}
        {!canVote && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            You cannot vote on this proposal. It might be inactive, or you may not have voting power.
          </Alert>
        )}

        <FormControl fullWidth margin="normal" disabled={!canVote || isSubmitting}>
          <InputLabel id="vote-choice-label">Select your choice</InputLabel>
          <Select
            labelId="vote-choice-label"
            id="vote-choice"
            value={selectedChoice}
            label="Select your choice"
            onChange={(e) => setSelectedChoice(e.target.value as string)}
          >
            {proposal.choices.map((choice) => (
              <MenuItem key={choice.id} value={choice.id}>
                {choice.text}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary" disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleVote}
          disabled={!selectedChoice || !canVote || isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <HowToVoteOutlined />}
        >
          {isSubmitting ? 'Casting Vote...' : 'Confirm Vote'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

interface DelegateModalProps {
  open: boolean;
  onClose: () => void;
  dao: DAO | null;
  userVotingPower: UserVotingPower | null;
  onConfirmDelegate: (daoId: string, delegateeAddress: string) => void;
}

const DelegateModal: React.FC<DelegateModalProps> = ({ open, onClose, dao, userVotingPower, onConfirmDelegate }) => {
  const [delegateeAddress, setDelegateeAddress] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDelegateeAddress(userVotingPower?.delegateeAddress || '');
      setIsSubmitting(false);
      setError(null);
    }
  }, [open, userVotingPower]);

  if (!dao) return null;

  const handleDelegate = async () => {
    if (!delegateeAddress) {
      setError('Delegatee address cannot be empty.');
      return;
    }
    if (!delegateeAddress.startsWith('0x') || delegateeAddress.length !== 42) {
      setError('Invalid Ethereum address format.');
      return;
    }
    if (delegateeAddress.toLowerCase() === MOCK_USER_ADDRESS.toLowerCase()) {
      setError('Cannot delegate to yourself.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, 1500));
    onConfirmDelegate(dao.id, delegateeAddress);
    setIsSubmitting(false);
    onClose();
  };

  const handleRevoke = async () => {
    setIsSubmitting(true);
    setError(null);
    await new Promise(resolve => setTimeout(resolve, 1500));
    onConfirmDelegate(dao.id, '0x0000000000000000000000000000000000000000'); // Revoke by delegating to zero address
    setIsSubmitting(false);
    onClose();
  };

  const isDelegated = !!userVotingPower?.delegateeAddress && userVotingPower.delegateeAddress !== '0x0000000000000000000000000000000000000000';
  const isSameDelegatee = isDelegated && delegateeAddress.toLowerCase() === userVotingPower?.delegateeAddress?.toLowerCase();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Delegate Voting Power for {dao.name}</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body1" gutterBottom>
          Your current voting power:
          <Typography component="span" fontWeight="bold" color="primary.main" sx={{ ml: 1 }}>
            {userVotingPower ? formatNumber(userVotingPower.totalPower, 0) : '0'} {dao.governanceTokenSymbol}
          </Typography>
        </Typography>
        {isDelegated && (
          <Alert severity="info" sx={{ mb: 2 }}>
            You are currently delegating to: <Typography component="span" fontWeight="bold">{shortenAddress(userVotingPower.delegateeAddress!)}</Typography>
          </Alert>
        )}
        {!userVotingPower?.selfStakedPower && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            You currently have no self-staked voting power to delegate. Acquire {dao.governanceTokenSymbol} tokens first.
          </Alert>
        )}

        <TextField
          autoFocus
          margin="dense"
          id="delegatee-address"
          label="Delegatee Wallet Address"
          type="text"
          fullWidth
          variant="outlined"
          value={delegateeAddress}
          onChange={(e) => { setDelegateeAddress(e.target.value); setError(null); }}
          error={!!error}
          helperText={error || "Enter the address of the person or entity you wish to delegate your voting power to."}
          disabled={isSubmitting || !userVotingPower?.selfStakedPower}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <AccountCircleOutlined />
              </InputAdornment>
            ),
          }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary" disabled={isSubmitting}>
          Cancel
        </Button>
        {isDelegated && (
          <Button
            variant="outlined"
            color="error"
            onClick={handleRevoke}
            disabled={isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <BlockOutlined />}
          >
            {isSubmitting ? 'Revoking...' : 'Revoke Delegation'}
          </Button>
        )}
        <Button
          variant="contained"
          color="primary"
          onClick={handleDelegate}
          disabled={isSubmitting || !delegateeAddress || !!error || !userVotingPower?.selfStakedPower || isSameDelegatee}
          startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <SendOutlined />}
        >
          {isSubmitting ? 'Delegating...' : (isDelegated ? 'Update Delegation' : 'Delegate Power')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

interface DAOSidebarProps {
  daos: DAO[];
  selectedDAOId: string | null;
  onSelectDAO: (daoId: string) => void;
}

const DAOSidebar: React.FC<DAOSidebarProps> = ({ daos, selectedDAOId, onSelectDAO }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);

  const filteredDAOs = useMemo(() => {
    return daos.filter(dao =>
      dao.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dao.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [daos, searchTerm]);

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <Paper elevation={3} sx={{ p: 2, height: '100%', borderRadius: 2, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" component="h2">
          DAOs
        </Typography>
        <IconButton
          aria-label="add new dao"
          onClick={handleMenuClick}
          size="small"
          color="primary"
        >
          <AddOutlined />
        </IconButton>
        <Menu
          anchorEl={anchorEl}
          open={openMenu}
          onClose={handleMenuClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
        >
          <MenuItem onClick={handleMenuClose}>
            <ListItemIcon><AddOutlined fontSize="small" /></ListItemIcon>
            <ListItemText>Add Custom DAO</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleMenuClose}>
            <ListItemIcon><SearchOutlined fontSize="small" /></ListItemIcon>
            <ListItemText>Discover More DAOs</ListItemText>
          </MenuItem>
        </Menu>
      </Box>
      <TextField
        fullWidth
        variant="outlined"
        size="small"
        placeholder="Search DAOs..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchOutlined />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2 }}
      />
      <List sx={{ flexGrow: 1, overflowY: 'auto' }}>
        {filteredDAOs.length === 0 ? (
          <ListItem>
            <ListItemText primary="No DAOs found." secondary="Try a different search term or add a new DAO." />
          </ListItem>
        ) : (
          filteredDAOs.map((dao) => (
            <ListItem
              key={dao.id}
              button
              selected={dao.id === selectedDAOId}
              onClick={() => onSelectDAO(dao.id)}
              sx={{ borderRadius: 1, mb: 1, '&.Mui-selected': { bgcolor: 'primary.light', color: 'primary.contrastText' } }}
            >
              <ListItemAvatar>
                <Avatar src={dao.logoUrl} alt={dao.name} />
              </ListItemAvatar>
              <ListItemText
                primary={dao.name}
                secondary={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Badge badgeContent={dao.activeProposalsCount} color="error" sx={{ mr: 1 }}>
                      <HowToVoteOutlined fontSize="small" />
                    </Badge>
                    <Typography variant="caption" color="text.secondary">
                      {dao.activeProposalsCount} Active
                    </Typography>
                  </Box>
                }
              />
              <ArrowForwardIosOutlined fontSize="small" color="action" />
            </ListItem>
          ))
        )}
      </List>
      <Divider sx={{ my: 2 }} />
      <Box sx={{ mt: 'auto', p: 1, textAlign: 'center' }}>
        <Button fullWidth variant="outlined" startIcon={<SettingsOutlined />}>
          Manage My DAOs
        </Button>
      </Box>
    </Paper>
  );
};

interface DAOProposalsSectionProps {
  onViewDetails: (proposal: Proposal) => void;
  onVote: (proposal: Proposal) => void;
}

const DAOProposalsSection: React.FC<DAOProposalsSectionProps> = ({ onViewDetails, onVote }) => {
  const { proposals, loading, error, userVotingPower } = useDAO();
  const [filterStatus, setFilterStatus] = useState<ProposalStatus | 'All'>('Active');
  const [sortBy, setSortBy] = useState<'endsAt' | 'createdAt' | 'totalVotes'>('endsAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAndSortedProposals = useMemo(() => {
    let filtered = proposals;

    if (filterStatus !== 'All') {
      filtered = filtered.filter(p => p.status === filterStatus);
    }

    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    return filtered.sort((a, b) => {
      let valA: number | string = 0;
      let valB: number | string = 0;

      if (sortBy === 'endsAt') {
        valA = a.endsAt;
        valB = b.endsAt;
      } else if (sortBy === 'createdAt') {
        valA = a.createdAt;
        valB = b.createdAt;
      } else if (sortBy === 'totalVotes') {
        valA = a.totalVotes;
        valB = b.totalVotes;
      }

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      }
      return 0;
    });
  }, [proposals, filterStatus, sortBy, sortOrder, searchTerm]);

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!proposals.length && filterStatus === 'All') return <Alert severity="info">No proposals found for this DAO.</Alert>;
  if (!filteredAndSortedProposals.length) return <Alert severity="info">No proposals match your current filters.</Alert>;

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3, alignItems: 'center' }}>
        <TextField
          variant="outlined"
          size="small"
          placeholder="Search proposals..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined />
              </InputAdornment>
            ),
          }}
          sx={{ minWidth: 200, flexGrow: 1 }}
        />
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Status</InputLabel>
          <Select
            value={filterStatus}
            label="Status"
            onChange={(e) => setFilterStatus(e.target.value as ProposalStatus | 'All')}
          >
            <MenuItem value="All">All</MenuItem>
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Passed">Passed</MenuItem>
            <MenuItem value="Failed">Failed</MenuItem>
            <MenuItem value="Executed">Executed</MenuItem>
            <MenuItem value="Queued">Queued</MenuItem>
            <MenuItem value="Canceled">Canceled</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Sort By</InputLabel>
          <Select
            value={sortBy}
            label="Sort By"
            onChange={(e) => setSortBy(e.target.value as 'endsAt' | 'createdAt' | 'totalVotes')}
          >
            <MenuItem value="endsAt">Ends Soonest</MenuItem>
            <MenuItem value="createdAt">Newest</MenuItem>
            <MenuItem value="totalVotes">Most Votes</MenuItem>
          </Select>
        </FormControl>
        <ToggleButtonGroup
          value={sortOrder}
          exclusive
          onChange={(event, newOrder) => newOrder && setSortOrder(newOrder)}
          size="small"
        >
          <ToggleButton value="asc" aria-label="sort ascending">
            <ExpandLessOutlined />
          </ToggleButton>
          <ToggleButton value="desc" aria-label="sort descending">
            <ExpandMoreOutlined />
          </ToggleButton>
        </ToggleButtonGroup>
        <Button variant="contained" startIcon={<AddOutlined />} sx={{ ml: 'auto' }}>
          Create Proposal
        </Button>
      </Box>

      <Grid container spacing={3}>
        {filteredAndSortedProposals.map((proposal) => (
          <Grid item xs={12} sm={6} md={4} key={proposal.id}>
            <ProposalCard
              proposal={proposal}
              onViewDetails={onViewDetails}
              onVote={onVote}
              userVotingPower={userVotingPower}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

interface DAOTreasurySectionProps {
  dao: DAO;
}

const DAOTreasurySection: React.FC<DAOTreasurySectionProps> = ({ dao }) => {
  const { treasuryAssets, treasuryTransactions, loading, error } = useDAO();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const assetDistributionData = useMemo(() => {
    if (!treasuryAssets.length) return [];
    const totalValue = treasuryAssets.reduce((sum, asset) => sum + asset.valueUSD, 0);
    return treasuryAssets.map(asset => ({
      name: asset.symbol,
      value: asset.valueUSD,
      percentage: totalValue > 0 ? (asset.valueUSD / totalValue) * 100 : 0,
    }));
  }, [treasuryAssets]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF19AF', '#FF6666', '#66FF66'];

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Treasury Overview</Typography>
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AccountBalanceWalletOutlined color="primary" sx={{ fontSize: 40, mr: 2 }} />
              <Box>
                <Typography variant="h6" color="text.secondary">Total Treasury Value</Typography>
                <Typography variant="h4" color="primary.main">
                  ${formatNumber(dao.treasuryValueUSD, 2)}
                </Typography>
              </Box>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Address: <Link href={`https://etherscan.io/address/${dao.treasuryAddress}`} target="_blank" rel="noopener">
                {shortenAddress(dao.treasuryAddress)} <OpenInNewOutlined sx={{ fontSize: 14, verticalAlign: 'middle' }} />
              </Link>
            </Typography>
            <Button variant="outlined" startIcon={<RefreshOutlined />} sx={{ mt: 2 }}>
              Refresh Data
            </Button>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>Asset Distribution</Typography>
            {assetDistributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={assetDistributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                  >
                    {assetDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value: number, name: string, props: any) => [`$${formatNumber(value, 2)} (${formatNumber(props.payload.percentage, 1)}%)`, name]} />
                  <Legend layout="vertical" align="right" verticalAlign="middle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Alert severity="info">No assets found in treasury.</Alert>
            )}
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>Treasury Assets</Typography>
      <TableContainer component={Paper} elevation={1} sx={{ mb: 3, borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Asset</TableCell>
              <TableCell align="right">Amount</TableCell>
              <TableCell align="right">Value (USD)</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Contract</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {treasuryAssets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">No assets found.</TableCell>
              </TableRow>
            ) : (
              treasuryAssets.map((asset) => (
                <TableRow key={asset.id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar src={asset.logoUrl} sx={{ width: 24, height: 24, mr: 1 }} />
                      <Typography variant="body2" fontWeight="medium">{asset.name}</Typography>
                      <Chip label={asset.symbol} size="small" sx={{ ml: 1 }} />
                    </Box>
                  </TableCell>
                  <TableCell align="right">{formatNumber(asset.amount, 4)}</TableCell>
                  <TableCell align="right">${formatNumber(asset.valueUSD, 2)}</TableCell>
                  <TableCell>{asset.type}</TableCell>
                  <TableCell>
                    {asset.contractAddress === '0x0000000000000000000000000000000000000000' ? 'N/A (Native)' : (
                      <Link href={`https://etherscan.io/token/${asset.contractAddress}`} target="_blank" rel="noopener">
                        {shortenAddress(asset.contractAddress)} <OpenInNewOutlined sx={{ fontSize: 14, verticalAlign: 'middle' }} />
                      </Link>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>Treasury Transactions</Typography>
      <TableContainer component={Paper} elevation={1} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Type</TableCell>
              <TableCell>Asset</TableCell>
              <TableCell align="right">Amount</TableCell>
              <TableCell align="right">Value (USD)</TableCell>
              <TableCell>From</TableCell>
              <TableCell>To</TableCell>
              <TableCell>Timestamp</TableCell>
              <TableCell>Hash</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {treasuryTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">No transactions found.</TableCell>
              </TableRow>
            ) : (
              treasuryTransactions.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell>
                    <Chip
                      label={tx.type}
                      size="small"
                      color={tx.type === 'deposit' ? 'success' : tx.type === 'withdrawal' ? 'error' : 'info'}
                    />
                  </TableCell>
                  <TableCell>{tx.assetSymbol}</TableCell>
                  <TableCell align="right">{formatNumber(tx.amount, 4)}</TableCell>
                  <TableCell align="right">${formatNumber(tx.valueUSD, 2)}</TableCell>
                  <TableCell>
                    <Link href={`https://etherscan.io/address/${tx.from}`} target="_blank" rel="noopener">
                      {shortenAddress(tx.from)}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link href={`https://etherscan.io/address/${tx.to}`} target="_blank" rel="noopener">
                      {shortenAddress(tx.to)}
                    </Link>
                  </TableCell>
                  <TableCell>{formatDate(tx.timestamp)}</TableCell>
                  <TableCell>
                    <Link href={`https://etherscan.io/tx/${tx.hash}`} target="_blank" rel="noopener">
                      {shortenAddress(tx.hash)} <OpenInNewOutlined sx={{ fontSize: 14, verticalAlign: 'middle' }} />
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={treasuryTransactions.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </Box>
  );
};

interface DAODelegationSectionProps {
  dao: DAO;
  onDelegate: (dao: DAO) => void;
}

const DAODelegationSection: React.FC<DAODelegationSectionProps> = ({ dao, onDelegate }) => {
  const { delegations, userVotingPower, loading, error } = useDAO();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const myDelegations = useMemo(() => {
    return delegations.filter(d => d.delegatorAddress.toLowerCase() === MOCK_USER_ADDRESS.toLowerCase());
  }, [delegations]);

  const otherDelegations = useMemo(() => {
    return delegations.filter(d => d.delegatorAddress.toLowerCase() !== MOCK_USER_ADDRESS.toLowerCase());
  }, [delegations]);

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Delegation Management</Typography>
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <PeopleAltOutlined color="primary" sx={{ fontSize: 40, mr: 2 }} />
              <Box>
                <Typography variant="h6" color="text.secondary">Your Delegated Power</Typography>
                <Typography variant="h4" color="primary.main">
                  {userVotingPower ? formatNumber(userVotingPower.delegatedPower, 0) : '0'} {dao.governanceTokenSymbol}
                </Typography>
              </Box>
            </Box>
            {userVotingPower?.delegateeAddress && userVotingPower.delegateeAddress !== '0x0000000000000000000000000000000000000000' ? (
              <Alert severity="info" icon={<VerifiedUserOutlined />} sx={{ mb: 2 }}>
                You are currently delegating to: <Typography component="span" fontWeight="bold">{shortenAddress(userVotingPower.delegateeAddress)}</Typography>
              </Alert>
            ) : (
              <Alert severity="warning" icon={<WarningOutlined />} sx={{ mb: 2 }}>
                You are not currently delegating your voting power.
              </Alert>
            )}
            <Button variant="contained" startIcon={<PersonAddOutlined />} onClick={() => onDelegate(dao)}>
              {userVotingPower?.delegateeAddress && userVotingPower.delegateeAddress !== '0x0000000000000000000000000000000000000000' ? 'Update Delegation' : 'Delegate Your Power'}
            </Button>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>Delegation Metrics (Placeholder)</Typography>
            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'action.hover' }}>
              <Typography variant="body2" color="text.secondary">
                This section could feature charts showing top delegates, delegation trends, and distribution of delegated power.
              </Typography>
              <Button size="small" variant="outlined" sx={{ mt: 1 }} startIcon={<BarChartOutlined />}>
                View Delegation Analytics
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>Recent Delegations</Typography>
      <TableContainer component={Paper} elevation={1} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Delegator</TableCell>
              <TableCell>Delegatee</TableCell>
              <TableCell align="right">Voting Power</TableCell>
              <TableCell>Timestamp</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {delegations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">No delegations found for this DAO.</TableCell>
              </TableRow>
            ) : (
              delegations.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((del) => (
                <TableRow key={del.id}>
                  <TableCell>
                    <Link href={`https://etherscan.io/address/${del.delegatorAddress}`} target="_blank" rel="noopener">
                      {shortenAddress(del.delegatorAddress)}
                    </Link>
                    {del.delegatorAddress.toLowerCase() === MOCK_USER_ADDRESS.toLowerCase() && (
                      <Chip label="You" size="small" color="primary" sx={{ ml: 1 }} />
                    )}
                  </TableCell>
                  <TableCell>
                    <Link href={`https://etherscan.io/address/${del.delegateeAddress}`} target="_blank" rel="noopener">
                      {shortenAddress(del.delegateeAddress)}
                    </Link>
                  </TableCell>
                  <TableCell align="right">{formatNumber(del.votingPower, 0)} {dao.governanceTokenSymbol}</TableCell>
                  <TableCell>{formatDate(del.timestamp)}</TableCell>
                  <TableCell>
                    <Chip
                      label={del.status}
                      size="small"
                      color={del.status === 'active' ? 'success' : 'error'}
                    />
                  </TableCell>
                  <TableCell>
                    {del.delegatorAddress.toLowerCase() === MOCK_USER_ADDRESS.toLowerCase() && del.status === 'active' && (
                      <Button size="small" startIcon={<EditOutlined />} onClick={() => onDelegate(dao)}>
                        Manage
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={delegations.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </Box>
  );
};

interface DAOHistorySectionProps {
  dao: DAO;
}

const DAOHistorySection: React.FC<DAOHistorySectionProps> = ({ dao }) => {
  const { proposals, delegations, treasuryTransactions, loading, error } = useDAO();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filterType, setFilterType] = useState<'All' | 'Proposal' | 'Delegation' | 'Treasury'>('All');

  const allHistoryEvents = useMemo(() => {
    const proposalEvents = proposals.map(p => ({
      id: `prop-${p.id}`,
      type: 'Proposal',
      timestamp: p.endsAt,
      description: `Proposal "${p.title}" ${p.status.toLowerCase()}.`,
      details: p,
    }));

    const delegationEvents = delegations.map(d => ({
      id: `del-${d.id}`,
      type: 'Delegation',
      timestamp: d.timestamp,
      description: `${shortenAddress(d.delegatorAddress)} ${d.status === 'active' ? 'delegated' : 'revoked delegation'} ${formatNumber(d.votingPower, 0)} ${dao.governanceTokenSymbol} to ${shortenAddress(d.delegateeAddress)}.`,
      details: d,
    }));

    const treasuryEvents = treasuryTransactions.map(tx => ({
      id: `tx-${tx.id}`,
      type: 'Treasury',
      timestamp: tx.timestamp,
      description: `${tx.type} of ${formatNumber(tx.amount, 2)} ${tx.assetSymbol} ($${formatNumber(tx.valueUSD, 2)}) ${tx.type === 'deposit' ? 'to' : 'from'} treasury.`,
      details: tx,
    }));

    let combined = [...proposalEvents, ...delegationEvents, ...treasuryEvents];

    if (filterType !== 'All') {
      combined = combined.filter(event => event.type === filterType);
    }

    return combined.sort((a, b) => b.timestamp - a.timestamp);
  }, [proposals, delegations, treasuryTransactions, filterType, dao.governanceTokenSymbol]);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>DAO Activity History</Typography>
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>Governance Metrics</Typography>
            <List dense>
              {mockGovernanceMetrics[dao.id]?.map(metric => (
                <ListItem key={metric.id} disableGutters>
                  <ListItemIcon>
                    {metric.trend === 'up' ? <ExpandLessOutlined color="success" /> :
                     metric.trend === 'down' ? <ExpandMoreOutlined color="error" /> : <TimelineOutlined color="info" />}
                  </ListItemIcon>
                  <ListItemText
                    primary={`${metric.name}: ${formatNumber(metric.value, metric.unit === '%' ? 1 : 0)}${metric.unit}`}
                    secondary={metric.description}
                  />
                </ListItem>
              ))}
            </List>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>Activity Trends (Placeholder)</Typography>
            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'action.hover' }}>
              <Typography variant="body2" color="text.secondary">
                This area could display charts for proposal submission rates, voting participation over time, or treasury growth.
              </Typography>
              <Button size="small" variant="outlined" sx={{ mt: 1 }} startIcon={<LineChart />}>
                View Detailed Analytics
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Filter by Type</InputLabel>
          <Select
            value={filterType}
            label="Filter by Type"
            onChange={(e) => setFilterType(e.target.value as 'All' | 'Proposal' | 'Delegation' | 'Treasury')}
          >
            <MenuItem value="All">All Types</MenuItem>
            <MenuItem value="Proposal">Proposals</MenuItem>
            <MenuItem value="Delegation">Delegations</MenuItem>
            <MenuItem value="Treasury">Treasury Transactions</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <TableContainer component={Paper} elevation={1} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Type</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Timestamp</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {allHistoryEvents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">No history events found for this DAO.</TableCell>
              </TableRow>
            ) : (
              allHistoryEvents.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((event) => (
                <TableRow key={event.id}>
                  <TableCell>
                    <Chip
                      label={event.type}
                      size="small"
                      color={event.type === 'Proposal' ? 'primary' : event.type === 'Delegation' ? 'info' : 'success'}
                      icon={event.type === 'Proposal' ? <HowToVoteOutlined /> : event.type === 'Delegation' ? <PeopleAltOutlined /> : <AttachMoneyOutlined />}
                    />
                  </TableCell>
                  <TableCell>{event.description}</TableCell>
                  <TableCell>{formatDate(event.timestamp)}</TableCell>
                  <TableCell>
                    {event.type === 'Proposal' && (
                      <Button size="small" startIcon={<VisibilityOutlined />}>
                        View Proposal
                      </Button>
                    )}
                    {event.type === 'Treasury' && (
                      <Button size="small" startIcon={<OpenInNewOutlined />}>
                        View Tx
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={allHistoryEvents.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </Box>
  );
};

// --- Main Component ---
const DAOGovernancePortal: React.FC = () => {
  const [selectedDAOId, setSelectedDAOId] = useState<string | null>(mockDAOs[0]?.id || null);
  const [activeTab, setActiveTab] = useState(0); // 0: Proposals, 1: Treasury, 2: Delegation, 3: History

  const [openVoteModal, setOpenVoteModal] = useState(false);
  const [openDelegateModal, setOpenDelegateModal] = useState(false);
  const [openProposalDetailsModal, setOpenProposalDetailsModal] = useState(false);
  const [currentProposal, setCurrentProposal] = useState<Proposal | null>(null);
  const [currentDAOForDelegation, setCurrentDAOForDelegation] = useState<DAO | null>(null);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('info');

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleViewProposalDetails = useCallback((proposal: Proposal) => {
    setCurrentProposal(proposal);
    setOpenProposalDetailsModal(true);
  }, []);

  const handleVoteClick = useCallback((proposal: Proposal) => {
    setCurrentProposal(proposal);
    setOpenVoteModal(true);
  }, []);

  const handleConfirmVote = useCallback((proposalId: string, choiceId: string) => {
    // In a real app, this would interact with a blockchain wallet
    console.log(`Voting on proposal ${proposalId} with choice ${choiceId}`);
    setSnackbarMessage(`Successfully voted on proposal ${proposalId}!`);
    setSnackbarSeverity('success');
    setSnackbarOpen(true);
    // Simulate updating mock data
    const proposalIndex = mockProposals.findIndex(p => p.id === proposalId);
    if (proposalIndex !== -1) {
      const choiceIndex = mockProposals[proposalIndex].choices.findIndex(c => c.id === choiceId);
      if (choiceIndex !== -1) {
        mockProposals[proposalIndex].choices[choiceIndex].votes += (mockUserVotingPower[selectedDAOId!]?.totalPower || 0);
        mockProposals[proposalIndex].totalVotes += (mockUserVotingPower[selectedDAOId!]?.totalPower || 0);
        mockProposals[proposalIndex].votersCount += 1;
        // Recalculate percentages
        const totalVotes = mockProposals[proposalIndex].totalVotes;
        mockProposals[proposalIndex].choices.forEach(choice => {
          choice.percentage = totalVotes > 0 ? (choice.votes / totalVotes) * 100 : 0;
        });
      }
    }
    // If user had delegated, simulate revoking it for this vote
    if (selectedDAOId && mockUserVotingPower[selectedDAOId]?.delegateeAddress) {
      mockUserVotingPower[selectedDAOId].delegateeAddress = undefined;
      mockUserVotingPower[selectedDAOId].selfStakedPower = mockUserVotingPower[selectedDAOId].totalPower;
      mockUserVotingPower[selectedDAOId].delegatedPower = 0;
      // Also update mockDelegations to reflect revocation
      const delegationIndex = mockDelegations[selectedDAOId]?.findIndex(d => d.delegatorAddress.toLowerCase() === MOCK_USER_ADDRESS.toLowerCase() && d.status === 'active');
      if (delegationIndex !== -1) {
        mockDelegations[selectedDAOId][delegationIndex].status = 'revoked';
      }
    }
    // Trigger re-fetch of DAO data to update UI
    // This would be handled by the DAODataProvider's refetchDAOData
  }, [selectedDAOId]);

  const handleDelegateClick = useCallback((dao: DAO) => {
    setCurrentDAOForDelegation(dao);
    setOpenDelegateModal(true);
  }, []);

  const handleConfirmDelegate = useCallback((daoId: string, delegateeAddress: string) => {
    // In a real app, this would interact with a blockchain wallet
    console.log(`Delegating power for DAO ${daoId} to ${delegateeAddress}`);
    const isRevoke = delegateeAddress === '0x0000000000000000000000000000000000000000';
    setSnackbarMessage(isRevoke ? 'Delegation successfully revoked!' : `Successfully delegated power to ${shortenAddress(delegateeAddress)}!`);
    setSnackbarSeverity('success');
    setSnackbarOpen(true);

    // Simulate updating mock data
    if (mockUserVotingPower[daoId]) {
      mockUserVotingPower[daoId].delegateeAddress = isRevoke ? undefined : delegateeAddress;
      mockUserVotingPower[daoId].delegatedPower = isRevoke ? 0 : mockUserVotingPower[daoId].totalPower;
      mockUserVotingPower[daoId].selfStakedPower = isRevoke ? mockUserVotingPower[daoId].totalPower : 0;

      // Update mockDelegations
      const existingDelegationIndex = mockDelegations[daoId]?.findIndex(d => d.delegatorAddress.toLowerCase() === MOCK_USER_ADDRESS.toLowerCase() && d.status === 'active');
      if (existingDelegationIndex !== -1) {
        mockDelegations[daoId][existingDelegationIndex].status = 'revoked'; // Mark old as revoked
      }
      if (!isRevoke) {
        if (!mockDelegations[daoId]) mockDelegations[daoId] = [];
        mockDelegations[daoId].push({
          id: `del-${daoId}-${Date.now()}`,
          daoId: daoId,
          delegatorAddress: MOCK_USER_ADDRESS,
          delegateeAddress: delegateeAddress,
          votingPower: mockUserVotingPower[daoId].totalPower,
          timestamp: Date.now(),
          status: 'active',
        });
      }
    }
    // Trigger re-fetch of DAO data to update UI
    // This would be handled by the DAODataProvider's refetchDAOData
  }, []);

  const handleSnackbarClose = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbarOpen(false);
  };

  return (
    <DAODataProvider daoId={selectedDAOId}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={3}>
            <DAOSidebar
              daos={mockDAOs}
              selectedDAOId={selectedDAOId}
              onSelectDAO={setSelectedDAOId}
            />
          </Grid>
          <Grid item xs={12} md={9}>
            {selectedDAOId ? (
              <DAOContent
                selectedDAOId={selectedDAOId}
                activeTab={activeTab}
                handleTabChange={handleTabChange}
                handleViewProposalDetails={handleViewProposalDetails}
                handleVoteClick={handleVoteClick}
                handleDelegateClick={handleDelegateClick}
              />
            ) : (
              <Paper elevation={3} sx={{ p: 4, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', borderRadius: 2 }}>
                <DashboardOutlined sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h5" color="text.secondary" gutterBottom>
                  Welcome to the DAO Governance Portal
                </Typography>
                <Typography variant="body1" color="text.secondary" paragraph>
                  Select a DAO from the sidebar to view its proposals, treasury, and participate in governance.
                </Typography>
                <Button variant="contained" startIcon={<AddOutlined />}>
                  Discover DAOs
                </Button>
              </Paper>
            )}
          </Grid>
        </Grid>

        <ProposalDetailsModal
          open={openProposalDetailsModal}
          onClose={() => setOpenProposalDetailsModal(false)}
          proposal={currentProposal}
          onVote={handleVoteClick}
          userVotingPower={mockUserVotingPower[selectedDAOId!] || null}
        />
        <VoteModal
          open={openVoteModal}
          onClose={() => setOpenVoteModal(false)}
          proposal={currentProposal}
          onConfirmVote={handleConfirmVote}
          userVotingPower={mockUserVotingPower[selectedDAOId!] || null}
        />
        <DelegateModal
          open={openDelegateModal}
          onClose={() => setOpenDelegateModal(false)}
          dao={currentDAOForDelegation}
          userVotingPower={mockUserVotingPower[selectedDAOId!] || null}
          onConfirmDelegate={handleConfirmDelegate}
        />

        <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={handleSnackbarClose}>
          <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Container>
    </DAODataProvider>
  );
};

interface DAOContentProps {
  selectedDAOId: string;
  activeTab: number;
  handleTabChange: (event: React.SyntheticEvent, newValue: number) => void;
  handleViewProposalDetails: (proposal: Proposal) => void;
  handleVoteClick: (proposal: Proposal) => void;
  handleDelegateClick: (dao: DAO) => void;
}

const DAOContent: React.FC<DAOContentProps> = ({
  selectedDAOId,
  activeTab,
  handleTabChange,
  handleViewProposalDetails,
  handleVoteClick,
  handleDelegateClick,
}) => {
  const { selectedDAO, loading, error } = useDAO();

  if (loading) {
    return (
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', borderRadius: 2 }}>
        <CircularProgress size={60} sx={{ mb: 2 }} />
        <Typography variant="h6" color="text.secondary">Loading DAO data...</Typography>
      </Paper>
    );
  }

  if (error) {
    return (
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', borderRadius: 2 }}>
        <ErrorOutline color="error" sx={{ fontSize: 80, mb: 2 }} />
        <Typography variant="h6" color="error" gutterBottom>Error loading DAO: {error}</Typography>
        <Typography variant="body1" color="text.secondary">Please try selecting another DAO or refresh the page.</Typography>
      </Paper>
    );
  }

  if (!selectedDAO) {
    return (
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', borderRadius: 2 }}>
        <WarningOutlined color="warning" sx={{ fontSize: 80, mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>DAO Not Found</Typography>
        <Typography variant="body1" color="text.secondary">The selected DAO could not be loaded. It might not exist or there was an issue fetching its data.</Typography>
      </Paper>
    );
  }

  return (
    <Box>
      <DAOHeader dao={selectedDAO} userVotingPower={mockUserVotingPower[selectedDAOId] || null} />

      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="DAO sections" variant="fullWidth" indicatorColor="primary" textColor="primary">
          <Tab label="Proposals" icon={<HowToVoteOutlined />} iconPosition="start" />
          <Tab label="Treasury" icon={<AccountBalanceWalletOutlined />} iconPosition="start" />
          <Tab label="Delegation" icon={<GroupOutlined />} iconPosition="start" />
          <Tab label="History & Metrics" icon={<HistoryOutlined />} iconPosition="start" />
        </Tabs>
        <Box sx={{ pt: 3 }}>
          {activeTab === 0 && (
            <DAOProposalsSection
              onViewDetails={handleViewProposalDetails}
              onVote={handleVoteClick}
            />
          )}
          {activeTab === 1 && <DAOTreasurySection dao={selectedDAO} />}
          {activeTab === 2 && <DAODelegationSection dao={selectedDAO} onDelegate={handleDelegateClick} />}
          {activeTab === 3 && <DAOHistorySection dao={selectedDAO} />}
        </Box>
      </Paper>
    </Box>
  );
};

export default DAOGovernancePortal;