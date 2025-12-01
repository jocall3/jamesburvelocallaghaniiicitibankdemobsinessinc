export interface ACHDetails {
    routingNumber: string;
    realAccountNumber: string;
}
export interface AccessToken {
    token: string;
}
export interface AccountDetails {
    dateAsOf?: number;
    availableBalanceAmount?: number;
    openDate?: number;
    periodStartDate?: number;
    periodEndDate?: number;
    periodInterestRate?: number;
    periodDepositAmount?: number;
    periodInterestAmount?: number;
    interestYtdAmount?: number;
    interestPriorYtdAmount?: number;
    maturityDate?: number;
    interestRate?: string;
    creditAvailableAmount?: number;
    creditMaxAmount?: number;
    cashAdvanceAvailableAmount?: number;
    cashAdvanceMaxAmount?: number;
    cashAdvanceBalance?: number;
    cashAdvanceInterestRate?: number;
    currentBalance?: number;
    paymentMinAmount?: number;
    paymentDueDate?: number;
    previousBalance?: number;
    statementStartDate?: number;
    statementEndDate?: number;
    statementPurchaseAmount?: number;
    statementFinanceAmount?: number;
    statementCreditAmount?: number;
    rewardEarnedBalance?: number;
    pastDueAmount?: number;
    lastPaymentAmount?: number;
    lastPaymentDate?: number;
    statementCloseBalance?: number;
    termOfMl?: string;
    mlHolderName?: string;
    description?: string;
    lateFeeAmount?: number;
    payoffAmount?: number;
    payoffAmountDate?: number;
    originalMaturityDate?: number;
    principalBalance?: number;
    escrowBalance?: number;
    interestPeriod?: string;
    initialMlAmount?: number;
    initialMlDate?: number;
    nextPaymentPrincipalAmount?: number;
    nextPaymentInterestAmount?: number;
    nextPayment?: number;
    nextPaymentDate?: number;
    lastPaymentDueDate?: number;
    lastPaymentReceiveDate?: number;
    lastPaymentPrincipalAmount?: number;
    lastPaymentInterestAmount?: number;
    lastPaymentEscrowAmount?: number;
    lastPaymentLastFeeAmount?: number;
    lastPaymentLateCharge?: number;
    ytdPrincipalPaid?: number;
    ytdInterestPaid?: number;
    ytdInsurancePaid?: number;
    ytdTaxPaid?: number;
    autoPayEnrolled?: boolean;
    marginAllowed?: boolean;
    cashAccountAllowed?: boolean;
    collateral?: string;
    currentSchool?: string;
    firstPaymentDate?: number;
    firstMortgage?: boolean;
    loanPaymentFreq?: string;
    originalSchool?: string;
    recurringPaymentAmount?: number;
    lender?: string;
    endingBalanceAmount?: number;
    loanTermType?: string;
    paymentsMade?: number;
    balloonAmount?: number;
    projectedInterest?: number;
    interestPaidLtd?: number;
    interestRateType?: string;
    loanPaymentType?: string;
    repaymentPlan?: string;
    paymentsRemaining?: number;
    marginBalance?: number;
    shortBalance?: number;
    availableCashBalance?: number;
    maturityValueAmount?: number;
    vestedBalance?: number;
    empMatchAmount?: number;
    empPretaxContribAmount?: number;
    empPretaxContribAmountYtd?: number;
    contribTotalYtd?: number;
    cashBalanceAmount?: number;
    preTaxAmount?: number;
    afterTaxAmount?: number;
    matchAmount?: number;
    profitSharingAmount?: number;
    rolloverAmount?: number;
    otherVestAmount?: number;
    otherNonvestAmount?: number;
    currentLoanBalance?: number;
    loanRate?: number;
    buyPower?: number;
    rolloverLtd?: number;
    loanAwardId?: string;
    originalInterestRate?: number;
    guarantor?: string;
    owner?: string;
    interestSubsidyType?: string;
    interestBalance?: number;
    remainingTermOfMl?: number;
    initialInterestRate?: number;
    feesBalance?: number;
    loanYtdInterestPaid?: number;
    loanYtdFeesPaid?: number;
    loanYtdPrincipalPaid?: number;
    loanStatus?: string;
    loanStatusStartDate?: number;
    loanStatusEndDate?: number;
    weightedInterestRate?: number;
    repaymentPlanStartDate?: number;
    repaymentPlanEndDate?: number;
    expectedPayoffDate?: number;
    outOfSchoolDate?: number;
    convertToRepayment?: number;
    daysDelinquent?: number;
    totalPrincipalPaid?: number;
    totalInterestPaid?: number;
    totalAmountPaid?: number;
}
export interface AccountDetailsTxBased {
    interestMarginBalance?: number;
    availableCashBalance?: number;
    vestedBalance?: number;
    currentLoanBalance?: number;
    availableBalanceAmount?: number;
    marginBalance?: number;
    currentBalance?: number;
    availableBalance?: number;
}
export type AccountId = string;
export type AccountNumberDisplay = string;
export type AccountNumberLast4 = string;
export type AccountOwner = string;
export type AccountOwnerAddress = {
    ownerAddress?: Address;
    type?: AddressType;
    line1?: string;
    line2?: string;
    line3?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: Country;
};
export type AccountOwnerAddresses = AccountOwnerAddress[];
export type AccountOwnerEmail = {
    isPrimary?: boolean;
    email?: EmailAddress;
    emailType?: AccountOwnerEmailType;
};
export type AccountOwnerEmailPrimary = boolean;
export type AccountOwnerEmailType = "Personal" | "Business";
export type AccountOwnerEmails = AccountOwnerEmail[];
export type AccountOwnerHolders = {
    holders: AccountOwnerDetails[];
};
export type AccountOwnerIdentityInsights = {
    isEmailValid?: boolean;
    emailFirstSeenDays?: number;
    emailDomainCreationDate?: string;
    emailToName?: "not-found" | "match" | "no-match";
    ipRisk?: boolean;
    ipRiskScore?: number;
    ipLastSeenDays?: number;
    ipGeolocationCountryCode?: string;
    ipGeolocationSubdivision?: string;
    ipPhoneDistance?: number;
    ipAddressDistance?: number;
    isPhoneValid?: boolean;
    phoneLineType?: "landline" | "fixed-voip" | "mobile" | "voicemail" | "toll-free" | "premium" | "non-fixed-voip" | "other";
    phoneCarrier?: string;
    phoneCountryCode?: string;
    phoneLastSeenDays?: number;
    phoneEmailFirstSeenDays?: number;
    phoneToName?: "not-found" | "match" | "no-match";
    phoneToAddress?: "match" | "postal-match" | "zip4-match" | "city-state-match" | "metro-match" | "country-match" | "no-match";
    addressValidityLevel?: "missing_address" | "invalid" | "valid" | "valid_to_country" | "valid_to_city" | "valid_to_street" | "valid_to_house_number" | "valid_to_house_number_missing_apt";
    addressToName?: "not-found" | "match" | "no-match";
    identityNetworkScore?: number;
    identityRiskScore?: number;
    warnings?: string[];
};
export type AccountOwnerPhone = {
    type?: AccountOwnerPhoneType;
    country?: PhoneCountry;
    phone?: PhoneNumber;
};
export type AccountOwnerPhoneType = "HOME" | "BUSINESS" | "CELL" | "FAX";
export type AccountOwnerPhones = AccountOwnerPhone[];
export type AccountOwnerRelationshipType = "AUTHORIZED_USER" | "BUSINESS" | "FOR_BENEFIT_OF_PRIMARY" | "FOR_BENEFIT_OF_PRIMARY_JOINT_RESTRICTED" | "FOR_BENEFIT_OF_SECONDARY" | "FOR_BENEFIT_OF_SECONDARY_JOINT_RESTRICTED" | "FOR_BENEFIT_OF_SOLE_OWNER_RESTRICTED" | "POWER_OF_ATTORNEY" | "PRIMARY_JOINT_TENANTS" | "PRIMARY" | "PRIMARY_BORROWER" | "PRIMARY_JOINT" | "SECONDARY" | "SECONDARY_JOINT_TENANTS" | "SECONDARY_BORROWER" | "SECONDARY_JOINT" | "SOLE_OWNER" | "TRUSTEE" | "UNIFORM_TRANSFER_TO_MINOR";
export type AccountStatus = "pending" | "active";
export type AggregationStatusCode = number;
export type AggregationStatus = "active" | "pending";
export type AnnualIncome = {
    year: string;
    grossPayAmountYTD: number;
    netPayAmountYTD?: number;
    basePayAmountYTD?: number;
    overtimePayAmountYTD?: number;
    otherPayAmountYTD?: number;
    commissionPayAmount?: number;
};
export type AppFinancialInstitutionStatus = {
    id: number;
    decryptionKeyActivated: boolean;
    createdDate: number;
    lastModifiedDate: number;
    status: boolean;
    abbrvName?: string;
    logoUrl?: string;
};
export type AppRegistrationStatus = "P" | "A" | "R";
export type AppStatus = {
    partnerId: string;
    preAppId: string;
    note?: string;
    applicationId?: string;
    appName?: string;
    submittedDate: number;
    modifiedDate: number;
    status: AppRegistrationStatus;
    scopes?: string;
    institutionDetails?: AppFinancialInstitutionStatus[];
};
export type AppStatuses = {
    totalRecords: number;
    totalPages: number;
    pageNumber: number;
    numberOfRecordsPerPage: number;
    applications: AppStatus[];
};
export type Application = {
    appDescription: string;
    appName: string;
    appUrl: string;
    ownerAddressLine1: string;
    ownerAddressLine2?: string;
    ownerCity: string;
    ownerCountry: string;
    ownerName: string;
    ownerPostalCode: string;
    ownerState: string;
    image: string;
    applicationId?: string;
};
export type ApplicationId = string;
export type ApplicationName = string;
export type AsOfDate = number;
export type Asset = {
    assetId: string;
};
export type AssetId = string;
export type AvailableBalance = {
    id: number;
    realAccountNumberLast4: string;
    availableBalance: number;
    availableBalanceDate: number;
    clearedBalance: number;
    clearedBalanceDate: number;
    aggregationStatusCode?: AggregationStatusCode;
    currency: Currency;
};
export type BalanceAnalyticsAccountResult = {
    accountDetails: ObbAccountDetails;
    accountId: number;
    balanceAnalyticsMetrics?: BalanceAnalyticsMetrics;
    currentReportRequest: ObbCurrentReportRequestDetails;
    historicDataAvailability: ObbDataAvailability;
};
export type BalanceAnalyticsBusinessSummary = {
    balanceAnalyticsMetrics?: BalanceAnalyticsMetrics;
    currentReportRequest: ObbCurrentReportRequestDetails;
    historicDataAvailability: ObbDataAvailability;
};
export type BalanceAnalyticsMetrics = {
    availableBalance?: number;
    availableBalanceDate?: string;
    averageDailyBalanceByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    averageDailyBalanceForTheReportTimePeriod?: number;
    averageWeekdayBalanceForTheReportTimePeriod?: number;
    countDailyNegativeBalancesByMonthForTheReportTimePeriod?: ObbDateRangeAndCount[];
    currentRunningBalance?: number;
    currentRunningBalanceDate?: string;
    dailyBalancesByWeekdayForTheReportTimePeriod?: ObbDailyBalance[];
    dailyBalancesForTheReportTimePeriod?: ObbDailyBalance[];
    historicNumberOfWeeksAverageBalanceIncreasing?: ObbNumWeeksAverageBalanceIncreasing;
    maximumDailyBalanceByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    maximumRunningBalanceForTheReportTimePeriod?: number;
    minimumDailyBalanceByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    minimumRunningBalanceForTheReportTimePeriod?: number;
};
export type BalanceAnalyticsReport = {
    accountResults: BalanceAnalyticsAccountResult[];
    businessId?: number;
    businessSummary?: BalanceAnalyticsBusinessSummary;
    customerId: number;
    reportHeader: ObbReportHeader;
    requesterName?: string;
    title: string;
};
export type BalanceAndCashFlowAnalyticsReportConstraints = {
    accountIds?: number[];
    lengthOfReport?: number;
};
export type BaseReportAck = {
    id: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
};
export type BaseReportAckWithPortfolioId = BaseReportAck & {
    portfolioId: string;
};
export type Birthday = {
    year?: number;
    month?: number;
    dayOfMonth?: number;
};
export type Borrower = {
    customerId: CustomerId;
    consumerId: ConsumerId;
    type: "primary" | "jointBorrower";
    optionalConsumerInfo?: ConsumerInfo;
};
export type BorrowerType = "primary" | "jointBorrower";
export type Borrowers = Borrower[];
export type Branding = {
    logo?: string;
    alternateLogo?: string;
    icon?: string;
    primaryColor?: string;
    tile?: string;
};
export type BrandingWrapper = {
    branding: Branding;
};
export type CadenceDetails = {
    startDate?: number;
    stopDate?: number;
    days: number;
};
export type CashFlowActivityDepositsCredits = {
    date: string;
    depositsCredits: number;
    transactionDescription: string;
};
export type CashFlowActivityWithdrawalsDebits = {
    date: string;
    transactionDescription: string;
    withdrawalsDebits: number;
};
export type CashFlowAnalyticsAccountResult = {
    accountDetails: ObbAccountDetails;
    accountId: number;
    cashflowAnalyticsMetrics?: CashFlowAnalyticsMetrics;
    currentReportRequest: ObbCurrentReportRequestDetails;
    historicDataAvailability: ObbDataAvailability;
};
export type CashFlowAnalyticsBusinessSummary = {
    cashflowAnalyticsMetrics?: CashFlowAnalyticsMetrics;
    currentReportRequest: ObbCurrentReportRequestDetails;
    historicDataAvailability: ObbDataAvailability;
};
export type CashFlowAnalyticsMetrics = {
    inflow?: CashFlowInflowAttributes;
    negativeTriggers?: CashFlowNegativeTriggers;
    outflow?: CashFlowOutflowAttributes;
    revenueByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    revenueForTheReportTimePeriod?: number;
    transactionAnalytics?: CashFlowTransactionAnalyticsAttributes;
};
export type CashFlowAnalyticsReport = {
    accountResults?: CashFlowReportAccount[];
    businessId?: number;
    businessSummary?: CashFlowAnalyticsBusinessSummary;
    customerId: number;
    reportHeader: ObbReportHeader;
    requesterName?: string;
    title: string;
    totalRevenue?: number;
};
export type CashFlowCashFlowCharacteristic = {
    monthlyCashFlowCharacteristics: CashFlowMonthlyCashFlowCharacteristics[];
    averageMonthlyNet: number;
    averageMonthlyNetLessTransfers: number;
    twelveMonthTotalNet?: number;
    twelveMonthTotalNetLessTransfers?: number;
    sixMonthAverageTotalCreditsLessTotalDebits?: number;
    sixMonthAverageTotalCreditsLessTotalDebitsLessTransfers?: number;
    twoMonthAverageTotalCreditsLessTotalDebits?: number;
    twoMonthAverageTotalCreditsLessTotalDebitsLessTransfers?: number;
};
export type CashFlowCashFlowCharacteristicSummaries = {
    month: number;
    totalCreditsLessTotalDebits: number;
    totalCreditsLessTotalDebitsLessTransfers: number;
    averageTransactionAmount: number;
};
export type CashFlowCashFlowCharacteristicsSummary = {
    monthlyCashFlowCharacteristicSummaries: CashFlowMonthlyCashFlowCharacteristicsSummaries[];
    averageMonthlyNet: number;
    averageMonthlyNetLessTransfers: number;
    twelveMonthTotalNet: number;
    twelveMonthTotalNetLessTransfers: number;
    sixMonthAverageTotalCreditsLessTotalDebits: number;
    sixMonthAverageTotalCreditsLessTotalDebitsLessTransfers: number;
    twoMonthAverageTotalCreditsLessTotalDebits: number;
    twoMonthAverageTotalCreditsLessTotalDebitsLessTransfers?: number;
};
export type CashFlowCashFlowCredit = {
    monthlyCashFlowCredits: CashFlowMonthlyCashFlowCredits[];
    twelveMonthCreditTotal?: number;
    twelveMonthCreditTotalLessTransfers?: number;
    sixMonthCreditTotal?: number;
    sixMonthCreditTotalLessTransfers?: number;
    twoMonthCreditTotal?: number;
    twoMonthCreditTotalLessTransfers?: number;
};
export type CashFlowCashFlowCreditSummary = {
    monthlyCashFlowCreditSummaries: CashFlowMonthlyCashFlowCreditSummaries[];
    twelveMonthCreditTotal: number;
    twelveMonthCreditTotalLessTransfers: number;
    sixMonthCreditTotal: number;
    sixMonthCreditTotalLessTransfers: number;
    twoMonthCreditTotal: number;
    twoMonthCreditTotalLessTransfers: number;
};
export type CashFlowCashFlowDebit = {
    monthlyCashFlowDebits: CashFlowMonthlycashflowDebits[];
    twelveMonthDebitTotal?: number;
    twelveMonthDebitTotalLessTransfers?: number;
    sixMonthDebitTotal?: number;
    sixMonthDebitTotalLessTransfers?: number;
    twoMonthDebitTotal?: number;
    twoMonthDebitTotalLessTransfers?: number;
};
export type CashFlowCashFlowDebitSummary = {
    monthlyCashFlowDebitSummaries: CashFlowMonthlyCashFlowDebitSummaries[];
    twelveMonthDebitTotal: number;
    twelveMonthDebitTotalLessTransfers: number;
    sixMonthDebitTotal: number;
    sixMonthDebitTotalLessTransfers: number;
    twoMonthDebitTotal: number;
    twoMonthDebitTotalLessTransfers: number;
};
export type CashFlowMonthlyCashFlowBalanceSummaries = {
    month: number;
    minDailyBalance: number;
    maxDailyBalance: number;
    averageDailyBalance: number;
    standardDeviationOfDailyBalance: string;
    numberOfDaysNegativeBalance: string;
    numberOfDaysPositiveBalance: string;
};
export type CashFlowMonthlyCashFlowBalances = {
    month: number;
    minDailyBalance: number;
    maxDailyBalance: number;
    averageDailyBalance: number;
    standardDeviationOfDailyBalance: string;
    numberOfDaysNegativeBalance: string;
    numberOfDaysPositiveBalance: string;
};
export type CashFlowMonthlyCashFlowCharacteristics = {
    month: number;
    totalCreditsLessTotalDebits: number;
    totalCreditsLessTotalDebitsLessTransfers: number;
    averageTransactionAmount: number;
};
export type CashFlowMonthlyCashFlowCharacteristicsSummaries = {
    month: number;
    totalCreditsLessTotalDebits: number;
    totalCreditsLessTotalDebitsLessTransfers: number;
    averageTransactionAmount: number;
};
export type CashFlowMonthlyCashFlowCreditSummaries = {
    month: number;
    numberOfCredits: string;
    totalCreditsAmount: number;
    largestCredit: number;
    numberOfCreditsLessTransfers: string;
    totalCreditsAmountLessTransfers: number;
    averageCreditAmount: number;
    estimatedNumberOfLoanDeposits: string;
    estimatedLoanDepositAmount: number;
};
export type CashFlowMonthlyCashFlowCredits = {
    month: number;
    numberOfCredits: string;
    totalCreditsAmount: number;
    largestCredit: number;
    numberOfCreditsLessTransfers: string;
    totalCreditsAmountLessTransfers: number;
    averageCreditAmount: number;
    estimatedNumberOfLoanDeposits: string;
    estimatedLoanDepositAmount: number;
};
export type CashFlowMonthlycashflowDebits = {
    month: number;
    numberOfDebits: string;
    totalDebitsAmount: number;
    largestDebit: number;
    numberOfDebitsLessTransfers: string;
    totalDebitsAmountLessTransfers: number;
    averageDebitAmount: number;
};
export type CashFlowNegativeTriggers = {
    insufficientFundFees?: CashFlowInsufficientFundsFees;
};
export type CashFlowNumWeeksZeros = {
    historicNumberOfWeeksZeroTransactions: number;
    historicNumberOfWeeksWithDataAvailable: number;
    historicWeeksWithZeroTransactions: ObbWeekOfYear[];
};
export type CashFlowOutflowAttributes = {
    averageWithdrawalByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    countWithdrawalsByMonthForTheReportTimePeriod?: ObbDateRangeAndCount[];
    historicCountOfWithdrawalTransactions?: number;
    historicSumOfWithdrawals?: number;
    maximumWithdrawalByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    minimumWithdrawalByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    sumWithdrawalsByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
};
export type CashFlowPossibleLoanDeposits = {
    institutions: CashFlowPossibleLoanDepositsInstitutions[];
};
export type CashFlowPossibleLoanDepositsAccount = {
    id: number;
    accountNumber: string;
    accountPaymentNumber: string;
    accountPaymentAddress: string;
    accountFuturePayoffAmount?: number;
    accountFuturePayoffDate?: string;
    groupDetail?: LoanPaymentDetailsGroup[];
    loanDetail?: LoanPaymentDetailsLoan[];
};
export type CashFlowPossibleLoanDepositsInstitutions = {
    id: string;
    name: string;
    urlHomeApp: string;
    accounts: CashFlowPossibleLoanDepositsAccount[];
};
export type CashFlowReport = {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
    cashFlowBalanceSummary?: CashFlowCashFlowBalanceSummary;
    cashFlowCreditSummary?: CashFlowCashFlowCreditSummary;
    cashFlowDebitSummary?: CashFlowCashFlowDebitSummary;
    cashFlowCharacteristicsSummary?: CashFlowCashFlowCharacteristicsSummary;
    possibleLoanDeposits?: CashFlowPossibleLoanDeposits[];
};
export type CashFlowReportAccount = {
    id: number;
    ownerName: string;
    ownerAddress: string;
    name: string;
    number: string;
    type: string;
    aggregationStatusCode: number;
    currentBalance: number;
    availableBalance: number;
    balanceDate: number;
    transactions: ReportTransaction[];
    cashFlowBalance?: CashFlowCashFlowBalance;
    cashFlowCredit?: CashFlowCashFlowCredit;
    cashFlowDebit?: CashFlowCashFlowDebit;
    cashFlowCharacteristic?: CashFlowCashFlowCharacteristic;
};
export type CashFlowReportAck = BaseReportAckWithPortfolioId & {
    constraints: CashFlowReportConstraintsOut;
};
export type CashFlowReportConstraints = {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type CashFlowReportConstraintsOut = {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type CashFlowTransactionAnalyticsAttributes = {
    activityDepositsCreditsForTheReportTimePeriod?: CashFlowActivityDepositsCredits[];
    activityWithdrawalsDebitsForTheReportTimePeriod?: CashFlowActivityWithdrawalsDebits[];
    averageTransactionValueByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    historicWeeksWithZeroTransactions?: CashFlowNumWeeksZeros;
    lastTransactionDate?: {
        items: {
            date: string;
            depositsCredits?: number;
            withdrawalsDebits?: number;
            zeroAmountTransaction?: number;
            transactionDescription: string;
        }[];
    };
    netCashFlowByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    netCashFlowForTheReportTimePeriod?: number;
};
export type CashFlowTransactionAnalyticsAttributesV1 = {
    activityDepositsCreditsForTheReportTimePeriod?: CashFlowActivityDepositsCredits[];
    activityWithdrawalsDebitsForTheReportTimePeriod?: CashFlowActivityWithdrawalsDebits[];
    averageTransactionValueByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    historicWeeksWithZeroTransactions?: CashFlowNumWeeksZeros;
    lastTransactionDate?: {
        items: {
            date: string;
            depositsCredits?: number;
            withdrawalsDebits?: number;
            zeroAmountTransaction?: number;
            transactionDescription: string;
        }[];
    };
    netCashFlowByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    netCashFlowForTheReportTimePeriod?: number;
};
export type CashFlowV1 = {
    cashFlowBalanceSummary?: CashFlowCashFlowBalanceSummary;
    cashFlowCreditSummary?: CashFlowCashFlowCreditSummary;
    cashFlowDebitSummary?: CashFlowCashFlowDebitSummary;
    cashFlowCharacteristicsSummary?: CashFlowCashFlowCharacteristicsSummary;
    possibleLoanDeposits?: CashFlowPossibleLoanDeposits;
};
export type Categories = "ATM Fee" | "Advertising" | "Air Travel" | "Alcohol & Bars" | "Allowance" | "Amusement" | "Arts" | "Auto & Transport" | "Auto Insurance" | "Auto Payment" | "Baby Supplies" | "Babysitter & Day Care" | "Bank Fee" | "Bills & Utilities" | "Bonus" | "Books" | "Books & Supplies" | "Business Services" | "Buy" | "Cash & ATM" | "Charity" | "Check" | "Child Support" | "Clothing" | "Coffee Shops" | "Credit Card Payment" | "Dentist" | "Deposit" | "Dividend & Cap Gains" | "Doctor" | "Education" | "Electronics & Software" | "Entertainment" | "Eye Care" | "Fast Food" | "Federal Tax" | "Fees & Charges" | "Finance Charge" | "Financial" | "Financial Advisor" | "Food & Dining" | "Furnishings" | "Gas & Fuel" | "Gift" | "Gifts & Donations" | "Groceries" | "Gym" | "Hair" | "Health & Fitness" | "Health Insurance" | "Hobbies" | "Home" | "Home Improvement" | "Home Insurance" | "Home Phone" | "Home Services" | "Home Supplies" | "Hotel" | "Income" | "Interest Income" | "Internet" | "Investments" | "Kids" | "Kids Activities" | "Late Fee" | "Laundry" | "Lawn & Garden" | "Legal" | "Life Insurance" | "Loan Fees and Charges" | "Loan Insurance" | "Loan Interest" | "Loan Payment" | "Loan Principal" | "Loans" | "Local Tax" | "Low Balance" | "Mobile Phone" | "Mortgage & Rent" | "Movies & DVDs" | "Music" | "Newspapers & Magazines" | "Office Supplies" | "Parking" | "Paycheck" | "Personal Care" | "Pet Food & Supplies" | "Pet Grooming" | "Pets" | "Pharmacy" | "Printing" | "Property Tax" | "Public Transportation" | "Reimbursement" | "Rental Car & Taxi" | "Restaurants" | "Sales Tax" | "Sell" | "Services & Parts" | "Service Fee" | "Shipping" | "Shopping" | "Spa & Massage" | "Sporting Goods" | "Sports" | "State Tax" | "Streaming Services" | "Student Loan" | "Taxes" | "Television" | "Toys" | "Trade Commissions" | "Transfer" | "Transfer for Cash Spending" | "Travel" | "Tuition" | "Uncategorized" | "Utilities" | "Vacation" | "Veterinary" | "Internet / Broadband Charges";
export type Categorization = {
    normalizedPayeeName: string;
    category: Categories;
    city?: string;
    state?: string;
    postalCode?: string;
    country: Country;
    bestRepresentation?: string;
};
export type CertifiedInstitution = {
    name: string;
    id: number;
    transAgg: boolean;
    ach: boolean;
    stateAgg: boolean;
    voi: boolean;
    voa: boolean;
    aha: boolean;
    availBalance: boolean;
    accountOwner: boolean;
    loanPaymentDetails: boolean;
    studentLoanData: boolean;
    rssd?: number;
    childInstitutions?: ChildInstitution[];
};
export type CertifiedInstitutions = {
    found: number;
    displaying: number;
    moreAvailable: boolean;
    requestedDate: number;
    institutions: CertifiedInstitution[];
};
export type ChildInstitution = {
    rssd: number;
    parentRSSD: number;
    name: string;
    institutionId: number;
};
export type City = string;
export type ClassificationConfidenceScore = number;
export type ConnectEmailParameters = {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    customerId: CustomerId;
    consumerId: ConsumerId;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    institutionSettings?: InstitutionSettings;
    email: EmailOptions;
    experience?: Experience;
    singleUseUrl?: boolean;
    fromDate?: number;
    reportCustomFields?: ReportCustomField[];
    optionalConsumerInfo?: ConsumerInfo;
};
export type ConnectEmailUrl = {
    link: ConnectLink;
    emailConfig: EmailOptions;
};
export type ConnectFromDate = number;
export type ConnectJointBorrowerEmailParameters = {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    borrowers: Borrowers;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    institutionSettings?: InstitutionSettings;
    email: EmailOptions;
    experience?: Experience;
    fromDate?: number;
    reportCustomFields?: ReportCustomField[];
    singleUseUrl?: boolean;
};
export type ConnectJointBorrowerParameters = {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    borrowers: Borrowers;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    institutionSettings?: InstitutionSettings;
    experience?: Experience;
    fromDate?: number;
    reportCustomFields?: ReportCustomField[];
    singleUseUrl?: boolean;
};
export type ConnectLanguage = "es" | "fr";
export type ConnectLink = string;
export type ConnectParameters = {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    customerId: CustomerId;
    consumerId?: ConsumerId;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    optionalConsumerInfo?: ConsumerInfo;
    singleUseUrl?: boolean;
    experience?: Experience;
    institutionSettings?: InstitutionSettings;
    fromDate?: number;
    reportCustomFields?: ReportCustomField[];
    isWebView?: boolean;
};
export type ConnectUrl = {
    link: ConnectLink;
};
export type ConsentReceiptId = string;
export type Consumer = {
    id: ConsumerId;
    firstName: string;
    lastName: string;
    customerId: number;
    address: Address;
    city: string;
    state: string;
    zip: string;
    phone: PhoneNumber;
    ssn: string;
    birthday: Birthday;
    email: EmailAddress;
    createdDate: number;
    suffix?: Suffix;
};
export type ConsumerDateOfBirth = number;
export type ConsumerId = string;
export type ConsumerInfo = {
    ssn: SocialSecurityNumberNoHyphens;
    dob?: ConsumerDateOfBirth;
};
export type ConsumerUpdate = {
    firstName?: FirstName;
    lastName?: LastName;
    address?: Address;
    city?: City;
    state?: State;
    zip?: ZipCode;
    phone?: PhoneNumber;
    ssn?: SocialSecurityNumber;
    birthday?: Birthday;
    email?: EmailAddress;
    suffix?: Suffix;
};
export type ConvertToRepayment = number;
export type Country = string;
export type CreatedConsumer = {
    id: ConsumerId;
    createdDate: number;
    customerId: number;
};
export type CreatedCustomer = {
    id: CustomerId;
    username: CustomerUsername;
    createdDate: number;
};
export type CreatedTestTxPushTransaction = {
    id: string;
    createdDate: number;
};
export type Currency = string;
export type Customer = {
    id: CustomerId;
    username: CustomerUsername;
    firstName?: FirstName;
    lastName?: LastName;
    type: CustomerType;
    createdDate: string;
    lastModifiedDate?: string;
};
export type CustomerAccount = {
    id: AccountId;
    number?: string;
    accountNumberDisplay: AccountNumberDisplay;
    realAccountNumberLast4?: AccountNumberLast4;
    name: Name;
    accountNickname?: string;
    balance?: number;
    type: AccountType;
    aggregationStatusCode?: AggregationStatusCode;
    status: AggregationStatus;
    customerId: CustomerId;
    institutionId: InstitutionId;
    balanceDate?: number;
    aggregationSuccessDate?: number;
    aggregationAttemptDate?: number;
    createdDate: number;
    lastUpdatedDate?: number;
    marketSegment?: CustomerAccountMarketSegment;
    currency: Currency;
    lastTransactionDate?: number;
    oldestTransactionDate?: number;
    institutionLoginId: NumericInstitutionLoginId;
    detail?: CustomerAccountDetail;
    position?: CustomerAccountPosition[];
    displayPosition?: DisplayPosition;
    parentAccount?: AccountId;
};
export type CustomerAccountAggregationAttemptDate = number;
export type CustomerAccountAggregationSuccessDate = number;
export type CustomerAccountBalanceDate = number;
export type CustomerAccountCreatedDate = number;
export type CustomerAccountDetail = {
    dateAsOf?: number;
    availableBalanceAmount?: number;
    periodStartDate?: number;
    periodEndDate?: number;
    periodInterestRate?: number;
    periodDepositAmount?: number;
    periodInterestAmount?: number;
    interestYtdAmount?: number;
    interestPriorYtdAmount?: number;
    maturityDate?: number;
    interestRate?: string;
    creditAvailableAmount?: number;
    creditMaxAmount?: number;
    cashAdvanceAvailableAmount?: number;
    cashAdvanceMaxAmount?: number;
    cashAdvanceBalance?: number;
    cashAdvanceInterestRate?: number;
    currentBalance?: number;
    paymentMinAmount?: number;
    paymentDueDate?: number;
    previousBalance?: number;
    statementStartDate?: number;
    statementEndDate?: number;
    statementPurchaseAmount?: number;
    statementFinanceAmount?: number;
    statementCreditAmount?: number;
    rewardEarnedBalance?: number;
    pastDueAmount?: number;
    lastPaymentAmount?: number;
    lastPaymentDate?: number;
    statementCloseBalance?: number;
    termOfMl?: string;
    mlHolderName?: string;
    description?: string;
    lateFeeAmount?: number;
    payoffAmount?: number;
    payoffAmountDate?: number;
    originalMaturityDate?: number;
    principalBalance?: number;
    escrowBalance?: number;
    interestPeriod?: string;
    initialMlAmount?: number;
    initialMlDate?: number;
    nextPaymentPrincipalAmount?: number;
    nextPaymentInterestAmount?: number;
    nextPayment?: number;
    nextPaymentDate?: number;
    lastPaymentDueDate?: number;
    lastPaymentReceiveDate?: number;
    lastPaymentPrincipalAmount?: number;
    lastPaymentInterestAmount?: number;
    lastPaymentEscrowAmount?: number;
    lastPaymentLastFeeAmount?: number;
    lastPaymentLateCharge?: number;
    ytdPrincipalPaid?: number;
    ytdInterestPaid?: number;
    ytdInsurancePaid?: number;
    ytdTaxPaid?: number;
    autoPayEnrolled?: boolean;
    marginAllowed?: boolean;
    cashAccountAllowed?: boolean;
    collateral?: string;
    currentSchool?: string;
    firstPaymentDate?: number;
    firstMortgage?: boolean;
    loanPaymentFreq?: string;
    originalSchool?: string;
    recurringPaymentAmount?: number;
    lender?: string;
    endingBalanceAmount?: number;
    loanTermType?: string;
    paymentsMade?: number;
    balloonAmount?: number;
    projectedInterest?: number;
    interestPaidLtd?: number;
    interestRateType?: string;
    loanPaymentType?: string;
    repaymentPlan?: string;
    paymentsRemaining?: number;
    marginBalance?: number;
    shortBalance?: number;
    availableCashBalance?: number;
    maturityValueAmount?: number;
    vestedBalance?: number;
    empMatchAmount?: number;
    empPretaxContribAmount?: number;
    empPretaxContribAmountYtd?: number;
    contribTotalYtd?: number;
    cashBalanceAmount?: number;
    preTaxAmount?: number;
    afterTaxAmount?: number;
    matchAmount?: number;
    profitSharingAmount?: number;
    rolloverAmount?: number;
    otherVestAmount?: number;
    otherNonvestAmount?: number;
    currentLoanBalance?: number;
    loanRate?: number;
    buyPower?: number;
    rolloverLtd?: number;
    loanAwardId?: string;
    originalInterestRate?: number;
    guarantor?: string;
    owner?: string;
    interestSubsidyType?: string;
    interestBalance?: number;
    remainingTermOfMl?: number;
    initialInterestRate?: number;
    feesBalance?: number;
    loanYtdInterestPaid?: number;
    loanYtdFeesPaid?: number;
    loanYtdPrincipalPaid?: number;
    loanStatus?: string;
    loanStatusStartDate?: number;
    loanStatusEndDate?: number;
    weightedInterestRate?: number;
    repaymentPlanStartDate?: number;
    repaymentPlanEndDate?: number;
    expectedPayoffDate?: number;
    outOfSchoolDate?: number;
    convertToRepayment?: number;
    daysDelinquent?: number;
    totalPrincipalPaid?: number;
    totalInterestPaid?: number;
    totalAmountPaid?: number;
};
export type CustomerAccountLastTransactionDate = number;
export type CustomerAccountMarketSegment = "personal" | "business";
export type CustomerAccountOldestTransactionDate = number;
export type CustomerAccountParentAccountId = string;
export type CustomerAccountPosition = {
    id: number;
    description?: string;
    symbol?: string;
    units?: number;
    currentPrice?: number;
    securityName?: string;
    transactionType?: string;
    marketValue?: number;
    changePercent?: number;
    dailyChange?: number;
    costBasis?: number;
    holdType?: string;
    invSecurityType?: string;
    status?: string;
    currentPriceDate?: number;
    securityType?: string;
    mfType?: string;
    posType?: string;
    totalGLDollar?: number;
    totalGLPercent?: number;
    optionStrikePrice?: number;
    optionType?: "PUT" | "CALL";
    optionSharesPerContract?: number;
    optionExpireDate?: string;
    fiAssetClass?: string;
    assetClass?: string;
    currencyRate?: number;
    securityId?: string;
    securityIdType?: SecurityIdType;
    costBasisPerShare?: number;
    subAccountType?: string;
    securityCurrency?: string;
    todayGLDollar?: number;
    todayGLPercent?: number;
};
export type CustomerAccounts = {
    accounts: CustomerAccount[];
};
export type CustomerAccountsSimple = {
    accounts: CustomerAccountSimple[];
};
export type CustomerId = string;
export type CustomerType = "active" | "testing" | "";
export type CustomerUpdate = {
    firstName?: FirstName;
    lastName?: LastName;
};
export type CustomerUsername = string;
export type CustomerWithAppData = Customer & {
    applicationId: ApplicationId;
    applicationName: ApplicationName;
};
export type Customers = {
    found: number;
    displaying: number;
    moreAvailable: boolean;
    customers: Customer[];
};
export type DateAsOf = number;
export type DateTimeWithZone = string;
export type DecimalNumber = number;
export type Deduction = {
    name?: string;
    description?: string;
    amountCurrent?: number;
    amountYTD?: number;
    type?: "Federal tax" | "State tax" | "Local tax" | "Social security tax" | "Medicare tax" | "SUI SDI VPDI tax" | "Retirement deductions" | "Benefit deductions" | "Garnishment deductions" | "Other deductions";
};
export type Deductions = {
    type: "Federal tax" | "State tax" | "Local tax" | "Social security tax" | "Medicare tax" | "SUI SDI VPDI tax" | "Retirement deductions" | "Benefit deductions" | "Garnishment deductions" | "Other deductions";
    amount: number;
};
export type DirectDeposit = {
    amountCurrent?: number;
    accountLastFour?: string;
};
export type DirectDeposits = {
    accountTypeCode?: "Checking" | "Savings" | "Loan";
    amount: number;
    accountLastFour?: string;
    routingNumber?: string;
};
export type DirectPayStatements = {
    payrollPayHistoryId: string;
    lastPayPeriodIndicator: boolean;
    mainPayStatementFields: MainPayStatementFields;
    earnings: Earnings[];
    deductions?: Deduction[];
    directDeposits?: DirectDeposit[];
};
export type DisplayPosition = number;
export type DisplayingResults = number;
export type Earnings = {
    name?: string;
    type: "base" | "bonus" | "overtime" | "commission" | "tips" | "other";
    rate?: number;
    amount: number;
    amountYTD?: number;
};
export type EmailAddress = string;
export type EmailDomainCreationDate = string;
export type EmailFirstSeenDays = number;
export type EmailOptions = {
    to: string;
    from?: string;
    supportPhone?: string;
    subject?: string;
    firstName?: string;
    institutionName?: string;
    institutionAddress?: string;
    signature?: string[];
};
export type EmailToName = "not-found" | "match" | "no-match";
export type EmailValid = boolean;
export type EmpInfo = {
    payrollDataRetrievalId: string;
    employerNames: string[];
    reportId?: string;
    payrollData?: PayrollData;
};
export type EmpInfoOut = {
    payrollDataRetrievalId: string;
    employerNames: string[];
    reportId?: string;
};
export type Employee = {
    name?: string;
};
export type Employer = {
    name?: string;
};
export type ErrorMessage = {
    code: object;
    status?: string;
    title?: string;
    level?: string;
    message?: string;
    user_message?: string;
    assetId?: string;
    accountId?: string;
};
export type ExcludeEmpInfo = boolean;
export type ExpectedPayoffDate = number;
export type Experience = string;
export type ExtractDeductions = boolean;
export type ExtractDirectDeposit = boolean;
export type ExtractEarnings = boolean;
export type FirstName = string;
export type FirstPaymentDate = number;
export type FixConnectParameters = {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    customerId: CustomerId;
    institutionLoginId: InstitutionLoginId;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    experience?: Experience;
    singleUseUrl?: boolean;
    isWebView?: boolean;
};
export type FoundResults = number;
export type GovernmentId = string;
export type GseEnabled = boolean;
export type IdentityNetworkScore = number;
export type IdentityRiskScore = number;
export type IncludePending = boolean;
export type IncomeStreamConfidenceMinimum = number;
export type InitialMlDate = number;
export type InitiateMicroAmountDepositsRequest = {
    institutionLoginId?: InstitutionLoginId;
    receiver: Receiver;
    callbackUrl?: MicroDepositCallbackUrl;
};
export type InitiatedMicroDeposit = {
    accountId: AccountId;
    status: string;
    depositCount: number;
    statusDescription: string;
};
export type Institution = {
    id: number;
    name: InstitutionName;
    transAgg: boolean;
    ach: boolean;
    stateAgg: boolean;
    voi: boolean;
    voa: boolean;
    aha: boolean;
    availBalance: boolean;
    accountOwner: boolean;
    studentLoanData: boolean;
    loanPaymentDetails: boolean;
    accountTypeDescription?: string;
    phone?: PhoneNumber;
    urlHomeApp?: string;
    urlLogonApp?: string;
    oauthEnabled: boolean;
    urlForgotPassword?: string;
    urlOnlineRegistration?: string;
    class?: string;
    specialText?: string;
    timeZone?: string;
    specialInstructions?: string[];
    specialInstutionsTitle?: string;
    address?: InstitutionAddress;
    currency: Currency;
    email?: EmailAddress;
    status: string;
    newInstitutionId?: number;
    branding?: Branding;
    oauthInstitutionId?: number;
};
export type InstitutionAccountOwner = boolean;
export type InstitutionAch = boolean;
export type InstitutionAddress = {
    city?: City;
    state?: State;
    country?: Country;
    postalCode?: ZipCode;
    addressLine1?: AddressLine1;
    addressLine2?: AddressLine2;
};
export type InstitutionAha = boolean;
export type InstitutionAvailableBalance = boolean;
export type InstitutionId = string;
export type InstitutionLoginId = string;
export type InstitutionName = string;
export type InstitutionSettings = {};
export type InstitutionStateAgg = boolean;
export type InstitutionTransAgg = boolean;
export type InstitutionVoa = boolean;
export type InstitutionVoi = boolean;
export type InstitutionWrapper = {
    institution: Institution;
};
export type Institutions = {
    found: number;
    displaying: number;
    moreAvailable: boolean;
    createdDate: number;
    institutions: Institution[];
};
export type InsufficientFundsTransaction = {
    amount: number;
    description: string;
    memo?: string;
    postedDate: string;
    transactionId: number;
};
export type InvestmentTransactionTypes = "cancel" | "purchaseToClose" | "purchaseToCover" | "contribution" | "optionExercise" | "optionExpiration" | "fee" | "soldToClose" | "soldToOpen" | "split" | "transfer" | "returnOfCapital" | "income" | "purchased" | "sold" | "dividendReinvest" | "dividend" | "reinvestOfIncome" | "interest" | "deposit" | "otherInfo" | "tax";
export type IpAddressDistance = number;
export type IpGeolocationCountryCode = string;
export type IpGeolocationSubdivision = string;
export type IpLastSeenDays = number;
export type IpPhoneDistance = number;
export type IpRisk = boolean;
export type IpRiskScore = number;
export type IsWebView = boolean;
export type LastName = string;
export type LastPaymentDate = number;
export type LastPaymentDueDate = number;
export type LastPaymentReceiveDate = number;
export type LatestPayDate = number;
export type LengthOfReport = number;
export type LiteConnectParameters = {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    customerId: CustomerId;
    institutionId: number;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    experience?: Experience;
    singleUseUrl?: boolean;
    isWebView?: boolean;
};
export type LoanPaymentDetailCertification = boolean;
export type LoanPaymentDetails = {
    loanNumber: string;
    loanPaymentNumber: string;
    loanPaymentAddress: string;
    accountDetail?: LoanPaymentDetailsAccount;
};
export type LoanPaymentDetailsAccount = {
    accountId: AccountId;
    accountNumber: string;
    accountPaymentNumber: string;
    accountPaymentAddress: string;
    accountFuturePayoffAmount?: number;
    accountFuturePayoffDate?: string;
    groupDetail?: LoanPaymentDetailsGroup[];
    loanDetail?: LoanPaymentDetailsLoan[];
};
export type LoanPaymentDetailsGroup = {
    accountId: AccountId;
    groupNumber: string;
    groupPaymentNumber: string;
    groupPaymentAddress: string;
    groupFuturePayoffAmount?: number;
    groupFuturePayoffDate?: string;
    groupLoanDetail: LoanPaymentDetailsLoan[];
};
export type LoanPaymentDetailsLoan = {
    accountId: AccountId;
    loanNumber: string;
    loanPaymentNumber: string;
    loanPaymentAddress: string;
    loanFuturePayoffAmount?: number;
    loanFuturePayoffDate?: string;
};
export type LoanStatusEndDate = number;
export type LoanStatusStartDate = number;
export type MainPayStatementFields = {
    payDate: number;
    startDate?: number;
    endDate?: number;
    payPeriodHours?: number;
    payFrequency?: PayFrequency;
    payType?: "Salary" | "Hourly" | "Daily";
    grossPayAmount: number;
    grossPayAmountYTD?: number;
    netPayAmount?: number;
    netPayAmountYTD?: number;
};
export type MarketSegment = string;
export type MaturityDate = number;
export type MiddleName = string;
export type MicroDepositCallbackUrl = string;
export type MicroDepositCount = number;
export type MicroDepositDetails = {
    status: MicroDepositStatus;
    statusDescription: string;
    creationDate?: string;
    routingNumber?: RoutingNumber;
    accountNumberLast4?: AccountNumberLast4;
};
export type MicroDepositInitiation = {
    institutionLoginId?: InstitutionLoginId;
    receiver: Receiver;
    callbackUrl?: MicroDepositCallbackUrl;
};
export type MicroDepositStatus = "Pending" | "Completed" | "Verified" | "Rejected" | "Returned" | "Failed" | "Expired";
export type MicroDepositStatusDescription = string;
export type MicroDepositVerification = {
    amounts: DecimalNumber[];
};
export type MicroDepositVerificationError = {
    status: MicroDepositStatus;
    statusDescription: string;
};
export type MicroEntryVerifyRequestParameter = {
    partnerId: PartnerId;
    customerId: CustomerId;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    experience?: Experience;
    accountId: AccountId;
};
export type MonthlyIncome = {
    estimatedMonthlyBasePay?: number;
    estimatedMonthlyOvertimePay?: number;
    estimatedMonthlyBonusPay?: number;
    estimatedMonthlyTotalPay: number;
    estimatedMonthlyCommissionPay?: number;
};
export type MoreResultsAvailable = boolean;
export type Name = string;
export type NameClassificationType = "person / personal / home" | "business" | "other";
export type NetMonthly = {
    month: number;
    net: number;
};
export type NewConsumer = {
    firstName: FirstName;
    lastName: LastName;
    address: Address;
    city: City;
    state: State;
    zip: ZipCode;
    phone: PhoneNumber;
    ssn: SocialSecurityNumber;
    birthday: Birthday;
    email?: EmailAddress;
    suffix?: Suffix;
};
export type NewCustomer = {
    username: CustomerUsername;
    firstName?: FirstName;
    lastName?: LastName;
    applicationId?: ApplicationId;
    phone?: PhoneNumber;
    email?: EmailAddress;
};
export type NextPaymentDate = number;
export type NoZoneDateTime = string;
export type NumericAccountId = number;
export type NumericCustomerId = number;
export type NumericInstitutionId = number;
export type NumericInstitutionLoginId = number;
export type NumericPreAppId = number;
export type ObbAccountDetails = {
    accountNumberDisplay?: string;
    accountOwner?: ObbAccountOwner;
    aggregationAttemptDate?: string;
    aggregationStatusCode?: number;
    aggregationSuccessDate?: string;
    currency?: string;
    currentBalance?: number;
    id: number;
    institution: ObbInstitution;
    institutionLoginId: number;
    name?: string;
    realAccountNumberLast4?: string;
    status?: string;
    type?: string;
};
export type ObbAccountOwner = {
    address: string;
    name: string;
};
export type ObbAnalyticsReport = CashFlowAnalyticsReport & BalanceAnalyticsReport & PaymentHistoryReport;
export type ObbAverageWeeklyBalance = {
    amount: number;
    fromDate: string;
    toDate: string;
    week: number;
};
export type ObbCurrentReportRequestDetails = {
    reportBeginDate: string;
    reportEndDate: string;
    reportRequestDate: string;
    requestedDaysForReport: number;
    requestedReportBeginDate: string;
};
export type ObbDailyBalance = {
    date: string;
    dayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
    endingBalance: number;
};
export type ObbDataAvailability = {
    historicAvailabilityBeginDate?: string;
    historicAvailabilityEndDate?: string;
    historicAvailableDays: number;
    historicDataAvailability: string;
};
export type ObbDateRangeAndAmount = {
    amount: number;
    period: string;
    periodBeginDate: string;
    periodEndDate: string;
};
export type ObbDateRangeAndCount = {
    count: number;
    period: string;
    periodBeginDate: string;
    periodEndDate: string;
};
export type ObbErrorMessage = {
    errorCode: number;
    message: string;
};
export type ObbInstitution = {
    institutionIconUrl?: string;
    institutionId: number;
    institutionName?: string;
    institutionPrimaryColor?: string;
};
export type ObbNumWeeksAverageBalanceIncreasing = {
    historicAverageWeeklyBalances: ObbAverageWeeklyBalance[];
    historicNumberOfWeeksAverageBalanceIncreasing: number;
    historicNumberOfWeeksWithDataAvailable: number;
};
export type ObbReportHeader = {
    businessAddress?: string;
    businessCity?: string;
    businessName?: string;
    businessState?: string;
    businessZip?: string;
    referenceNumber?: string;
    reportDate: string;
    reportId: string;
};
export type ObbWeekOfYear = {
    fromDate: string;
    toDate: string;
    week: number;
};
export type PayFrequency = "Daily" | "Weekly" | "Bi-Weekly" | "Semi-Monthly" | "Monthly" | "Quarterly" | "Semi-Annual" | "Annual" | "Every 2.6 wks" | "Every 4 wks" | "Every 5.2 wks" | "Other";
export type PayStat = {
    name?: string;
    type: PayStatEarningsCategorizationType;
    description?: string;
    amountCurrent?: number;
    amountYTD?: number;
};
export type PayStatEarningsCategorizationType = "bereavement" | "bonus" | "commission" | "holiday" | "jury duty" | "overtime" | "pension" | "pto" | "regular" | "sick" | "unknown" | "vacation" | "reimbursement" | "stock" | "benefit";
export type PayStatement = {
    label: "lastPayPeriod" | "lastPayPeriodMinusOne" | "lastPayPeriodMinusTwo" | "previousYearLastPayPeriod" | "previousYear2LastPayPeriod" | "earliestPayPeriod";
    statement: string;
};
export type PayStatementData = {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
};
export type PayStatementReport = {
    assetId: AssetId;
};
export type PayStatementReportAck = BaseReportAckWithPortfolioId & {
    constraints: PayStatementReportConstraints;
};
export type PayStatementReportConstraints = {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
};
export type PayStatementReportConstraintsOut = {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
};
export type PayStatementsFromDate = number;
export type PaymentDueDate = number;
export type PaymentHistoryAccountSummary = {
    accountNumberDisplay: string;
    financialInstitution: string;
    institutionIcon: string;
    currency: Currency;
    status: AccountStatus;
    accountName: string;
    accountOwner: {
        name: AccountOwnerName;
        address: Address;
        city?: City;
        state?: State;
        zip?: ZipCode;
    };
    accountType: AccountType;
    beginningBalance: number;
    averageMonthlyBalance: number;
    currentBalance: number;
    beginDate: string;
    endDate: string;
    totalNonSufficientFunds: number;
    daysSinceNonsufficientFunds: number;
};
export type PaymentHistoryAnalytics = {
    status: 'success';
    riskScore: number;
    transactionHistory: number;
    transactionsSummary: PaymentHistoryTransactionsSummary;
    accountSummaries: PaymentHistoryAccountSummary[];
    customerSummaryByMonths: PaymentHistoryCustomerMonthlySummary[];
};
export type PaymentHistoryCustomerMonthlySummary = {
    month: string;
    averageBalance: number;
    closingBalance: number;
    openingBalance: number;
    totalDeposits: number;
    totalWithdrawals: number;
    nonSufficientFunds: number;
    insurancePayments: number;
    taxPayments: number;
    recurringExpensePayments: number;
    missedRecurringExpensePayments: number;
    recurringLoanPayments: number;
    missedRecurringLoanPayments: number;
};
export type PaymentHistoryReport = {
    title: string;
    customerId: number;
    accountIds: number[];
    businessId?: number;
    requesterName?: string;
    reportHeader: ObbReportHeader;
    analytics: PaymentHistoryAnalytics;
};
export type PaymentHistoryTransactionsSummary = {
    totalNonSufficientFunds: number;
    averageMonthlyNonSufficientFunds: number;
    totalDeposits: number;
    averageMonthlyDeposits: number;
    totalWithdrawals: number;
    averageMonthlyWithdrawals: number;
    beginDate: string;
    endDate: string;
};
export type PayoffAmountDate = number;
export type PayrollData = {
    ssn: SocialSecurityNumberNoHyphens;
    dob: ConsumerDateOfBirth;
    reportId?: string;
};
export type PayrollDataOut = {
    payrollDataRetrievalId: string;
    employerNames: string[];
    reportId?: string;
};
export type PayrollEmployeeAddress = {
    address1?: string;
    city?: string;
    state?: string;
    zip?: string;
};
export type PayrollEmployeeRecord = {
    name: string;
    givenName: string;
    familyName: string;
    address?: PayrollEmployeeAddress[];
    legalEntityId?: string;
    originalHireDate?: number;
    latestHireDate?: number;
    latestPayDate?: number;
    daysSinceLastPay?: number;
    numberPayCadenceWithoutPay?: number;
    employmentEndDate?: number;
    employmentDuration?: string;
    employerAddress?: PayrollEmployerAddress[];
    employmentStatusCode: "A" | "NLE" | "L" | "O";
    employmentStatusName: "Active" | "No Longer Employed" | "Leave" | "Other";
    workLevelCode?: string;
    workLevelName?: string;
    workLevelStatus: "Temporary" | "Seasonal" | "Retired" | "Student" | "Full Time" | "Part Time" | "Unspecified";
    positionTitle?: string;
    positionDuration?: string;
};
export type PayrollEmployerAddress = {
    address1?: string;
    city?: string;
    state?: string;
    zip?: string;
};
export type PayrollEmploymentHistoryVOE = {
    asOfDate: number;
    employerName: string;
    payrollSource: string;
    employee: PayrollEmployeeRecord;
    employment: PayrollEmploymentRecord;
    income: PayrollVOEIncomeRecord;
};
export type PayrollEmploymentHistoryVOIE = {
    asOfDate: number;
    employerName: string;
    payrollSource: string;
    employee: PayrollEmployeeRecord;
    employment: PayrollEmploymentRecord;
    income: PayrollVOIEIncomeRecord;
};
export type PayrollEmploymentRecord = {
    employerName: string;
    legalEntityId?: string;
    originalHireDate?: number;
    latestHireDate?: number;
    latestPayDate?: number;
    daysSinceLastPay?: number;
    numberPayCadenceWithoutPay?: number;
    employmentEndDate?: number;
    employmentDuration?: string;
    employerAddress?: PayrollEmployerAddress[];
    employmentStatusCode: "A" | "NLE" | "L" | "O";
    employmentStatusName: "Active" | "No Longer Employed" | "Leave" | "Other";
    workLevelCode?: string;
    workLevelName?: string;
    workLevelStatus: "Temporary" | "Seasonal" | "Retired" | "Student" | "Full Time" | "Part Time" | "Unspecified";
    positionTitle?: string;
    positionDuration?: string;
};
export type PayrollReportAck = BaseReportAckWithPortfolioId & {
    constraints: PayrollReportConstraintsOut;
};
export type PayrollReportConstraints = {
    payrollData: PayrollData;
    reportCustomFields?: ReportCustomField[];
    payStatementsFromDate?: number;
    marketSegment?: MarketSegment;
    excludeEmpInfo?: ExcludeEmpInfo;
    purpose?: PurposeCode;
};
export type PayrollReportConstraintsOut = {
    payrollData: PayrollDataOut;
    reportCustomFields?: ReportCustomField[];
    payStatementsFromDate?: number;
};
export type PayrollVOEIncomeRecord = {
    payFrequency: PayFrequency;
};
export type PayrollVOIEIncomeRecord = {
    payFrequency: PayFrequency;
    payType?: "Salary" | "Hourly" | "Daily";
    basePayRate?: number;
    basePayRateUnit?: "Hourly" | "Daily" | "Weekly" | "Bi-Weekly" | "Semi-Monthly" | "Monthly" | "Quarterly" | "Semi-Annual" | "Annual" | "Every 2.6 wks" | "Every 5.2 wks" | "Other";
    oldestPayStatementAvailable?: string;
    annualIncome?: AnnualIncome[];
    monthlyIncome?: MonthlyIncome;
    directPayStatements?: DirectPayStatements[];
};
export type PayStat = {
    name?: string;
    type: PayStatEarningsCategorizationType;
    description?: string;
    amountCurrent?: number;
    amountYTD?: number;
};
export type PayStatEarningsCategorizationType = "bereavement" | "bonus" | "commission" | "holiday" | "jury duty" | "overtime" | "pension" | "pto" | "regular" | "sick" | "unknown" | "vacation" | "reimbursement" | "stock" | "benefit";
export type PayStatement = {
    label: "lastPayPeriod" | "lastPayPeriodMinusOne" | "lastPayPeriodMinusTwo" | "previousYearLastPayPeriod" | "previousYear2LastPayPeriod" | "earliestPayPeriod";
    statement: string;
};
export type PayStatementData = {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
};
export type PayStatementForVoie = {
    payPeriod?: string;
    billable: boolean;
    assetId: string;
    payDate?: number;
    startDate?: number;
    endDate?: number;
    netPayCurrent?: number;
    netPayYTD?: number;
    grossPayCurrent?: number;
    grossPayYTD?: number;
    payrollProvider?: string;
    employer?: Employer;
    employee?: Employee;
    payStat: PayStat[];
    directDeposits?: DirectDeposit[];
    institutions?: string[];
    errorCode?: number;
    errorMessage?: string;
    monthlyIncome: PaystubTxVerifyMonthlyIncomeRecord | PaystubMonthlyIncomeRecord;
};
export type PayStatementReport = {
    assetId: AssetId;
};
export type PayStatementReportAck = BaseReportAckWithPortfolioId & {
    constraints: PayStatementReportConstraints;
};
export type PayStatementReportConstraints = {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
};
export type PayStatementReportConstraintsOut = {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
};
export type PaystubMonthlyIncomeRecord = {
    estimatedMonthlyBasePay?: number;
    estimatedMonthlyOvertimePay?: number;
    estimatedMonthlyBonusPay?: number;
    estimatedMonthlyCommissionPay?: number;
};
export type PaystubTxVerifyMonthlyIncomeRecord = {
    estimatedMonthlyBasePay?: number;
    estimatedMonthlyOvertimePay?: number;
    estimatedMonthlyBonusPay?: number;
    estimatedMonthlyCommissionPay?: number;
    estimatedMonthlyOtherPay?: number;
    estimatedMonthlyTotalPay?: number;
};
export type PeriodEndDate = number;
export type PeriodStartDate = number;
export type PhoneCarrier = string;
export type PhoneCountry = string;
export type PhoneEmailFirstSeenDays = number;
export type PhoneLastSeenDays = number;
export type PhoneLineType = "landline" | "fixed-voip" | "mobile" | "voicemail" | "toll-free" | "premium" | "non-fixed-voip" | "other";
export type PhoneNumber = string;
export type PhoneToAddress = "match" | "postal-match" | "zip4-match" | "city-state-match" | "metro-match" | "country-match" | "no-match";
export type PhoneToName = "not-found" | "match" | "no-match";
export type PhoneValid = boolean;
export type PortfolioConsumer = {
    id: ConsumerId;
    firstName: FirstName;
    lastName: LastName;
    customerId: number;
    ssn: SocialSecurityNumber;
    birthday: Birthday;
    suffix?: Suffix;
};
export type PortfolioId = string;
export type PortfolioReport = {
    id: ReportId;
    portfolioId: string;
    type: ReportType;
    status: ReportStatus;
    createdDate: number;
};
export type PortfolioSummary = {
    portfolioId: string;
    reports: PortfolioReport[];
};
export type PortfolioWithConsumerSummary = PortfolioSummary & {
    consumer: PortfolioConsumer;
};
export type PreAppId = string;
export type PrequalificationReport = {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    consolidatedAvailableBalance?: number;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
};
export type PrequalificationReportAccount = {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    balance: number;
    balanceDate: number;
    availableBalance: number;
    averageMonthlyBalance?: number;
    totNumberInsufficientFundsFeeDebitTxAccount: number;
    totNumberInsufficientFundsFeeDebitTxOver6MonthsAccount?: number;
    totNumberDaysSinceMostRecentInsufficientFundsFeeDebitTxAccount: number;
    transactions?: ReportTransaction[];
    details?: AccountDetailsTxBased;
    position?: ReportAccountPosition;
    asset?: PrequalificationReportAssetSummary;
};
export type PrequalificationReportAck = BaseReportAckWithPortfolioId & {
    constraints: PrequalificationReportConstraintsOut;
};
export type PrequalificationReportAssetSummary = {
    type?: "checking" | "saving" | "moneyMarket" | "cd" | "investment";
    availableBalance?: number;
    currentBalance: number;
    twoMonthAverage: number;
    sixMonthAverage: number;
    beginningBalance: number;
};
export type PrequalificationReportConstraints = {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
};
export type PrequalificationReportConstraintsOut = {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
};
export type PurposeCode = string;
export type Receiver = {
    routingNumber: RoutingNumber;
    accountNumber: string;
    accountType: "checking" | "savings";
    name: string;
    memo?: string;
};
export type RedirectUri = string;
export type RegisteredApplication = {
    preAppId: number;
    status: AppRegistrationStatus;
};
export type RepaymentPlanEndDate = number;
export type RepaymentPlanStartDate = number;
export type Report = (CashFlowReport & PrequalificationReport & PayStatementReport & StatementReport & TransactionsReport & VOAReport & VOAWithIncomeReport & VOEPayrollReport & VOETransactionsReport & VOIReport & VOIEPayrollReport & VOIEPaystubReport & VOIEPaystubWithTXVerifyReport) & BaseReportAck;
export type ReportAccountIds = AccountId[];
export type ReportAccountIdsString = string;
export type ReportCustomField = {
    label?: string;
    value?: string;
    shown?: boolean;
};
export type ReportCustomFields = ReportCustomField[];
export type ReportEndDate = number;
export type ReportId = string;
export type ReportIncomeEstimate = {
    netAnnual: number;
    projectedNetAnnual: number;
    estimatedGrossAnnual: number;
    projectedGrossAnnual: number;
};
export type ReportIncomeStreamSummary = {
    confidenceType: EstimateInclusion;
    netMonthly: NetMonthly[];
    incomeEstimate: ReportIncomeEstimate;
};
export type ReportInstitution = {
    id: number;
    name: string;
    urlHomeApp: string;
    accounts?: ReportInstitutionAccount[];
};
export type ReportInstitutionAccount = CashFlowReportAccount & PrequalificationReportAccount & TransactionsReportAccount & VOAReportAccount & VOAWithIncomeReportAccount & VOETransactionsReportAccount & VOIReportAccount & VOIETXVerifyReportAccount;
export type ReportRequestId = string;
export type ReportStartDate = number;
export type ReportStatus = "inProgress" | "success" | "failure";
export type ReportSummary = {
    id: ReportId;
    requestId: ReportRequestId;
    requesterName?: string;
    createdDate: number;
    consumerId?: ConsumerId;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
};
export type ReportTitle = string;
export type ReportTransaction = ReportTransactionBase1 & ReportTransactionBase2;
export type ReportTransactionBase1 = {
    id: number;
    amount: number;
    accountId: number;
    customerId: number;
    status: "active" | "pending" | "shadow";
    description: string;
    postedDate: number;
    createdDate: number;
    memo?: string;
};
export type ReportTransactionBase2 = {
    normalizedPayee?: string;
    institutionTransactionId?: string;
    category?: string;
    type?: string;
    securityType?: string;
    symbol?: string;
    commission?: number;
};
export type ReportTransactionNewTxBased = {
    id: number;
    amount: number;
    accountId: number;
    customerId: number;
    status: "active" | "pending" | "shadow";
    description: string;
    postedDate: number;
    createdDate: number;
    firstEffectiveDate?: number;
    effectiveDate?: number;
    optionExpireDate?: number;
    checkNum?: number;
    escrowAmount?: number;
    feeAmount?: number;
    suspenseAmount?: number;
    interestAmount?: number;
    principalAmount?: number;
    optionStrikePrice?: number;
    unitQuantity?: number;
    unitPrice?: number;
    categorization?: Categorization;
    runningBalanceAmount?: number;
    subaccountSecurityType?: string;
    commissionAmount?: number;
    ticker?: string;
    investmentTransactionType?: InvestmentTransactionTypes;
    taxesAmount?: number;
    currencySymbol?: string;
    incomeType?: string;
    splitDenominator?: number;
    splitNumerator?: number;
    sharesPerContract?: number;
    subAccountFund?: string;
    securityId?: string;
    securityIdType?: SecurityIdType;
    memo?: string;
};
export type ReportType = "voi" | "voa" | "voaHistory" | "history" | "voieTxVerify" | "voieWithReport" | "voieWithInterview" | "paystatement" | "preQualVoa" | "assetSummary" | "voie" | "transactions" | "statement" | "voiePayroll" | "voeTransactions" | "voePayroll" | "cfrp" | "cfrb";
export type ReportTransaction = ReportTransactionBase1 & ReportTransactionBase2;
export type Transactions = {
    found: number;
    displaying: number;
    moreAvailable: boolean;
    fromDate: number;
    toDate: number;
    sort: "asc" | "desc";
    transactions: Transaction[];
};
export type TransactionsFromDate = number;
export type TransactionsReport = {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
};
export type TransactionsReportAccount = {
    id: number;
    name: string;
    number: string;
    type: AccountType;
    aggregationStatusCode: number;
    balance: number;
    balanceDate: number;
    transactions: ReportTransaction[];
};
export type TransactionsReportAck = BaseReportAckWithPortfolioId & {
    constraints: TransactionsReportConstraintsOut;
};
export type TransactionsReportConstraints = {
    accountIds?: string;
    fromDate?: number;
    reportCustomFields?: ReportCustomField[];
};
export type TransactionsReportConstraintsOut = {
    accountIds?: AccountId[];
    fromDate?: number;
    toDate?: number;
    includePending?: boolean;
    reportCustomFields?: ReportCustomField[];
};
export type TransactionsToDate = number;
export type TxPushCallbackUrl = string;
export type TxPushSubscriptionParameters = {
    callbackUrl: TxPushCallbackUrl;
};
export type TxPushSubscriptions = {
    subscriptions: SubscriptionRecord[];
};
export type Type1 = {
    type: "timeframe";
    startTime: string;
    endTime: string;
};
export type UnixDate = number;
export type VOAIReportIncomeStream = {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    netMonthly?: NetMonthly[];
    netAnnual?: number;
    projectedNetAnnual?: number;
    estimatedGrossAnnual?: number;
    projectedGrossAnnual?: number;
    averageMonthlyIncomeNet?: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
};
export type VOAReport = {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    consolidatedAvailableBalance?: number;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
};
export type VOAReportAccount = {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    availableBalance: number;
    aggregationStatusCode: number;
    balance: number;
    balanceDate: number;
    averageMonthlyBalance?: number;
    totNumberInsufficientFundsFeeDebitTxAccount: number;
    totNumberInsufficientFundsFeeDebitTxOver2MonthsAccount?: number;
    totNumberDaysSinceMostRecentInsufficientFundsFeeDebitTxAccount: number;
    transactions?: ReportTransaction[];
    details?: AccountDetailsTxBased;
    position?: ReportAccountPosition;
    asset?: PrequalificationReportAssetSummary;
};
export type VOAReportAck = BaseReportAckWithPortfolioId & {
    constraints: VOAReportConstraintsOut;
};
export type VOAReportConstraints = {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type VOAReportConstraintsOut = {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type VOAWithIncomeReport = {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    consolidatedAvailableBalance?: number;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
};
export type VOAWithIncomeReportAccount = VOAReportAccount & {
    incomeStreams: VOAIReportIncomeStream[];
};
export type VOAWithIncomeReportAck = BaseReportAckWithPortfolioId & {
    constraints: VOAWithIncomeReportConstraintsOut;
};
export type VOAWithIncomeReportConstraints = {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type VOAWithIncomeReportConstraintsOut = {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type VOEPayrollReport = BaseReportAckWithPortfolioId & {
    employmentHistory: PayrollEmploymentHistoryVOE[];
    gseEnabled?: boolean;
};
export type VOETransactionsReport = {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
};
export type VOETransactionsReportAccount = {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    incomeStreams: VOETransactionsReportIncomeStream[];
};
export type VOETransactionsReportAck = BaseReportAckWithPortfolioId & {
    constraints: VOETransactionsReportConstraintsOut;
};
export type VOETransactionsReportConstraints = {
    reportId: ReportId;
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type VOETransactionsReportConstraintsOut = {
    reportId: ReportId;
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type VOETransactionsReportIncomeStream = {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    daysSinceLastTransaction: number;
    nextExpectedTransactionDate: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
};
export type VOIReport = {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
    income: ReportIncomeStreamSummary[];
};
export type VOIReportAccount = {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    incomeStreams: VOIReportIncomeStream[];
    balance: number;
    averageMonthlyBalance: number;
    transactions: ReportTransaction[];
    availableBalance: number;
    currentBalance: number;
    beginningBalance: number;
    miscDeposits?: ReportTransaction[];
};
export type VOIReportAck = BaseReportAckWithPortfolioId & {
    constraints: VOIReportConstraintsOut;
};
export type VOIReportConstraints = {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type VOIReportConstraintsOut = {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type VOIReportIncomeStream = {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    netMonthly?: NetMonthly[];
    netAnnual?: number;
    projectedNetAnnual?: number;
    estimatedGrossAnnual?: number;
    projectedGrossAnnual?: number;
    averageMonthlyIncomeNet?: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
};
export type VOIEPayStatement = {
    payPeriod?: string;
    billable: boolean;
    assetId: string;
    payDate?: number;
    startDate?: number;
    endDate?: number;
    netPayCurrent?: number;
    netPayYTD?: number;
    grossPayCurrent?: number;
    grossPayYTD?: number;
    payrollProvider?: string;
    employer?: Employer;
    employee?: Employee;
    payStat: PayStat[];
    deductions?: Deduction[];
    directDeposits?: DirectDeposit[];
    monthlyIncome: PaystubMonthlyIncomeRecord | PaystubTxVerifyMonthlyIncomeRecord;
    institutions?: string[];
    errorCode?: number;
    errorMessage?: string;
};
export type VOIEPaystubPayStatement = PayStatementForVoie & {
    monthlyIncome: PaystubTxVerifyMonthlyIncomeRecord;
};
export type VOIEPaystubReport = {
    assetIds?: AssetId[];
    numberOfBillableAssets?: number;
    payStatements?: VOIEPaystubWithStatementPayStatement[];
    institutions?: ReportInstitution[];
};
export type VOIEPaystubReportAck = BaseReportAckWithPortfolioId & {
    constraints: VOIEWithTXVerifyReportConstraints;
};
export type VOIEPaystubWithStatementData = {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
};
export type VOIEPaystubWithStatementPayStatement = PayStatementForVoie & {
    monthlyIncome: PaystubMonthlyIncomeRecord;
};
export type VOIEPaystubWithTXVerifyReport = {
    assetIds?: AssetId[];
    numberOfBillableAssets?: number;
    payStatements?: VOIEPaystubWithStatementPayStatement[];
    institutions?: ReportInstitution[];
};
export type VOIEPaystubWithTXVerifyReportAck = BaseReportAckWithPortfolioId & {
    constraints: VOIEWithTXVerifyReportConstraintsOut;
};
export type VOIEWithInterviewData = {
    txVerifyInterview: TxVerifyInterview[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
};
export type VOIEWithTXVerifyReportConstraints = {
    voieWithInterviewData: VOIEWithInterviewData;
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type VOIEWithTXVerifyReportConstraintsOut = {
    voieWithInterviewData: VOIEWithInterviewData;
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
};
export type VOIETXVerifyReportAccount = {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    incomeStreams?: VOIETXVerifyReportIncomeStream[];
    balance?: number;
    averageMonthlyBalance?: number;
    transactions?: ReportTransactionNewTxBased[];
    details?: AccountDetailsTxBased;
    position?: ReportAccountPosition;
    availableBalance?: number;
};
export type VOIETXVerifyReportIncomeStream = {
    id: string;
    name: string;
    status: ActiveStatus;
    confidence: number;
    cadence: CadenceDetails;
    netMonthly?: NetMonthly[];
    netAnnual?: number;
    projectedNetAnnual?: number;
    estimatedGrossAnnual?: number;
    projectedGrossAnnual?: number;
    averageMonthlyIncomeNet?: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
};
export type VOIEReportConstraints = {
    voieWithStatementData: VOIEWithStatementData;
    reportCustomFields?: ReportCustomField[];
};
export type VOIEReportConstraintsOut = {
    voieWithStatementData: VOIEWithStatementData;
    reportCustomFields?: ReportCustomField[];
};
export type VOIEWithStatementData = {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
};
export type VerifiedMicroDeposit = {
    status: MicroDepositStatus;
    statusDescription: string;
};
export type Warnings = string;
export type Webhook = string;
export type WebhookContentType = "application/json" | "application/xml";
export type WebhookData = object;
export type WebhookHeaders = object;
export type WithInsights = boolean;
export type ZipCode = string;
export interface AccountDetailsTxBased {
    interestMarginBalance?: number;
    availableCashBalance?: number;
    vestedBalance?: number;
    currentLoanBalance?: number;
    availableBalanceAmount?: number;
    marginBalance?: number;
    currentBalance?: number;
    availableBalance?: number;
}
export interface AccountOwner {
    ownerName: string;
    ownerAddress: Address;
    asOfDate?: number;
}
export interface AccountOwnerAddress {
    ownerAddress?: Address;
    type?: AddressType;
    line1?: string;
    line2?: string;
    line3?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: Country;
}
export interface AccountOwnerAddressDocument {
    taxId?: TaxId;
    taxIdCountry?: Country;
    governmentId?: GovernmentId;
}
export interface AccountOwnerEmail {
    isPrimary?: boolean;
    email?: EmailAddress;
    emailType?: AccountOwnerEmailType;
}
export interface AccountOwnerPhone {
    type?: AccountOwnerPhoneType;
    country?: PhoneCountry;
    phone?: PhoneNumber;
}
export interface AccountOwnerDetails {
    relationship?: AccountOwnerRelationshipType;
    ownerName: AccountOwnerName;
    firstName?: FirstName;
    middleName?: MiddleName;
    lastName?: LastName;
    suffix?: Suffix;
    nameClassification?: NameClassificationType;
    nameClassificationconfidencescore?: ClassificationConfidenceScore;
    addresses: AccountOwnerAddress[];
    emails: AccountOwnerEmail[];
    phones: AccountOwnerPhone[];
    documentations: AccountOwnerDocumentation[];
    identityInsights?: AccountOwnerIdentityInsights;
}
export interface Address {
    city: City;
    state: State;
    country: Country;
    postalCode: ZipCode;
    addressLine1: AddressLine1;
    addressLine2?: AddressLine2;
}
export interface AppStatus {
    partnerId: PartnerId;
    preAppId: string;
    note?: string;
    applicationId?: string;
    appName?: string;
    submittedDate: number;
    modifiedDate: number;
    status: AppRegistrationStatus;
    scopes?: string;
    institutionDetails?: AppFinancialInstitutionStatus[];
}
export interface Asset {
    assetId: string;
}
export interface BalanceAnalyticsMetrics {
    availableBalance?: number;
    availableBalanceDate?: string;
    averageDailyBalanceByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    averageDailyBalanceForTheReportTimePeriod?: number;
    averageWeekdayBalanceForTheReportTimePeriod?: number;
    countDailyNegativeBalancesByMonthForTheReportTimePeriod?: ObbDateRangeAndCount[];
    currentRunningBalance?: number;
    currentRunningBalanceDate?: string;
    dailyBalancesByWeekdayForTheReportTimePeriod?: ObbDailyBalance[];
    dailyBalancesForTheReportTimePeriod?: ObbDailyBalance[];
    historicNumberOfWeeksAverageBalanceIncreasing?: ObbNumWeeksAverageBalanceIncreasing;
    maximumDailyBalanceByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    maximumRunningBalanceForTheReportTimePeriod?: number;
    minimumDailyBalanceByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    minimumRunningBalanceForTheReportTimePeriod?: number;
}
export interface Birthday {
    year?: number;
    month?: number;
    dayOfMonth?: number;
}
export interface CashFlowActivityDepositsCredits {
    date: string;
    depositsCredits: number;
    transactionDescription: string;
}
export interface CashFlowActivityWithdrawalsDebits {
    date: string;
    transactionDescription: string;
    withdrawalsDebits: number;
}
export interface CashFlowAnalyticsMetrics {
    inflow?: CashFlowInflowAttributes;
    negativeTriggers?: CashFlowNegativeTriggers;
    outflow?: CashFlowOutflowAttributes;
    revenueByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    revenueForTheReportTimePeriod?: number;
    transactionAnalytics?: CashFlowTransactionAnalyticsAttributes;
}
export interface CashFlowCashFlowCharacteristic {
    monthlyCashFlowCharacteristics: CashFlowMonthlyCashFlowCharacteristics[];
    averageMonthlyNet: number;
    averageMonthlyNetLessTransfers: number;
    twelveMonthTotalNet?: number;
    twelveMonthTotalNetLessTransfers?: number;
    sixMonthAverageTotalCreditsLessTotalDebits?: number;
    sixMonthAverageTotalCreditsLessTotalDebitsLessTransfers?: number;
    twoMonthAverageTotalCreditsLessTotalDebits?: number;
    twoMonthAverageTotalCreditsLessTotalDebitsLessTransfers?: number;
}
export interface CashFlowCashFlowCharacteristicSummaries {
    month: number;
    totalCreditsLessTotalDebits: number;
    totalCreditsLessTotalDebitsLessTransfers: number;
    averageTransactionAmount: number;
}
export interface CashFlowCashFlowCharacteristicsSummary {
    monthlyCashFlowCharacteristicSummaries: CashFlowMonthlyCashFlowCharacteristicsSummaries[];
    averageMonthlyNet: number;
    averageMonthlyNetLessTransfers: number;
    twelveMonthTotalNet: number;
    twelveMonthTotalNetLessTransfers: number;
    sixMonthAverageTotalCreditsLessTotalDebits: number;
    sixMonthAverageTotalCreditsLessTotalDebitsLessTransfers: number;
    twoMonthAverageTotalCreditsLessTotalDebits: number;
    twoMonthAverageTotalCreditsLessTotalDebitsLessTransfers?: number;
}
export interface CashFlowCashFlowCredit {
    monthlyCashFlowCredits: CashFlowMonthlyCashFlowCredits[];
    twelveMonthCreditTotal?: number;
    twelveMonthCreditTotalLessTransfers?: number;
    sixMonthCreditTotal?: number;
    sixMonthCreditTotalLessTransfers?: number;
    twoMonthCreditTotal?: number;
    twoMonthCreditTotalLessTransfers?: number;
}
export interface CashFlowCashFlowCreditSummary {
    monthlyCashFlowCreditSummaries: CashFlowMonthlyCashFlowCreditSummaries[];
    twelveMonthCreditTotal: number;
    twelveMonthCreditTotalLessTransfers: number;
    sixMonthCreditTotal: number;
    sixMonthCreditTotalLessTransfers: number;
    twoMonthCreditTotal: number;
    twoMonthCreditTotalLessTransfers: number;
}
export interface CashFlowCashFlowDebit {
    monthlyCashFlowDebits: CashFlowMonthlycashflowDebits[];
    twelveMonthDebitTotal?: number;
    twelveMonthDebitTotalLessTransfers?: number;
    sixMonthDebitTotal?: number;
    sixMonthDebitTotalLessTransfers?: number;
    twoMonthDebitTotal?: number;
    twoMonthDebitTotalLessTransfers?: number;
}
export interface CashFlowCashFlowDebitSummary {
    monthlyCashFlowDebitSummaries: CashFlowMonthlyCashFlowDebitSummaries[];
    twelveMonthDebitTotal: number;
    twelveMonthDebitTotalLessTransfers: number;
    sixMonthDebitTotal: number;
    sixMonthDebitTotalLessTransfers: number;
    twoMonthDebitTotal: number;
    twoMonthDebitTotalLessTransfers: number;
}
export interface CashFlowCashFlowBalance {
    monthlyCashFlowBalances: CashFlowMonthlyCashFlowBalances[];
    minDailyBalance: number;
    maxDailyBalance: number;
    twelveMonthAverageDailyBalance: number;
    sixMonthAverageDailyBalance: number;
    twoMonthAverageDailyBalance: number;
    twelveMonthStandardDeviationOfDailyBalance: string;
    twoMonthStandardDeviationOfDailyBalance: string;
    numberDaysNegativeBalance: string;
    numberOfDaysPositiveBalance: string;
}
export interface CashFlowCashFlowBalanceSummary {
    monthlyCashFlowBalanceSummaries: CashFlowMonthlyCashFlowBalanceSummaries[];
    minDailyBalance: number;
    maxDailyBalance: number;
    twelveMonthAverageDailyBalance: number;
    sixMonthAverageDailyBalance: number;
    twoMonthAverageDailyBalance: number;
    twelveMonthStandardDeviationOfDailyBalance: string;
    sixMonthStandardDeviationOfDailyBalance: string;
    twoMonthStandardDeviationOfDailyBalance: string;
    numberOfDaysNegativeBalance: string;
    numberOfDaysPositiveBalance: string;
}
export interface CashFlowCashFlowCharacteristic {
    monthlyCashFlowCharacteristics: CashFlowMonthlyCashFlowCharacteristics[];
    averageMonthlyNet: number;
    averageMonthlyNetLessTransfers: number;
    twelveMonthTotalNet?: number;
    twelveMonthTotalNetLessTransfers?: number;
    sixMonthAverageTotalCreditsLessTotalDebits?: number;
    sixMonthAverageTotalCreditsLessTotalDebitsLessTransfers?: number;
    twoMonthAverageTotalCreditsLessTotalDebits?: number;
    twoMonthAverageTotalCreditsLessTotalDebitsLessTransfers?: number;
}
export interface CashFlowCashFlowCharacteristicsSummary {
    monthlyCashFlowCharacteristicSummaries: CashFlowMonthlyCashFlowCharacteristicsSummaries[];
    averageMonthlyNet: number;
    averageMonthlyNetLessTransfers: number;
    twelveMonthTotalNet: number;
    twelveMonthTotalNetLessTransfers: number;
    sixMonthAverageTotalCreditsLessTotalDebits: number;
    sixMonthAverageTotalCreditsLessTotalDebitsLessTransfers: number;
    twoMonthAverageTotalCreditsLessTotalDebits: number;
    twoMonthAverageTotalCreditsLessTotalDebitsLessTransfers?: number;
}
export interface CashFlowCashFlowCredit {
    monthlyCashFlowCredits: CashFlowMonthlyCashFlowCredits[];
    twelveMonthCreditTotal?: number;
    twelveMonthCreditTotalLessTransfers?: number;
    sixMonthCreditTotal?: number;
    sixMonthCreditTotalLessTransfers?: number;
    twoMonthCreditTotal?: number;
    twoMonthCreditTotalLessTransfers?: number;
}
export interface CashFlowCashFlowCreditSummary {
    monthlyCashFlowCreditSummaries: CashFlowMonthlyCashFlowCreditSummaries[];
    twelveMonthCreditTotal: number;
    twelveMonthCreditTotalLessTransfers: number;
    sixMonthCreditTotal: number;
    sixMonthCreditTotalLessTransfers: number;
    twoMonthCreditTotal: number;
    twoMonthCreditTotalLessTransfers: number;
}
export interface CashFlowCashFlowDebit {
    monthlyCashFlowDebits: CashFlowMonthlycashflowDebits[];
    twelveMonthDebitTotal?: number;
    twelveMonthDebitTotalLessTransfers?: number;
    sixMonthDebitTotal?: number;
    sixMonthDebitTotalLessTransfers?: number;
    twoMonthDebitTotal?: number;
    twoMonthDebitTotalLessTransfers?: number;
}
export interface CashFlowCashFlowDebitSummary {
    monthlyCashFlowDebitSummaries: CashFlowMonthlyCashFlowDebitSummaries[];
    twelveMonthDebitTotal: number;
    twelveMonthDebitTotalLessTransfers: number;
    sixMonthDebitTotal: number;
    sixMonthDebitTotalLessTransfers: number;
    twoMonthDebitTotal: number;
    twoMonthDebitTotalLessTransfers: number;
}
export interface CashFlowInflowAttributes {
    averageDepositByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    countDepositsByMonthForTheReportTimePeriod?: ObbDateRangeAndCount[];
    historicCountOfDepositTransactions?: number;
    historicSumOfDeposits?: number;
    maximumDepositByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    minimumDepositByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    sumDepositsByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
}
export interface CashFlowInsufficientFundsFees {
    countOfTransactionsForTheReportTimePeriod?: number;
    sumOfTransactionsForTheReportTimePeriod?: number;
    transactions?: InsufficientFundsTransaction[];
}
export interface CashFlowMonthlyCashFlowBalanceSummaries {
    month: number;
    minDailyBalance: number;
    maxDailyBalance: number;
    averageDailyBalance: number;
    standardDeviationOfDailyBalance: string;
    numberOfDaysNegativeBalance: string;
    numberOfDaysPositiveBalance: string;
}
export interface CashFlowMonthlyCashFlowBalances {
    month: number;
    minDailyBalance: number;
    maxDailyBalance: number;
    averageDailyBalance: number;
    standardDeviationOfDailyBalance: string;
    numberOfDaysNegativeBalance: string;
    numberOfDaysPositiveBalance: string;
}
export interface CashFlowMonthlyCashFlowCharacteristics {
    month: number;
    totalCreditsLessTotalDebits: number;
    totalCreditsLessTotalDebitsLessTransfers: number;
    averageTransactionAmount: number;
}
export interface CashFlowMonthlyCashFlowCharacteristicsSummaries {
    month: number;
    totalCreditsLessTotalDebits: number;
    totalCreditsLessTotalDebitsLessTransfers: number;
    averageTransactionAmount: number;
}
export interface CashFlowMonthlyCashFlowCreditSummaries {
    month: number;
    numberOfCredits: string;
    totalCreditsAmount: number;
    largestCredit: number;
    numberOfCreditsLessTransfers: string;
    totalCreditsAmountLessTransfers: number;
    averageCreditAmount: number;
    estimatedNumberOfLoanDeposits: string;
    estimatedLoanDepositAmount: number;
}
export interface CashFlowMonthlyCashFlowCredits {
    month: number;
    numberOfCredits: string;
    totalCreditsAmount: number;
    largestCredit: number;
    numberOfCreditsLessTransfers: string;
    totalCreditsAmountLessTransfers: number;
    averageCreditAmount: number;
    estimatedNumberOfLoanDeposits: string;
    estimatedLoanDepositAmount: number;
}
export interface CashFlowMonthlycashflowDebits {
    month: number;
    numberOfDebits: string;
    totalDebitsAmount: number;
    largestDebit: number;
    numberOfDebitsLessTransfers: string;
    totalDebitsAmountLessTransfers: number;
    averageDebitAmount: number;
}
export interface CashFlowNegativeTriggers {
    insufficientFundFees?: CashFlowInsufficientFundsFees;
}
export interface CashFlowNumWeeksZeros {
    historicNumberOfWeeksZeroTransactions: number;
    historicNumberOfWeeksWithDataAvailable: number;
    historicWeeksWithZeroTransactions: ObbWeekOfYear[];
}
export interface CashFlowOutflowAttributes {
    averageWithdrawalByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    countWithdrawalsByMonthForTheReportTimePeriod?: ObbDateRangeAndCount[];
    historicCountOfWithdrawalTransactions?: number;
    historicSumOfWithdrawals?: number;
    maximumWithdrawalByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    minimumWithdrawalByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    sumWithdrawalsByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
}
export interface CashFlowPossibleLoanDeposits {
    institutions: CashFlowPossibleLoanDepositsInstitutions[];
}
export interface CashFlowPossibleLoanDepositsAccount {
    id: AccountId;
    accountNumber: string;
    accountPaymentNumber: string;
    accountPaymentAddress: string;
    accountFuturePayoffAmount?: number;
    accountFuturePayoffDate?: string;
    groupDetail?: LoanPaymentDetailsGroup[];
    loanDetail?: LoanPaymentDetailsLoan[];
}
export interface CashFlowPossibleLoanDepositsInstitutions {
    id: string;
    name: string;
    urlHomeApp: string;
    accounts: CashFlowPossibleLoanDepositsAccount[];
}
export interface CashFlowReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
    cashFlowBalanceSummary?: CashFlowCashFlowBalanceSummary;
    cashFlowCreditSummary?: CashFlowCashFlowCreditSummary;
    cashFlowDebitSummary?: CashFlowCashFlowDebitSummary;
    cashFlowCharacteristicsSummary?: CashFlowCashFlowCharacteristicsSummary;
    possibleLoanDeposits?: CashFlowPossibleLoanDeposits[];
}
export interface CashFlowReportAccount {
    id: number;
    ownerName: string;
    ownerAddress: string;
    name: string;
    number: string;
    type: string;
    aggregationStatusCode: number;
    currentBalance: number;
    availableBalance: number;
    balanceDate: number;
    transactions: ReportTransaction[];
    cashFlowBalance?: CashFlowCashFlowBalance;
    cashFlowCredit?: CashFlowCashFlowCredit;
    cashFlowDebit?: CashFlowCashFlowDebit;
    cashFlowCharacteristic?: CashFlowCashFlowCharacteristic;
}
export interface CashFlowReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: CashFlowReportConstraintsOut;
}
export interface CashFlowReportConstraints {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface CashFlowReportConstraintsOut {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface CashFlowTransactionAnalyticsAttributes {
    activityDepositsCreditsForTheReportTimePeriod?: CashFlowActivityDepositsCredits[];
    activityWithdrawalsDebitsForTheReportTimePeriod?: CashFlowActivityWithdrawalsDebits[];
    averageTransactionValueByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    historicWeeksWithZeroTransactions?: CashFlowNumWeeksZeros;
    lastTransactionDate?: {
        items: {
            date: string;
            depositsCredits?: number;
            withdrawalsDebits?: number;
            zeroAmountTransaction?: number;
            transactionDescription: string;
        }[];
    };
    netCashFlowByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    netCashFlowForTheReportTimePeriod?: number;
}
export interface CashFlowTransactionAnalyticsAttributesV1 {
    activityDepositsCreditsForTheReportTimePeriod?: CashFlowActivityDepositsCredits[];
    activityWithdrawalsDebitsForTheReportTimePeriod?: CashFlowActivityWithdrawalsDebits[];
    averageTransactionValueByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    historicWeeksWithZeroTransactions?: CashFlowNumWeeksZeros;
    lastTransactionDate?: {
        items: {
            date: string;
            depositsCredits?: number;
            withdrawalsDebits?: number;
            zeroAmountTransaction?: number;
            transactionDescription: string;
        }[];
    };
    netCashFlowByMonthForTheReportTimePeriod?: ObbDateRangeAndAmount[];
    netCashFlowForTheReportTimePeriod?: number;
}
export interface CashFlowV1 {
    cashFlowBalanceSummary?: CashFlowCashFlowBalanceSummary;
    cashFlowCreditSummary?: CashFlowCashFlowCreditSummary;
    cashFlowDebitSummary?: CashFlowCashFlowDebitSummary;
    cashFlowCharacteristicsSummary?: CashFlowCashFlowCharacteristicsSummary;
    possibleLoanDeposits?: CashFlowPossibleLoanDeposits;
}
export interface Categories {
    ATM Fee?: any;
    Advertising?: any;
    "Air Travel"?: any;
    "Alcohol & Bars"?: any;
    Allowance?: any;
    Amusement?: any;
    Arts?: any;
    "Auto & Transport"?: any;
    "Auto Insurance"?: any;
    "Auto Payment"?: any;
    "Baby Supplies"?: any;
    "Babysitter & Day Care"?: any;
    "Bank Fee"?: any;
    "Bills & Utilities"?: any;
    Bonus?: any;
    Books?: any;
    "Books & Supplies"?: any;
    "Business Services"?: any;
    Buy?: any;
    "Cash & ATM"?: any;
    Charity?: any;
    Check?: any;
    "Child Support"?: any;
    Clothing?: any;
    "Coffee Shops"?: any;
    "Credit Card Payment"?: any;
    Dentist?: any;
    Deposit?: any;
    "Dividend & Cap Gains"?: any;
    Doctor?: any;
    Education?: any;
    "Electronics & Software"?: any;
    Entertainment?: any;
    "Eye Care"?: any;
    "Fast Food"?: any;
    "Federal Tax"?: any;
    "Fees & Charges"?: any;
    "Finance Charge"?: any;
    Financial?: any;
    "Financial Advisor"?: any;
    "Food & Dining"?: any;
    Furnishings?: any;
    "Gas & Fuel"?: any;
    Gift?: any;
    "Gifts & Donations"?: any;
    Groceries?: any;
    Gym?: any;
    Hair?: any;
    "Health & Fitness"?: any;
    "Health Insurance"?: any;
    Hobbies?: any;
    Home?: any;
    "Home Improvement"?: any;
    "Home Insurance"?: any;
    "Home Phone"?: any;
    "Home Services"?: any;
    "Home Supplies"?: any;
    Hotel?: any;
    Income?: any;
    "Interest Income"?: any;
    Internet?: any;
    Investments?: any;
    Kids?: any;
    "Kids Activities"?: any;
    "Late Fee"?: any;
    Laundry?: any;
    "Lawn & Garden"?: any;
    Legal?: any;
    "Life Insurance"?: any;
    "Loan Fees and Charges"?: any;
    "Loan Insurance"?: any;
    "Loan Interest"?: any;
    "Loan Payment"?: any;
    "Loan Principal"?: any;
    Loans?: any;
    "Local Tax"?: any;
    "Low Balance"?: any;
    "Mobile Phone"?: any;
    "Mortgage & Rent"?: any;
    "Movies & DVDs"?: any;
    Music?: any;
    "Newspapers & Magazines"?: any;
    "Office Supplies"?: any;
    Parking?: any;
    Paycheck?: any;
    "Personal Care"?: any;
    "Pet Food & Supplies"?: any;
    "Pet Grooming"?: any;
    Pets?: any;
    Pharmacy?: any;
    Printing?: any;
    "Property Tax"?: any;
    "Public Transportation"?: any;
    Reimbursement?: any;
    "Rental Car & Taxi"?: any;
    Restaurants?: any;
    "Sales Tax"?: any;
    Sell?: any;
    "Services & Parts"?: any;
    "Service Fee"?: any;
    Shipping?: any;
    Shopping?: any;
    "Spa & Massage"?: any;
    "Sporting Goods"?: any;
    Sports?: any;
    "State Tax"?: any;
    "Streaming Services"?: any;
    "Student Loan"?: any;
    Taxes?: any;
    Television?: any;
    Toys?: any;
    "Trade Commissions"?: any;
    Transfer?: any;
    "Transfer for Cash Spending"?: any;
    Travel?: any;
    Tuition?: any;
    Uncategorized?: any;
    Utilities?: any;
    Vacation?: any;
    Veterinary?: any;
    "Internet / Broadband Charges"?: any;
}
export interface Categorization {
    normalizedPayeeName: string;
    category: Categories;
    city?: City;
    state?: State;
    postalCode?: ZipCode;
    country: Country;
    bestRepresentation?: string;
}
export interface CertifiedInstitution {
    name: string;
    id: number;
    transAgg: boolean;
    ach: boolean;
    stateAgg: boolean;
    voi: boolean;
    voa: boolean;
    aha: boolean;
    availBalance: boolean;
    accountOwner: boolean;
    loanPaymentDetails: boolean;
    studentLoanData: boolean;
    rssd?: number;
    childInstitutions?: ChildInstitution[];
}
export interface CertifiedInstitutions {
    found: number;
    displaying: number;
    moreAvailable: boolean;
    requestedDate: number;
    institutions: CertifiedInstitution[];
}
export interface ChildInstitution {
    rssd: number;
    parentRSSD: number;
    name: string;
    institutionId: number;
}
export interface City {
    city: string;
}
export interface ClassificationConfidenceScore {
    nameClassificationconfidencescore: number;
}
export interface ConnectEmailParameters {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    customerId: CustomerId;
    consumerId: ConsumerId;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    institutionSettings?: InstitutionSettings;
    email: EmailOptions;
    experience?: Experience;
    singleUseUrl?: boolean;
    fromDate?: number;
    reportCustomFields?: ReportCustomField[];
    optionalConsumerInfo?: ConsumerInfo;
}
export interface ConnectEmailUrl {
    link: ConnectLink;
    emailConfig: EmailOptions;
}
export interface ConnectJointBorrowerEmailParameters {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    borrowers: Borrowers;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    institutionSettings?: InstitutionSettings;
    email: EmailOptions;
    experience?: Experience;
    fromDate?: number;
    reportCustomFields?: ReportCustomField[];
    singleUseUrl?: boolean;
}
export interface ConnectJointBorrowerParameters {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    borrowers: Borrowers;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    institutionSettings?: InstitutionSettings;
    experience?: Experience;
    fromDate?: number;
    reportCustomFields?: ReportCustomField[];
    singleUseUrl?: boolean;
}
export interface ConnectParameters {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    customerId: CustomerId;
    consumerId?: ConsumerId;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    optionalConsumerInfo?: ConsumerInfo;
    singleUseUrl?: boolean;
    experience?: Experience;
    institutionSettings?: InstitutionSettings;
    fromDate?: number;
    reportCustomFields?: ReportCustomField[];
    isWebView?: boolean;
}
export interface ConnectUrl {
    link: ConnectLink;
}
export interface Consumer {
    id: ConsumerId;
    firstName: FirstName;
    lastName: LastName;
    customerId: number;
    address: Address;
    city: City;
    state: State;
    zip: ZipCode;
    phone: PhoneNumber;
    ssn: SocialSecurityNumber;
    birthday: Birthday;
    email: EmailAddress;
    createdDate: number;
    suffix?: Suffix;
}
export interface ConsumerInfo {
    ssn: SocialSecurityNumberNoHyphens;
    dob?: ConsumerDateOfBirth;
}
export interface ConsumerUpdate {
    firstName?: FirstName;
    lastName?: LastName;
    address?: Address;
    city?: City;
    state?: State;
    zip?: ZipCode;
    phone?: PhoneNumber;
    ssn?: SocialSecurityNumber;
    birthday?: Birthday;
    email?: EmailAddress;
    suffix?: Suffix;
}
export interface CreatedConsumer {
    id: ConsumerId;
    createdDate: number;
    customerId: number;
}
export interface CreatedCustomer {
    id: CustomerId;
    username: CustomerUsername;
    createdDate: number;
}
export interface CreatedTestTxPushTransaction {
    id: string;
    createdDate: number;
}
export interface Customer {
    id: CustomerId;
    username: CustomerUsername;
    firstName?: FirstName;
    lastName?: LastName;
    type: CustomerType;
    createdDate: string;
    lastModifiedDate?: string;
}
export interface CustomerAccount {
    id: AccountId;
    number?: string;
    accountNumberDisplay: AccountNumberDisplay;
    realAccountNumberLast4?: AccountNumberLast4;
    name: Name;
    accountNickname?: string;
    balance?: number;
    type: AccountType;
    aggregationStatusCode?: AggregationStatusCode;
    status: AggregationStatus;
    customerId: CustomerId;
    institutionId: InstitutionId;
    balanceDate?: number;
    aggregationSuccessDate?: number;
    aggregationAttemptDate?: number;
    createdDate: number;
    lastUpdatedDate?: number;
    marketSegment?: CustomerAccountMarketSegment;
    currency: Currency;
    lastTransactionDate?: number;
    oldestTransactionDate?: number;
    institutionLoginId: NumericInstitutionLoginId;
    detail?: CustomerAccountDetail;
    position?: CustomerAccountPosition[];
    displayPosition?: DisplayPosition;
    parentAccount?: AccountId;
}
export interface CustomerAccountDetail {
    dateAsOf?: number;
    availableBalanceAmount?: number;
    periodStartDate?: number;
    periodEndDate?: number;
    periodInterestRate?: number;
    periodDepositAmount?: number;
    periodInterestAmount?: number;
    interestYtdAmount?: number;
    interestPriorYtdAmount?: number;
    maturityDate?: number;
    interestRate?: string;
    creditAvailableAmount?: number;
    creditMaxAmount?: number;
    cashAdvanceAvailableAmount?: number;
    cashAdvanceMaxAmount?: number;
    cashAdvanceBalance?: number;
    cashAdvanceInterestRate?: number;
    currentBalance?: number;
    paymentMinAmount?: number;
    paymentDueDate?: number;
    previousBalance?: number;
    statementStartDate?: number;
    statementEndDate?: number;
    statementPurchaseAmount?: number;
    statementFinanceAmount?: number;
    statementCreditAmount?: number;
    rewardEarnedBalance?: number;
    pastDueAmount?: number;
    lastPaymentAmount?: number;
    lastPaymentDate?: number;
    statementCloseBalance?: number;
    termOfMl?: string;
    mlHolderName?: string;
    description?: string;
    lateFeeAmount?: number;
    payoffAmount?: number;
    payoffAmountDate?: number;
    originalMaturityDate?: number;
    principalBalance?: number;
    escrowBalance?: number;
    interestPeriod?: string;
    initialMlAmount?: number;
    initialMlDate?: number;
    nextPaymentPrincipalAmount?: number;
    nextPaymentInterestAmount?: number;
    nextPayment?: number;
    nextPaymentDate?: number;
    lastPaymentDueDate?: number;
    lastPaymentReceiveDate?: number;
    lastPaymentPrincipalAmount?: number;
    lastPaymentInterestAmount?: number;
    lastPaymentEscrowAmount?: number;
    lastPaymentLastFeeAmount?: number;
    lastPaymentLateCharge?: number;
    ytdPrincipalPaid?: number;
    ytdInterestPaid?: number;
    ytdInsurancePaid?: number;
    ytdTaxPaid?: number;
    autoPayEnrolled?: boolean;
    marginAllowed?: boolean;
    cashAccountAllowed?: boolean;
    collateral?: string;
    currentSchool?: string;
    firstPaymentDate?: number;
    firstMortgage?: boolean;
    loanPaymentFreq?: string;
    originalSchool?: string;
    recurringPaymentAmount?: number;
    lender?: string;
    endingBalanceAmount?: number;
    loanTermType?: string;
    paymentsMade?: number;
    balloonAmount?: number;
    projectedInterest?: number;
    interestPaidLtd?: number;
    interestRateType?: string;
    loanPaymentType?: string;
    repaymentPlan?: string;
    paymentsRemaining?: number;
    marginBalance?: number;
    shortBalance?: number;
    availableCashBalance?: number;
    maturityValueAmount?: number;
    vestedBalance?: number;
    empMatchAmount?: number;
    empPretaxContribAmount?: number;
    empPretaxContribAmountYtd?: number;
    contribTotalYtd?: number;
    cashBalanceAmount?: number;
    preTaxAmount?: number;
    afterTaxAmount?: number;
    matchAmount?: number;
    profitSharingAmount?: number;
    rolloverAmount?: number;
    otherVestAmount?: number;
    otherNonvestAmount?: number;
    currentLoanBalance?: number;
    loanRate?: number;
    buyPower?: number;
    rolloverLtd?: number;
    loanAwardId?: string;
    originalInterestRate?: number;
    guarantor?: string;
    owner?: string;
    interestSubsidyType?: string;
    interestBalance?: number;
    remainingTermOfMl?: number;
    initialInterestRate?: number;
    feesBalance?: number;
    loanYtdInterestPaid?: number;
    loanYtdFeesPaid?: number;
    loanYtdPrincipalPaid?: number;
    loanStatus?: string;
    loanStatusStartDate?: number;
    loanStatusEndDate?: number;
    weightedInterestRate?: number;
    repaymentPlanStartDate?: number;
    repaymentPlanEndDate?: number;
    expectedPayoffDate?: number;
    outOfSchoolDate?: number;
    convertToRepayment?: number;
    daysDelinquent?: number;
    totalPrincipalPaid?: number;
    totalInterestPaid?: number;
    totalAmountPaid?: number;
}
export interface CustomerAccountPosition {
    id: number;
    description?: string;
    symbol?: string;
    units?: number;
    currentPrice?: number;
    securityName?: string;
    transactionType?: string;
    marketValue?: number;
    changePercent?: number;
    dailyChange?: number;
    costBasis?: number;
    holdType?: string;
    invSecurityType?: string;
    status?: string;
    currentPriceDate?: number;
    securityType?: string;
    mfType?: string;
    posType?: string;
    totalGLDollar?: number;
    totalGLPercent?: number;
    optionStrikePrice?: number;
    optionType?: "PUT" | "CALL";
    optionSharesPerContract?: number;
    optionExpireDate?: string;
    fiAssetClass?: string;
    assetClass?: string;
    currencyRate?: number;
    securityId?: string;
    securityIdType?: SecurityIdType;
    costBasisPerShare?: number;
    subAccountType?: string;
    securityCurrency?: string;
    todayGLDollar?: number;
    todayGLPercent?: number;
}
export interface CustomerAccounts {
    accounts: CustomerAccount[];
}
export interface CustomerAccountsSimple {
    accounts: CustomerAccountSimple[];
}
export interface CustomerType {
    type: "active" | "testing" | "";
}
export interface CustomerUpdate {
    firstName?: FirstName;
    lastName?: LastName;
}
export interface CustomerWithAppData {
    id: CustomerId;
    username: CustomerUsername;
    firstName?: FirstName;
    lastName?: LastName;
    type: CustomerType;
    createdDate: string;
    lastModifiedDate?: string;
    applicationId: ApplicationId;
    applicationName: ApplicationName;
}
export interface Customers {
    found: number;
    displaying: number;
    moreAvailable: boolean;
    customers: Customer[];
}
export interface DateAsOf {
    dateAsOf: number;
}
export interface DateTimeWithZone {
    dateTimeWithZone: string;
}
export interface DecimalNumber {
    decimalNumber: number;
}
export interface Deduction {
    name?: string;
    description?: string;
    amountCurrent?: number;
    amountYTD?: number;
    type?: "Federal tax" | "State tax" | "Local tax" | "Social security tax" | "Medicare tax" | "SUI SDI VPDI tax" | "Retirement deductions" | "Benefit deductions" | "Garnishment deductions" | "Other deductions";
}
export interface DirectDeposit {
    amountCurrent?: number;
    accountLastFour?: string;
}
export interface DirectDeposits {
    accountTypeCode?: "Checking" | "Savings" | "Loan";
    amount: number;
    accountLastFour?: string;
    routingNumber?: string;
}
export interface DirectPayStatements {
    payrollPayHistoryId: string;
    lastPayPeriodIndicator: boolean;
    mainPayStatementFields: MainPayStatementFields;
    earnings: Earnings[];
    deductions?: Deduction[];
    directDeposits?: DirectDeposit[];
}
export interface DisplayPosition {
    displayPosition: number;
}
export interface DisplayingResults {
    displaying: number;
}
export interface Earnings {
    name?: string;
    type: "base" | "bonus" | "overtime" | "commission" | "tips" | "other";
    rate?: number;
    amount: number;
    amountYTD?: number;
}
export interface EmailAddress {
    emailAddress: string;
}
export interface EmailDomainCreationDate {
    emailDomainCreationDate: string;
}
export interface EmailFirstSeenDays {
    emailFirstSeenDays: number;
}
export interface EmailOptions {
    to: string;
    from?: string;
    supportPhone?: string;
    subject?: string;
    firstName?: string;
    institutionName?: string;
    institutionAddress?: string;
    signature?: string[];
}
export interface EmailToName {
    emailToName: "not-found" | "match" | "no-match";
}
export interface EmailValid {
    isEmailValid: boolean;
}
export interface EmpInfo {
    payrollDataRetrievalId: string;
    employerNames: string[];
    reportId?: string;
    payrollData?: PayrollData;
}
export interface EmpInfoOut {
    payrollDataRetrievalId: string;
    employerNames: string[];
    reportId?: string;
}
export interface Employee {
    name?: string;
}
export interface Employer {
    name?: string;
}
export interface ErrorMessage {
    code: object;
    status?: string;
    title?: string;
    level?: string;
    message?: string;
    user_message?: string;
    assetId?: string;
    accountId?: string;
}
export interface ExcludeEmpInfo {
    excludeEmpInfo: boolean;
}
export interface ExpectedPayoffDate {
    expectedPayoffDate: number;
}
export interface Experience {
    experience: string;
}
export interface ExtractDeductions {
    extractDeductions: boolean;
}
export interface ExtractDirectDeposit {
    extractDirectDeposit: boolean;
}
export interface ExtractEarnings {
    extractEarnings: boolean;
}
export interface FirstName {
    firstName: string;
}
export interface FirstPaymentDate {
    firstPaymentDate: number;
}
export interface FixConnectParameters {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    customerId: CustomerId;
    institutionLoginId: InstitutionLoginId;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    experience?: Experience;
    singleUseUrl?: boolean;
    isWebView?: boolean;
}
export interface FoundResults {
    found: number;
}
export interface GovernmentId {
    governmentId: GovernmentId;
}
export interface GseEnabled {
    gseEnabled: boolean;
}
export interface IdentityNetworkScore {
    identityNetworkScore: number;
}
export interface IdentityRiskScore {
    identityRiskScore: number;
}
export interface IncludePending {
    includePending: boolean;
}
export interface IncomeStreamConfidenceMinimum {
    incomeStreamConfidenceMinimum: number;
}
export interface InitialMlDate {
    initialMlDate: number;
}
export interface InitiateMicroAmountDepositsRequest {
    institutionLoginId?: InstitutionLoginId;
    receiver: Receiver;
    callbackUrl?: MicroDepositCallbackUrl;
}
export interface InitiatedMicroDeposit {
    accountId: AccountId;
    status: string;
    depositCount: number;
    statusDescription: string;
}
export interface Institution {
    id: number;
    name: InstitutionName;
    transAgg: boolean;
    ach: boolean;
    stateAgg: boolean;
    voi: boolean;
    voa: boolean;
    aha: boolean;
    availBalance: boolean;
    accountOwner: boolean;
    studentLoanData: boolean;
    loanPaymentDetails: boolean;
    accountTypeDescription?: string;
    phone?: PhoneNumber;
    urlHomeApp?: string;
    urlLogonApp?: string;
    oauthEnabled: boolean;
    urlForgotPassword?: string;
    urlOnlineRegistration?: string;
    class?: string;
    specialText?: string;
    timeZone?: string;
    specialInstructions?: string[];
    specialInstutionsTitle?: string;
    address?: InstitutionAddress;
    currency: Currency;
    email?: EmailAddress;
    status: string;
    newInstitutionId?: number;
    branding?: Branding;
    oauthInstitutionId?: number;
}
export interface InstitutionAccountOwner {
    accountOwner: boolean;
}
export interface InstitutionAch {
    ach: boolean;
}
export interface InstitutionAddress {
    city?: City;
    state?: State;
    country?: Country;
    postalCode?: ZipCode;
    addressLine1?: AddressLine1;
    addressLine2?: AddressLine2;
}
export interface InstitutionAha {
    aha: boolean;
}
export interface InstitutionAvailableBalance {
    availBalance: boolean;
}
export interface InstitutionId {
    institutionId: string;
}
export interface InstitutionLoginId {
    institutionLoginId: string;
}
export interface InstitutionName {
    name: InstitutionName;
}
export interface InstitutionSettings {
    institutionSettings: object;
}
export interface InstitutionStateAgg {
    stateAgg: boolean;
}
export interface InstitutionTransAgg {
    transAgg: boolean;
}
export interface InstitutionVoa {
    voa: boolean;
}
export interface InstitutionVoi {
    voi: boolean;
}
export interface InstitutionWrapper {
    institution: Institution;
}
export interface Institutions {
    found: number;
    displaying: number;
    moreAvailable: boolean;
    createdDate: number;
    institutions: Institution[];
}
export interface InsufficientFundsTransaction {
    amount: number;
    description: string;
    memo?: string;
    postedDate: string;
    transactionId: number;
}
export interface InvestmentTransactionTypes {
    investmentTransactionType: "cancel" | "purchaseToClose" | "purchaseToCover" | "contribution" | "optionExercise" | "optionExpiration" | "fee" | "soldToClose" | "soldToOpen" | "split" | "transfer" | "returnOfCapital" | "income" | "purchased" | "sold" | "dividendReinvest" | "dividend" | "reinvestOfIncome" | "interest" | "deposit" | "otherInfo" | "tax";
}
export interface IpAddressDistance {
    ipAddressDistance: number;
}
export interface IpGeolocationCountryCode {
    ipGeolocationCountryCode: string;
}
export interface IpGeolocationSubdivision {
    ipGeolocationSubdivision: string;
}
export interface IpLastSeenDays {
    ipLastSeenDays: number;
}
export interface IpPhoneDistance {
    ipPhoneDistance: number;
}
export interface IpRisk {
    ipRisk: boolean;
}
export interface IpRiskScore {
    ipRiskScore: number;
}
export interface IsWebView {
    isWebView: boolean;
}
export interface LastName {
    lastName: LastName;
}
export interface LastPaymentDate {
    lastPaymentDate: number;
}
export interface LastPaymentDueDate {
    lastPaymentDueDate: number;
}
export interface LastPaymentReceiveDate {
    lastPaymentReceiveDate: number;
}
export interface LatestPayDate {
    latestPayDate: number;
}
export interface LengthOfReport {
    lengthOfReport: number;
}
export interface LiteConnectParameters {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    customerId: CustomerId;
    institutionId: number;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    experience?: Experience;
    singleUseUrl?: boolean;
    isWebView?: boolean;
}
export interface LoanPaymentDetailCertification {
    loanPaymentDetails: boolean;
}
export interface LoanPaymentDetails {
    loanNumber: string;
    loanPaymentNumber: string;
    loanPaymentAddress: string;
    accountDetail?: LoanPaymentDetailsAccount;
}
export interface LoanPaymentDetailsAccount {
    accountId: AccountId;
    accountNumber: string;
    accountPaymentNumber: string;
    accountPaymentAddress: string;
    accountFuturePayoffAmount?: number;
    accountFuturePayoffDate?: string;
    groupDetail?: LoanPaymentDetailsGroup[];
    loanDetail?: LoanPaymentDetailsLoan[];
}
export interface LoanPaymentDetailsGroup {
    accountId: AccountId;
    groupNumber: string;
    groupPaymentNumber: string;
    groupPaymentAddress: string;
    groupFuturePayoffAmount?: number;
    groupFuturePayoffDate?: string;
    groupLoanDetail: LoanPaymentDetailsLoan[];
}
export interface LoanPaymentDetailsLoan {
    accountId: AccountId;
    loanNumber: string;
    loanPaymentNumber: string;
    loanPaymentAddress: string;
    loanFuturePayoffAmount?: number;
    loanFuturePayoffDate?: string;
}
export interface LoanStatusEndDate {
    loanStatusEndDate: number;
}
export interface LoanStatusStartDate {
    loanStatusStartDate: number;
}
export interface MainPayStatementFields {
    payDate: number;
    startDate?: number;
    endDate?: number;
    payPeriodHours?: number;
    payFrequency?: PayFrequency;
    payType?: "Salary" | "Hourly" | "Daily";
    grossPayAmount: number;
    grossPayAmountYTD?: number;
    netPayAmount?: number;
    netPayAmountYTD?: number;
}
export interface MarketSegment {
    marketSegment: MarketSegment;
}
export interface MaturityDate {
    maturityDate: number;
}
export interface MiddleName {
    middleName: MiddleName;
}
export interface MicroDepositCallbackUrl {
    microDepositCallbackUrl: MicroDepositCallbackUrl;
}
export interface MicroDepositCount {
    depositCount: number;
}
export interface MicroDepositDetails {
    status: MicroDepositStatus;
    statusDescription: string;
    creationDate?: string;
    routingNumber?: RoutingNumber;
    accountNumberLast4?: AccountNumberLast4;
}
export interface MicroDepositInitiation {
    institutionLoginId?: InstitutionLoginId;
    receiver: Receiver;
    callbackUrl?: MicroDepositCallbackUrl;
}
export interface MicroDepositStatus {
    status: MicroDepositStatus;
}
export interface MicroDepositStatusDescription {
    statusDescription: MicroDepositStatusDescription;
}
export interface MicroDepositVerification {
    amounts: DecimalNumber[];
}
export interface MicroDepositVerificationError {
    status: MicroDepositStatus;
    statusDescription: string;
}
export interface MicroEntryVerifyRequestParameter {
    partnerId: PartnerId;
    customerId: CustomerId;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    experience?: Experience;
    accountId: AccountId;
}
export interface MonthlyIncome {
    estimatedMonthlyBasePay?: number;
    estimatedMonthlyOvertimePay?: number;
    estimatedMonthlyBonusPay?: number;
    estimatedMonthlyTotalPay: number;
    estimatedMonthlyCommissionPay?: number;
}
export interface MoreResultsAvailable {
    moreAvailable: boolean;
}
export interface Name {
    name: Name;
}
export interface NameClassificationType {
    nameClassificationType: NameClassificationType;
}
export interface NetMonthly {
    month: number;
    net: number;
}
export interface NewConsumer {
    firstName: FirstName;
    lastName: LastName;
    address: Address;
    city: City;
    state: State;
    zip: ZipCode;
    phone: PhoneNumber;
    ssn: SocialSecurityNumber;
    birthday: Birthday;
    email?: EmailAddress;
    suffix?: Suffix;
}
export interface NewCustomer {
    username: CustomerUsername;
    firstName?: FirstName;
    lastName?: LastName;
    applicationId?: ApplicationId;
    phone?: PhoneNumber;
    email?: EmailAddress;
}
export interface NextPaymentDate {
    nextPaymentDate: number;
}
export interface NoZoneDateTime {
    noZoneDateTime: string;
}
export interface NumericAccountId {
    numericAccountId: number;
}
export interface NumericCustomerId {
    numericCustomerId: number;
}
export interface NumericInstitutionId {
    numericInstitutionId: number;
}
export interface NumericInstitutionLoginId {
    numericInstitutionLoginId: number;
}
export interface NumericPreAppId {
    numericPreAppId: number;
}
export interface ObbAccountDetails {
    accountNumberDisplay?: string;
    accountOwner?: ObbAccountOwner;
    aggregationAttemptDate?: string;
    aggregationStatusCode?: number;
    aggregationSuccessDate?: string;
    currency?: string;
    currentBalance?: number;
    id: number;
    institution: ObbInstitution;
    institutionLoginId: number;
    name?: string;
    realAccountNumberLast4?: string;
    status?: string;
    type?: string;
}
export interface ObbAccountOwner {
    address: string;
    name: string;
}
export interface ObbAnalyticsReport {
    accountResults: BalanceAnalyticsAccountResult[];
    businessId?: number;
    businessSummary?: BalanceAnalyticsBusinessSummary;
    customerId: number;
    reportHeader: ObbReportHeader;
    requesterName?: string;
    title: string;
}
export interface ObbAverageWeeklyBalance {
    amount: number;
    fromDate: string;
    toDate: string;
    week: number;
}
export interface ObbCurrentReportRequestDetails {
    reportBeginDate: string;
    reportEndDate: string;
    reportRequestDate: string;
    requestedDaysForReport: number;
    requestedReportBeginDate: string;
}
export interface ObbDailyBalance {
    date: string;
    dayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
    endingBalance: number;
}
export interface ObbDataAvailability {
    historicAvailabilityBeginDate?: string;
    historicAvailabilityEndDate?: string;
    historicAvailableDays: number;
    historicDataAvailability: string;
}
export interface ObbDateRangeAndAmount {
    amount: number;
    period: string;
    periodBeginDate: string;
    periodEndDate: string;
}
export interface ObbDateRangeAndCount {
    count: number;
    period: string;
    periodBeginDate: string;
    periodEndDate: string;
}
export interface ObbErrorMessage {
    errorCode: number;
    message: string;
}
export interface ObbInstitution {
    institutionIconUrl?: string;
    institutionId: number;
    institutionName?: string;
    institutionPrimaryColor?: string;
}
export interface ObbNumWeeksAverageBalanceIncreasing {
    historicAverageWeeklyBalances: ObbAverageWeeklyBalance[];
    historicNumberOfWeeksAverageBalanceIncreasing: number;
    historicNumberOfWeeksWithDataAvailable: number;
}
export interface ObbReportHeader {
    businessAddress?: string;
    businessCity?: string;
    businessName?: string;
    businessState?: string;
    businessZip?: string;
    referenceNumber?: string;
    reportDate: string;
    reportId: string;
}
export interface ObbWeekOfYear {
    fromDate: string;
    toDate: string;
    week: number;
}
export interface OpenDate {
    openDate: number;
}
export interface OriginalMaturityDate {
    originalMaturityDate: number;
}
export interface OutOfSchoolDate {
    outOfSchoolDate: number;
}
export interface Owner {
    name: string;
    address: string;
    city?: string;
    state?: string;
    zip?: string;
}
export interface PartnerCredentials {
    partnerId: PartnerId;
    partnerSecret: string;
}
export interface PartnerCredentialsWithNewSecret {
    partnerId: PartnerId;
    partnerSecret: string;
    newPartnerSecret: string;
}
export interface PartnerId {
    partnerId: string;
}
export interface PartnerName {
    requesterName: string;
}
export interface PayStat {
    name?: string;
    type: PayStatEarningsCategorizationType;
    description?: string;
    amountCurrent?: number;
    amountYTD?: number;
}
export interface PayStatEarningsCategorizationType {
    type: "bereavement" | "bonus" | "commission" | "holiday" | "jury duty" | "overtime" | "pension" | "pto" | "regular" | "sick" | "unknown" | "vacation" | "reimbursement" | "stock" | "benefit";
}
export interface PayStatement {
    label: "lastPayPeriod" | "lastPayPeriodMinusOne" | "lastPayPeriodMinusTwo" | "previousYearLastPayPeriod" | "previousYear2LastPayPeriod" | "earliestPayPeriod";
    statement: string;
}
export interface PayStatementData {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
}
export interface PayStatementReport {
    assetId: AssetId;
}
export interface PayStatementReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: PayStatementReportConstraints;
}
export interface PayStatementReportConstraints {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface PayStatementReportConstraintsOut {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface PayStatementsFromDate {
    payStatementsFromDate: number;
}
export interface PaymentDueDate {
    paymentDueDate: number;
}
export interface PaymentHistoryAccountSummary {
    accountNumberDisplay: string;
    financialInstitution: string;
    institutionIcon: string;
    currency: Currency;
    status: AccountStatus;
    accountName: string;
    accountOwner: {
        name: AccountOwnerName;
        address: Address;
        city?: City;
        state?: State;
        zip?: ZipCode;
    };
    accountType: AccountType;
    beginningBalance: number;
    averageMonthlyBalance: number;
    currentBalance: number;
    beginDate: string;
    endDate: string;
    totalNonSufficientFunds: number;
    daysSinceNonsufficientFunds: number;
}
export interface PaymentHistoryAnalytics {
    status: 'success';
    riskScore: number;
    transactionHistory: number;
    transactionsSummary: PaymentHistoryTransactionsSummary;
    accountSummaries: PaymentHistoryAccountSummary[];
    customerSummaryByMonths: PaymentHistoryCustomerMonthlySummary[];
}
export interface PaymentHistoryCustomerMonthlySummary {
    month: string;
    averageBalance: number;
    closingBalance: number;
    openingBalance: number;
    totalDeposits: number;
    totalWithdrawals: number;
    nonSufficientFunds: number;
    insurancePayments: number;
    taxPayments: number;
    recurringExpensePayments: number;
    missedRecurringExpensePayments: number;
    recurringLoanPayments: number;
    missedRecurringLoanPayments: number;
}
export interface PaymentHistoryReport {
    title: string;
    customerId: number;
    accountIds: number[];
    businessId?: number;
    requesterName?: string;
    reportHeader: ObbReportHeader;
    analytics: PaymentHistoryAnalytics;
}
export interface PaymentHistoryTransactionsSummary {
    totalNonSufficientFunds: number;
    averageMonthlyNonSufficientFunds: number;
    totalDeposits: number;
    averageMonthlyDeposits: number;
    totalWithdrawals: number;
    averageMonthlyWithdrawals: number;
    beginDate: string;
    endDate: string;
}
export interface PayoffAmountDate {
    payoffAmountDate: number;
}
export interface PayrollData {
    ssn: SocialSecurityNumberNoHyphens;
    dob: ConsumerDateOfBirth;
    reportId?: string;
}
export interface PayrollDataOut {
    payrollDataRetrievalId: string;
    employerNames: string[];
    reportId?: string;
}
export interface PayrollEmployeeAddress {
    address1?: string;
    city?: string;
    state?: string;
    zip?: string;
}
export interface PayrollEmployeeRecord {
    name: string;
    givenName: string;
    familyName: string;
    address?: PayrollEmployeeAddress[];
    legalEntityId?: string;
    originalHireDate?: number;
    latestHireDate?: number;
    latestPayDate?: number;
    daysSinceLastPay?: number;
    numberPayCadenceWithoutPay?: number;
    employmentEndDate?: number;
    employmentDuration?: string;
    employerAddress?: PayrollEmployerAddress[];
    employmentStatusCode: "A" | "NLE" | "L" | "O";
    employmentStatusName: "Active" | "No Longer Employed" | "Leave" | "Other";
    workLevelCode?: string;
    workLevelName?: string;
    workLevelStatus: "Temporary" | "Seasonal" | "Retired" | "Student" | "Full Time" | "Part Time" | "Unspecified";
    positionTitle?: string;
    positionDuration?: string;
}
export interface PayrollEmployerAddress {
    address1?: string;
    city?: string;
    state?: string;
    zip?: string;
}
export interface PayrollEmploymentHistoryVOE {
    asOfDate: number;
    employerName: string;
    payrollSource: string;
    employee: PayrollEmployeeRecord;
    employment: PayrollEmploymentRecord;
    income: PayrollVOEIncomeRecord;
}
export interface PayrollEmploymentHistoryVOIE {
    asOfDate: number;
    employerName: string;
    payrollSource: string;
    employee: PayrollEmployeeRecord;
    employment: PayrollEmploymentRecord;
    income: PayrollVOIEIncomeRecord;
}
export interface PayrollEmploymentRecord {
    employerName: string;
    legalEntityId?: string;
    originalHireDate?: number;
    latestHireDate?: number;
    latestPayDate?: number;
    daysSinceLastPay?: number;
    numberPayCadenceWithoutPay?: number;
    employmentEndDate?: number;
    employmentDuration?: string;
    employerAddress?: PayrollEmployerAddress[];
    employmentStatusCode: "A" | "NLE" | "L" | "O";
    employmentStatusName: "Active" | "No Longer Employed" | "Leave" | "Other";
    workLevelCode?: string;
    workLevelName?: string;
    workLevelStatus: "Temporary" | "Seasonal" | "Retired" | "Student" | "Full Time" | "Part Time" | "Unspecified";
    positionTitle?: string;
    positionDuration?: string;
}
export interface PayrollReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: PayrollReportConstraintsOut;
}
export interface PayrollReportConstraints {
    payrollData: PayrollData;
    reportCustomFields?: ReportCustomField[];
    payStatementsFromDate?: number;
    marketSegment?: MarketSegment;
    excludeEmpInfo?: ExcludeEmpInfo;
    purpose?: PurposeCode;
}
export interface PayrollReportConstraintsOut {
    payrollData: PayrollDataOut;
    reportCustomFields?: ReportCustomField[];
    payStatementsFromDate?: number;
}
export interface PayrollVOEIncomeRecord {
    payFrequency: PayFrequency;
}
export interface PayrollVOIEIncomeRecord {
    payFrequency: PayFrequency;
    payType?: "Salary" | "Hourly" | "Daily";
    basePayRate?: number;
    basePayRateUnit?: "Hourly" | "Daily" | "Weekly" | "Bi-Weekly" | "Semi-Monthly" | "Monthly" | "Quarterly" | "Semi-Annual" | "Annual" | "Every 2.6 wks" | "Every 5.2 wks" | "Other";
    oldestPayStatementAvailable?: string;
    annualIncome?: AnnualIncome[];
    monthlyIncome?: MonthlyIncome;
    directPayStatements?: DirectPayStatements[];
}
export interface PayStat {
    name?: string;
    type: PayStatEarningsCategorizationType;
    description?: string;
    amountCurrent?: number;
    amountYTD?: number;
}
export interface PayStatEarningsCategorizationType {
    type: "bereavement" | "bonus" | "commission" | "holiday" | "jury duty" | "overtime" | "pension" | "pto" | "regular" | "sick" | "unknown" | "vacation" | "reimbursement" | "stock" | "benefit";
}
export interface PayStatement {
    label: "lastPayPeriod" | "lastPayPeriodMinusOne" | "lastPayPeriodMinusTwo" | "previousYearLastPayPeriod" | "previousYear2LastPayPeriod" | "earliestPayPeriod";
    statement: string;
}
export interface PayStatementData {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
}
export interface PayStatementForVoie {
    payPeriod?: string;
    billable: boolean;
    assetId: string;
    payDate?: number;
    startDate?: number;
    endDate?: number;
    netPayCurrent?: number;
    netPayYTD?: number;
    grossPayCurrent?: number;
    grossPayYTD?: number;
    payrollProvider?: string;
    employer?: Employer;
    employee?: Employee;
    payStat: PayStat[];
    deductions?: Deduction[];
    directDeposits?: DirectDeposit[];
    institutions?: string[];
    errorCode?: number;
    errorMessage?: string;
    monthlyIncome: PaystubMonthlyIncomeRecord | PaystubTxVerifyMonthlyIncomeRecord;
}
export interface PayStatementReport {
    assetId: AssetId;
}
export interface PayStatementReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: PayStatementReportConstraints;
}
export interface PayStatementReportConstraints {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface PayStatementReportConstraintsOut {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface PayStatementsFromDate {
    payStatementsFromDate: number;
}
export interface PaymentDueDate {
    paymentDueDate: number;
}
export interface PayoffAmountDate {
    payoffAmountDate: number;
}
export interface PayrollReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: PayrollReportConstraintsOut;
}
export interface PayrollReportConstraints {
    payrollData: PayrollData;
    reportCustomFields?: ReportCustomField[];
    payStatementsFromDate?: number;
    marketSegment?: MarketSegment;
    excludeEmpInfo?: ExcludeEmpInfo;
    purpose?: PurposeCode;
}
export interface PayrollReportConstraintsOut {
    payrollData: PayrollDataOut;
    reportCustomFields?: ReportCustomField[];
    payStatementsFromDate?: number;
}
export interface PayrollVOEIncomeRecord {
    payFrequency: PayFrequency;
}
export interface PayrollVOIEIncomeRecord {
    payFrequency: PayFrequency;
    payType?: "Salary" | "Hourly" | "Daily";
    basePayRate?: number;
    basePayRateUnit?: "Hourly" | "Daily" | "Weekly" | "Bi-Weekly" | "Semi-Monthly" | "Monthly" | "Quarterly" | "Semi-Annual" | "Annual" | "Every 2.6 wks" | "Every 5.2 wks" | "Other";
    oldestPayStatementAvailable?: string;
    annualIncome?: AnnualIncome[];
    monthlyIncome?: MonthlyIncome;
    directPayStatements?: DirectPayStatements[];
}
export interface PaystubMonthlyIncomeRecord {
    estimatedMonthlyBasePay?: number;
    estimatedMonthlyOvertimePay?: number;
    estimatedMonthlyBonusPay?: number;
    estimatedMonthlyCommissionPay?: number;
}
export interface PaystubTxVerifyMonthlyIncomeRecord {
    estimatedMonthlyBasePay?: number;
    estimatedMonthlyOvertimePay?: number;
    estimatedMonthlyBonusPay?: number;
    estimatedMonthlyCommissionPay?: number;
    estimatedMonthlyOtherPay?: number;
    estimatedMonthlyTotalPay?: number;
}
export interface PeriodEndDate {
    periodEndDate: number;
}
export interface PeriodStartDate {
    periodStartDate: number;
}
export interface PhoneCarrier {
    phoneCarrier: PhoneCarrier;
}
export interface PhoneCountry {
    phoneCountry: PhoneCountry;
}
export interface PhoneEmailFirstSeenDays {
    phoneEmailFirstSeenDays: number;
}
export interface PhoneLastSeenDays {
    phoneLastSeenDays: number;
}
export interface PhoneLineType {
    phoneLineType: PhoneLineType;
}
export interface PhoneNumber {
    phoneNumber: PhoneNumber;
}
export interface PhoneToAddress {
    phoneToAddress: "match" | "postal-match" | "zip4-match" | "city-state-match" | "metro-match" | "country-match" | "no-match";
}
export interface PhoneToName {
    phoneToName: "not-found" | "match" | "no-match";
}
export interface PhoneValid {
    isPhoneValid: boolean;
}
export interface PortfolioConsumer {
    id: ConsumerId;
    firstName: FirstName;
    lastName: LastName;
    customerId: number;
    ssn: SocialSecurityNumber;
    birthday: Birthday;
    suffix?: Suffix;
}
export interface PortfolioId {
    portfolioId: PortfolioId;
}
export interface PortfolioReport {
    id: ReportId;
    portfolioId: string;
    type: ReportType;
    status: ReportStatus;
    createdDate: number;
}
export interface PortfolioSummary {
    portfolioId: string;
    reports: PortfolioReport[];
}
export interface PortfolioWithConsumerSummary extends PortfolioSummary {
    consumer: PortfolioConsumer;
}
export interface PreAppId {
    preAppId: PreAppId;
}
export interface PrequalificationReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    consolidatedAvailableBalance?: number;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
}
export interface PrequalificationReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    balance: number;
    balanceDate: number;
    availableBalance: number;
    averageMonthlyBalance?: number;
    totNumberInsufficientFundsFeeDebitTxAccount: number;
    totNumberInsufficientFundsFeeDebitTxOver6MonthsAccount?: number;
    totNumberDaysSinceMostRecentInsufficientFundsFeeDebitTxAccount: number;
    transactions?: ReportTransaction[];
    details?: AccountDetailsTxBased;
    position?: ReportAccountPosition;
    asset?: PrequalificationReportAssetSummary;
}
export interface PrequalificationReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: PrequalificationReportConstraintsOut;
}
export interface PrequalificationReportAssetSummary {
    type?: "checking" | "saving" | "moneyMarket" | "cd" | "investment";
    availableBalance?: number;
    currentBalance: number;
    twoMonthAverage: number;
    sixMonthAverage: number;
    beginningBalance: number;
}
export interface PrequalificationReportConstraints {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
}
export interface PrequalificationReportConstraintsOut {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
}
export interface PurposeCode {
    purpose: PurposeCode;
}
export interface Receiver {
    routingNumber: RoutingNumber;
    accountNumber: string;
    accountType: "checking" | "savings";
    name: string;
    memo?: string;
}
export interface RedirectUri {
    redirectUri: RedirectUri;
}
export interface RegisteredApplication {
    preAppId: number;
    status: AppRegistrationStatus;
}
export interface RepaymentPlanEndDate {
    repaymentPlanEndDate: number;
}
export interface RepaymentPlanStartDate {
    repaymentPlanStartDate: number;
}
export interface Report {
    id: ReportId;
    customerType: CustomerType;
    customerId: number;
    requestId: ReportRequestId;
    requesterName?: string;
    createdDate: number;
    title: ReportTitle;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    consolidatedAvailableBalance?: number;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
    assets?: PrequalificationReportAssetSummary;
    assetId?: AssetId;
    employmentHistory?: PayrollEmploymentHistoryVOE[];
    gseEnabled?: boolean;
    income?: ReportIncomeStreamSummary[];
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
    assetIds?: AssetId[];
    numberOfBillableAssets?: number;
    payStatements?: (VOIEPaystubWithStatementPayStatement | VOIEPaystubPayStatement)[];
}
export interface ReportAccountIds {
    accountIds: AccountId[];
}
export interface ReportAccountIdsString {
    accountIds: string;
}
export interface ReportCustomField {
    label?: string;
    value?: string;
    shown?: boolean;
}
export interface ReportCustomFields {
    reportCustomFields: ReportCustomField[];
}
export interface ReportEndDate {
    endDate: number;
}
export interface ReportId {
    id: ReportId;
}
export interface ReportIncomeEstimate {
    netAnnual: number;
    projectedNetAnnual: number;
    estimatedGrossAnnual: number;
    projectedGrossAnnual: number;
}
export interface ReportIncomeStreamSummary {
    confidenceType: EstimateInclusion;
    netMonthly: NetMonthly[];
    incomeEstimate: ReportIncomeEstimate;
}
export interface ReportInstitution {
    id: number;
    name: string;
    urlHomeApp: string;
    accounts?: ReportInstitutionAccount[];
}
export interface ReportInstitutionAccount extends CashFlowReportAccount, PrequalificationReportAccount, TransactionsReportAccount, VOAReportAccount, VOAWithIncomeReportAccount, VOETransactionsReportAccount, VOIReportAccount, VOIETXVerifyReportAccount {
}
export interface ReportRequestId {
    requestId: ReportRequestId;
}
export interface ReportStartDate {
    startDate: number;
}
export interface ReportStatus {
    status: "inProgress" | "success" | "failure";
}
export interface ReportSummary {
    id: ReportId;
    requestId: ReportRequestId;
    requesterName?: string;
    createdDate: number;
    consumerId?: ConsumerId;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
}
export interface ReportTitle {
    title: ReportTitle;
}
export interface ReportTransaction {
    id: number;
    amount: number;
    accountId: number;
    customerId: number;
    status: "active" | "pending" | "shadow";
    description: string;
    postedDate: number;
    createdDate: number;
    memo?: string;
    normalizedPayee?: string;
    institutionTransactionId?: string;
    category?: string;
    type?: string;
    securityType?: string;
    symbol?: string;
    commission?: number;
    investmentTransactionType?: InvestmentTransactionTypes;
    taxesAmount?: number;
    currencySymbol?: string;
    incomeType?: string;
    splitDenominator?: number;
    splitNumerator?: number;
    sharesPerContract?: number;
    subAccountFund?: string;
    securityId?: string;
    securityIdType?: SecurityIdType;
}
export interface ReportTransactionBase1 {
    id: number;
    amount: number;
    accountId: number;
    customerId: number;
    status: "active" | "pending" | "shadow";
    description: string;
    postedDate: number;
    createdDate: number;
    memo?: string;
}
export interface ReportTransactionBase2 {
    normalizedPayee?: string;
    institutionTransactionId?: string;
    category?: string;
    type?: string;
    securityType?: string;
    symbol?: string;
    commission?: number;
}
export interface ReportTransactionNewTxBased {
    id: number;
    amount: number;
    accountId: number;
    customerId: number;
    status: "active" | "pending" | "shadow";
    description: string;
    postedDate: number;
    createdDate: number;
    firstEffectiveDate?: number;
    effectiveDate?: number;
    optionExpireDate?: number;
    checkNum?: number;
    escrowAmount?: number;
    feeAmount?: number;
    suspenseAmount?: number;
    interestAmount?: number;
    principalAmount?: number;
    optionStrikePrice?: number;
    unitQuantity?: number;
    unitPrice?: number;
    categorization?: Categorization;
    runningBalanceAmount?: number;
    subaccountSecurityType?: string;
    commissionAmount?: number;
    ticker?: string;
    investmentTransactionType?: InvestmentTransactionTypes;
    taxesAmount?: number;
    currencySymbol?: string;
    incomeType?: string;
    splitDenominator?: number;
    splitNumerator?: number;
    sharesPerContract?: number;
    subAccountFund?: string;
    securityId?: string;
    securityIdType?: SecurityIdType;
    memo?: string;
}
export interface ReportType {
    reportType: ReportType;
}
export interface RoutingNumber {
    routingNumber: RoutingNumber;
}
export interface Rssd {
    rssd: number;
}
export interface SecurityIdType {
    securityIdType: SecurityIdType;
}
export interface ShowNsf {
    showNsf: boolean;
}
export interface SingleUseUrl {
    singleUseUrl: boolean;
}
export interface SocialSecurityNumber {
    ssn: SocialSecurityNumber;
}
export interface SocialSecurityNumberLastDigits {
    ssn: SocialSecurityNumberLastDigits;
}
export interface SocialSecurityNumberNoHyphens {
    ssn: SocialSecurityNumberNoHyphens;
}
export interface StatementData {
    accountId: NumericAccountId;
    statementIndex?: number;
}
export interface StatementEndDate {
    statementEndDate: number;
}
export interface StatementReport {
    assetId: AssetId;
}
export interface StatementReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: StatementReportConstraints;
}
export interface StatementReportConstraints {
    statementReportData: StatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface StatementReportConstraintsOut {
    statementReportData: StatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface StatementStartDate {
    statementStartDate: number;
}
export interface StatementType {
    statementType: StatementType;
}
export interface StringUnixDate {
    stringUnixDate: string;
}
export interface StudentLoanDataCertification {
    studentLoanData: boolean;
}
export interface SubscriptionId {
    subscriptionId: SubscriptionId;
}
export interface SubscriptionRecord {
    id: number;
    accountId: number;
    type: SubscriptionType;
    callbackUrl: TxPushCallbackUrl;
    signingKey: string;
}
export interface SubscriptionType {
    type: "account" | "transaction";
}
export interface Suffix {
    suffix: Suffix;
}
export interface TaxId {
    taxId: TaxId;
}
export interface TestTxPushTransaction {
    amount: number;
    description: string;
    transactionDate: number;
    status?: "active" | "pending";
    postedDate?: number;
}
export interface ThirdPartyAccessKeyData {
    customerId: CustomerId;
    partnerId: PartnerId;
    thirdPartyPartnerId: PartnerId;
    provenance?: ThirdPartyAccessProvenance;
    products: ThirdPartyAccessProduct[];
}
export interface ThirdPartyAccessKeyReceiptData {
    receipt: ThirdPartyAccessReceipt;
    proof: ThirdPartyAccessProof;
}
export interface ThirdPartyAccessPeriod {
    type: ThirdPartyAccessPeriodTypes;
    startTime: string;
    endTime: string;
}
export interface ThirdPartyAccessPeriodTypes {
    type: "timeframe";
}
export interface ThirdPartyAccessPreview {
    signature: string;
    keyId: string;
    timestamp: string;
}
export interface ThirdPartyAccessProduct {
    product: ThirdPartyAccessProductTypes;
    payorId?: string;
    maxCalls?: number;
    accountId: AccountId;
    accessPeriod: ThirdPartyAccessPeriod;
}
export interface ThirdPartyAccessProductTypes {
    product: "moneyTransferDetails" | "availableBalance" | "availableBalanceLive" | "accountOwner" | "paymentIndicator" | "paymentFeedback" | "paymentRouting";
}
export interface ThirdPartyAccessProvenance {
    clientFingerprint?: string;
    ipAddress?: string;
    token?: string;
}
export interface ThirdPartyAccessReceipt {
    profile: number;
    version: string;
    receiptId: string;
    customerId: string;
    partnerId: PartnerId;
    products: ThirdPartyAccessProduct[];
    provenance?: ThirdPartyAccessProvenance;
    timestamp: string;
}
export interface Transaction {
    id: number;
    amount: number;
    accountId: number;
    customerId: number;
    status: "active" | "pending" | "shadow";
    description: string;
    createdDate: number;
    memo?: string;
    type?: "atm" | "cash" | "check" | "credit" | "debit" | "deposit" | "directDebit" | "directDeposit" | "dividend" | "fee" | "interest" | "other" | "payment" | "pointOfSale" | "repeatPayment" | "serviceCharge" | "transfer";
    transactionDate?: number;
    postedDate?: number;
    firstEffectiveDate?: number;
    effectiveDate?: number;
    optionExpireDate?: number;
    checkNum?: number;
    escrowAmount?: number;
    feeAmount?: number;
    suspenseAmount?: number;
    interestAmount?: number;
    principalAmount?: number;
    optionStrikePrice?: number;
    unitQuantity?: number;
    unitPrice?: number;
    categorization?: Categorization;
    runningBalanceAmount?: number;
    subaccountSecurityType?: string;
    commissionAmount?: number;
    ticker?: string;
    investmentTransactionType?: InvestmentTransactionTypes;
    taxesAmount?: number;
    currencySymbol?: string;
    incomeType?: string;
    splitDenominator?: number;
    splitNumerator?: number;
    sharesPerContract?: number;
    subAccountFund?: string;
    securityId?: string;
    securityIdType?: SecurityIdType;
}
export interface TransactionCreatedDate {
    createdDate: number;
}
export interface TransactionDate {
    transactionDate: number;
}
export interface TransactionEffectiveDate {
    effectiveDate: number;
}
export interface TransactionFirstEffectiveDate {
    firstEffectiveDate: number;
}
export interface TransactionId {
    transactionId: number;
}
export interface TransactionOptionExpireDate {
    optionExpireDate: number;
}
export interface TransactionPostedDate {
    postedDate: number;
}
export interface TransactionType {
    type: "atm" | "cash" | "check" | "credit" | "debit" | "deposit" | "directDebit" | "directDeposit" | "dividend" | "fee" | "interest" | "other" | "payment" | "pointOfSale" | "repeatPayment" | "serviceCharge" | "transfer";
}
export interface Transactions {
    found: number;
    displaying: number;
    moreAvailable: boolean;
    fromDate: number;
    toDate: number;
    sort: "asc" | "desc";
    transactions: Transaction[];
}
export interface TransactionsFromDate {
    fromDate: number;
}
export interface TransactionsReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
}
export interface TransactionsReportAccount {
    id: number;
    name: string;
    number: string;
    type: AccountType;
    aggregationStatusCode: number;
    balance: number;
    balanceDate: number;
    transactions: ReportTransaction[];
}
export interface TransactionsReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: TransactionsReportConstraintsOut;
}
export interface TransactionsReportConstraints {
    accountIds?: string;
    fromDate?: number;
    reportCustomFields?: ReportCustomField[];
}
export interface TransactionsReportConstraintsOut {
    accountIds?: AccountId[];
    fromDate?: number;
    toDate?: number;
    includePending?: boolean;
    reportCustomFields?: ReportCustomField[];
}
export interface TransactionsToDate {
    toDate: number;
}
export interface TxPushCallbackUrl {
    txPushCallbackUrl: TxPushCallbackUrl;
}
export interface TxPushSubscriptionParameters {
    callbackUrl: TxPushCallbackUrl;
}
export interface TxPushSubscriptions {
    subscriptions: SubscriptionRecord[];
}
export interface Type1 {
    type: "timeframe";
    startTime: string;
    endTime: string;
}
export interface VOAIReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    netMonthly?: NetMonthly[];
    netAnnual?: number;
    projectedNetAnnual?: number;
    estimatedGrossAnnual?: number;
    projectedGrossAnnual?: number;
    averageMonthlyIncomeNet?: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
}
export interface VOAReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    consolidatedAvailableBalance?: number;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
}
export interface VOAReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    availableBalance: number;
    aggregationStatusCode: number;
    balance: number;
    balanceDate: number;
    averageMonthlyBalance?: number;
    totNumberInsufficientFundsFeeDebitTxAccount: number;
    totNumberInsufficientFundsFeeDebitTxOver2MonthsAccount?: number;
    totNumberDaysSinceMostRecentInsufficientFundsFeeDebitTxAccount: number;
    transactions?: ReportTransaction[];
    details?: AccountDetailsTxBased;
    position?: ReportAccountPosition;
    asset?: PrequalificationReportAssetSummary;
}
export interface VOAReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOAReportConstraintsOut;
}
export interface VOAReportConstraints {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOAReportConstraintsOut {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOAWithIncomeReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    consolidatedAvailableBalance?: number;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
}
export interface VOAWithIncomeReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    availableBalance: number;
    aggregationStatusCode: number;
    balance: number;
    balanceDate: number;
    averageMonthlyBalance?: number;
    totNumberInsufficientFundsFeeDebitTxAccount: number;
    totNumberInsufficientFundsFeeDebitTxOver2MonthsAccount?: number;
    totNumberDaysSinceMostRecentInsufficientFundsFeeDebitTxAccount: number;
    transactions?: ReportTransaction[];
    details?: AccountDetailsTxBased;
    position?: ReportAccountPosition;
    asset?: PrequalificationReportAssetSummary;
    incomeStreams: VOAIReportIncomeStream[];
}
export interface VOAWithIncomeReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOAWithIncomeReportConstraintsOut;
}
export interface VOAWithIncomeReportConstraints {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOAWithIncomeReportConstraintsOut {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOEPayrollReport {
    employmentHistory: PayrollEmploymentHistoryVOE[];
    gseEnabled?: boolean;
}
export interface VOETransactionsReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
}
export interface VOETransactionsReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    incomeStreams: VOETransactionsReportIncomeStream[];
}
export interface VOETransactionsReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOETransactionsReportConstraintsOut;
}
export interface VOETransactionsReportConstraints {
    reportId: ReportId;
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOETransactionsReportConstraintsOut {
    reportId: ReportId;
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOETransactionsReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    daysSinceLastTransaction: number;
    nextExpectedTransactionDate: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
}
export interface VOIReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
    income: ReportIncomeStreamSummary[];
}
export interface VOIReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    incomeStreams: VOIReportIncomeStream[];
    balance: number;
    averageMonthlyBalance: number;
    transactions: ReportTransaction[];
    availableBalance: number;
    currentBalance: number;
    beginningBalance: number;
    miscDeposits?: ReportTransaction[];
}
export interface VOIReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOIReportConstraintsOut;
}
export interface VOIReportConstraints {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIReportConstraintsOut {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    netMonthly?: NetMonthly[];
    netAnnual?: number;
    projectedNetAnnual?: number;
    estimatedGrossAnnual?: number;
    projectedGrossAnnual?: number;
    averageMonthlyIncomeNet?: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
}
export interface VOIEPayStatement {
    payPeriod?: string;
    billable: boolean;
    assetId: string;
    payDate?: number;
    startDate?: number;
    endDate?: number;
    netPayCurrent?: number;
    netPayYTD?: number;
    grossPayCurrent?: number;
    grossPayYTD?: number;
    payrollProvider?: string;
    employer?: Employer;
    employee?: Employee;
    payStat: PayStat[];
    deductions?: Deduction[];
    directDeposits?: DirectDeposit[];
    monthlyIncome: PaystubMonthlyIncomeRecord | PaystubTxVerifyMonthlyIncomeRecord;
    institutions?: string[];
    errorCode?: number;
    errorMessage?: string;
}
export interface VOIEPaystubPayStatement {
    payPeriod?: string;
    billable: boolean;
    assetId: string;
    payDate?: number;
    startDate?: number;
    endDate?: number;
    netPayCurrent?: number;
    netPayYTD?: number;
    grossPayCurrent?: number;
    grossPayYTD?: number;
    payrollProvider?: string;
    employer?: Employer;
    employee?: Employee;
    payStat: PayStat[];
    deductions?: Deduction[];
    directDeposits?: DirectDeposit[];
    monthlyIncome: PaystubTxVerifyMonthlyIncomeRecord;
    institutions?: string[];
    errorCode?: number;
    errorMessage?: string;
}
export interface VOIEPaystubReport {
    assetIds?: AssetId[];
    numberOfBillableAssets?: number;
    payStatements?: VOIEPaystubWithStatementPayStatement[];
    institutions?: ReportInstitution[];
}
export interface VOIEPaystubReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOIEWithTXVerifyReportConstraints;
}
export interface VOIEPaystubWithStatementData {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
}
export interface VOIEPaystubWithStatementPayStatement extends PayStatementForVoie {
    monthlyIncome: PaystubMonthlyIncomeRecord;
}
export interface VOIEPaystubWithTXVerifyReport {
    assetIds?: AssetId[];
    numberOfBillableAssets?: number;
    payStatements?: VOIEPaystubWithStatementPayStatement[];
    institutions?: ReportInstitution[];
}
export interface VOIEPaystubWithTXVerifyReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOIEWithTXVerifyReportConstraintsOut;
}
export interface VOIEWithInterviewData {
    txVerifyInterview: TxVerifyInterview[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
}
export interface VOIEWithTXVerifyReportConstraints {
    voieWithInterviewData: VOIEWithInterviewData;
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIEWithTXVerifyReportConstraintsOut {
    voieWithInterviewData: VOIEWithInterviewData;
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIETXVerifyReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    incomeStreams?: VOIETXVerifyReportIncomeStream[];
    balance?: number;
    averageMonthlyBalance?: number;
    transactions?: ReportTransactionNewTxBased[];
    details?: AccountDetailsTxBased;
    position?: ReportAccountPosition;
    availableBalance?: number;
}
export interface VOIETXVerifyReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    confidence: number;
    cadence: CadenceDetails;
    netMonthly?: NetMonthly[];
    netAnnual?: number;
    projectedNetAnnual?: number;
    estimatedGrossAnnual?: number;
    projectedGrossAnnual?: number;
    averageMonthlyIncomeNet?: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
}
export interface VOIEReportConstraints {
    voieWithStatementData: VOIEWithStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface VOIEReportConstraintsOut {
    voieWithStatementData: VOIEWithStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface VOIEWithStatementData {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
}
export interface VOIReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
    income: ReportIncomeStreamSummary[];
}
export interface VOIReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    incomeStreams: VOIReportIncomeStream[];
    balance: number;
    averageMonthlyBalance: number;
    transactions: ReportTransaction[];
    availableBalance: number;
    currentBalance: number;
    beginningBalance: number;
    miscDeposits?: ReportTransaction[];
}
export interface VOIReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOIReportConstraintsOut;
}
export interface VOIReportConstraints {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIReportConstraintsOut {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    netMonthly?: NetMonthly[];
    netAnnual?: number;
    projectedNetAnnual?: number;
    estimatedGrossAnnual?: number;
    projectedGrossAnnual?: number;
    averageMonthlyIncomeNet?: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
}
export interface VerifiedMicroDeposit {
    status: MicroDepositStatus;
    statusDescription: string;
}
export interface Warnings {
    warnings: string;
}
export interface Webhook {
    webhook: Webhook;
}
export interface WebhookContentType {
    webhookContentType: WebhookContentType;
}
export interface WebhookData {
    webhookData: WebhookData;
}
export interface WebhookHeaders {
    webhookHeaders: WebhookHeaders;
}
export interface WithInsights {
    withInsights: boolean;
}
export interface ZipCode {
    zip: ZipCode;
}
export interface AddressLine1 {
    addressLine1: AddressLine1;
}
export interface AddressLine2 {
    addressLine2: AddressLine2;
}
export interface AddressLine3 {
    addressLine3: AddressLine3;
}
export interface AccountOwnerName {
    ownerName: AccountOwnerName;
}
export interface AccountOwnerRelationshipType {
    relationship: AccountOwnerRelationshipType;
}
export interface CustomerAccountDetail {
    dateAsOf?: number;
    availableBalanceAmount?: number;
    periodStartDate?: number;
    periodEndDate?: number;
    periodInterestRate?: number;
    periodDepositAmount?: number;
    periodInterestAmount?: number;
    interestYtdAmount?: number;
    interestPriorYtdAmount?: number;
    maturityDate?: number;
    interestRate?: string;
    creditAvailableAmount?: number;
    creditMaxAmount?: number;
    cashAdvanceAvailableAmount?: number;
    cashAdvanceMaxAmount?: number;
    cashAdvanceBalance?: number;
    cashAdvanceInterestRate?: number;
    currentBalance?: number;
    paymentMinAmount?: number;
    paymentDueDate?: number;
    previousBalance?: number;
    statementStartDate?: number;
    statementEndDate?: number;
    statementPurchaseAmount?: number;
    statementFinanceAmount?: number;
    statementCreditAmount?: number;
    rewardEarnedBalance?: number;
    pastDueAmount?: number;
    lastPaymentAmount?: number;
    lastPaymentDate?: number;
    statementCloseBalance?: number;
    termOfMl?: string;
    mlHolderName?: string;
    description?: string;
    lateFeeAmount?: number;
    payoffAmount?: number;
    payoffAmountDate?: number;
    originalMaturityDate?: number;
    principalBalance?: number;
    escrowBalance?: number;
    interestPeriod?: string;
    initialMlAmount?: number;
    initialMlDate?: number;
    nextPaymentPrincipalAmount?: number;
    nextPaymentInterestAmount?: number;
    nextPayment?: number;
    nextPaymentDate?: number;
    lastPaymentDueDate?: number;
    lastPaymentReceiveDate?: number;
    lastPaymentPrincipalAmount?: number;
    lastPaymentInterestAmount?: number;
    lastPaymentEscrowAmount?: number;
    lastPaymentLastFeeAmount?: number;
    lastPaymentLateCharge?: number;
    ytdPrincipalPaid?: number;
    ytdInterestPaid?: number;
    ytdInsurancePaid?: number;
    ytdTaxPaid?: number;
    autoPayEnrolled?: boolean;
    marginAllowed?: boolean;
    cashAccountAllowed?: boolean;
    collateral?: string;
    currentSchool?: string;
    firstPaymentDate?: number;
    firstMortgage?: boolean;
    loanPaymentFreq?: string;
    originalSchool?: string;
    recurringPaymentAmount?: number;
    lender?: string;
    endingBalanceAmount?: number;
    loanTermType?: string;
    paymentsMade?: number;
    balloonAmount?: number;
    projectedInterest?: number;
    interestPaidLtd?: number;
    interestRateType?: string;
    loanPaymentType?: string;
    repaymentPlan?: string;
    paymentsRemaining?: number;
    marginBalance?: number;
    shortBalance?: number;
    availableCashBalance?: number;
    maturityValueAmount?: number;
    vestedBalance?: number;
    empMatchAmount?: number;
    empPretaxContribAmount?: number;
    empPretaxContribAmountYtd?: number;
    contribTotalYtd?: number;
    cashBalanceAmount?: number;
    preTaxAmount?: number;
    afterTaxAmount?: number;
    matchAmount?: number;
    profitSharingAmount?: number;
    rolloverAmount?: number;
    otherVestAmount?: number;
    otherNonvestAmount?: number;
    currentLoanBalance?: number;
    loanRate?: number;
    buyPower?: number;
    rolloverLtd?: number;
    loanAwardId?: string;
    originalInterestRate?: number;
    guarantor?: string;
    owner?: string;
    interestSubsidyType?: string;
    interestBalance?: number;
    remainingTermOfMl?: number;
    initialInterestRate?: number;
    feesBalance?: number;
    loanYtdInterestPaid?: number;
    loanYtdFeesPaid?: number;
    loanYtdPrincipalPaid?: number;
    loanStatus?: string;
    loanStatusStartDate?: number;
    loanStatusEndDate?: number;
    weightedInterestRate?: number;
    repaymentPlanStartDate?: number;
    repaymentPlanEndDate?: number;
    expectedPayoffDate?: number;
    outOfSchoolDate?: number;
    convertToRepayment?: number;
    daysDelinquent?: number;
    totalPrincipalPaid?: number;
    totalInterestPaid?: number;
    totalAmountPaid?: number;
}
export interface CustomerAccountSimple {
    id: AccountId;
    accountNumberDisplay: AccountNumberDisplay;
    name: Name;
    type: AccountType;
    aggregationStatusCode?: AggregationStatusCode;
    status: AggregationStatus;
    customerId: CustomerId;
    institutionId: InstitutionId;
    aggregationSuccessDate?: number;
    aggregationAttemptDate?: number;
    createdDate: number;
    currency: Currency;
    institutionLoginId: NumericInstitutionLoginId;
    displayPosition: DisplayPosition;
    parentAccount?: AccountId;
}
export interface CustomerAccounts {
    accounts: CustomerAccount[];
}
export interface CustomerAccountsSimple {
    accounts: CustomerAccountSimple[];
}
export interface CustomerType {
    type: "active" | "testing" | "";
}
export interface CustomerWithAppData {
    id: CustomerId;
    username: CustomerUsername;
    firstName?: FirstName;
    lastName?: LastName;
    type: CustomerType;
    createdDate: string;
    lastModifiedDate?: string;
    applicationId: ApplicationId;
    applicationName: ApplicationName;
}
export interface Customers {
    found: number;
    displaying: number;
    moreAvailable: boolean;
    customers: Customer[];
}
export interface DateAsOf {
    dateAsOf: number;
}
export interface DecimalNumber {
    decimalNumber: number;
}
export interface Deduction {
    name?: string;
    description?: string;
    amountCurrent?: number;
    amountYTD?: number;
    type?: "Federal tax" | "State tax" | "Local tax" | "Social security tax" | "Medicare tax" | "SUI SDI VPDI tax" | "Retirement deductions" | "Benefit deductions" | "Garnishment deductions" | "Other deductions";
}
export interface DirectDeposit {
    amountCurrent?: number;
    accountLastFour?: string;
}
export interface DirectDeposits {
    accountTypeCode?: "Checking" | "Savings" | "Loan";
    amount: number;
    accountLastFour?: string;
    routingNumber?: string;
}
export interface DirectPayStatements {
    payrollPayHistoryId: string;
    lastPayPeriodIndicator: boolean;
    mainPayStatementFields: MainPayStatementFields;
    earnings: Earnings[];
    deductions?: Deduction[];
    directDeposits?: DirectDeposit[];
}
export interface DisplayPosition {
    displayPosition: number;
}
export interface DisplayingResults {
    displaying: number;
}
export interface Earnings {
    name?: string;
    type: "base" | "bonus" | "overtime" | "commission" | "tips" | "other";
    rate?: number;
    amount: number;
    amountYTD?: number;
}
export interface EmailAddress {
    emailAddress: string;
}
export interface EmailDomainCreationDate {
    emailDomainCreationDate: string;
}
export interface EmailFirstSeenDays {
    emailFirstSeenDays: number;
}
export interface EmailOptions {
    to: string;
    from?: string;
    supportPhone?: string;
    subject?: string;
    firstName?: string;
    institutionName?: string;
    institutionAddress?: string;
    signature?: string[];
}
export interface EmailToName {
    emailToName: "not-found" | "match" | "no-match";
}
export interface EmailValid {
    isEmailValid: boolean;
}
export interface EmpInfo {
    payrollDataRetrievalId: string;
    employerNames: string[];
    reportId?: string;
    payrollData?: PayrollData;
}
export interface EmpInfoOut {
    payrollDataRetrievalId: string;
    employerNames: string[];
    reportId?: string;
}
export interface Employee {
    name?: string;
}
export interface Employer {
    name?: string;
}
export interface ErrorMessage {
    code: object;
    status?: string;
    title?: string;
    level?: string;
    message?: string;
    user_message?: string;
    assetId?: string;
    accountId?: string;
}
export interface ExcludeEmpInfo {
    excludeEmpInfo: boolean;
}
export interface ExpectedPayoffDate {
    expectedPayoffDate: number;
}
export interface Experience {
    experience: string;
}
export interface ExtractDeductions {
    extractDeductions: boolean;
}
export interface ExtractDirectDeposit {
    extractDirectDeposit: boolean;
}
export interface ExtractEarnings {
    extractEarnings: boolean;
}
export interface FirstName {
    firstName: FirstName;
}
export interface FirstPaymentDate {
    firstPaymentDate: number;
}
export interface FixConnectParameters {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    customerId: CustomerId;
    institutionLoginId: InstitutionLoginId;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    experience?: Experience;
    singleUseUrl?: boolean;
    isWebView?: boolean;
}
export interface FoundResults {
    found: number;
}
export interface GovernmentId {
    governmentId: GovernmentId;
}
export interface GseEnabled {
    gseEnabled: boolean;
}
export interface IdentityNetworkScore {
    identityNetworkScore: number;
}
export interface IdentityRiskScore {
    identityRiskScore: number;
}
export interface IncludePending {
    includePending: boolean;
}
export interface IncomeStreamConfidenceMinimum {
    incomeStreamConfidenceMinimum: number;
}
export interface InitialMlDate {
    initialMlDate: number;
}
export interface InitiateMicroAmountDepositsRequest {
    institutionLoginId?: InstitutionLoginId;
    receiver: Receiver;
    callbackUrl?: MicroDepositCallbackUrl;
}
export interface InitiatedMicroDeposit {
    accountId: AccountId;
    status: string;
    depositCount: number;
    statusDescription: string;
}
export interface Institution {
    id: number;
    name: InstitutionName;
    transAgg: boolean;
    ach: boolean;
    stateAgg: boolean;
    voi: boolean;
    voa: boolean;
    aha: boolean;
    availBalance: boolean;
    accountOwner: boolean;
    studentLoanData: boolean;
    loanPaymentDetails: boolean;
    accountTypeDescription?: string;
    phone?: PhoneNumber;
    urlHomeApp?: string;
    urlLogonApp?: string;
    oauthEnabled: boolean;
    urlForgotPassword?: string;
    urlOnlineRegistration?: string;
    class?: string;
    specialText?: string;
    timeZone?: string;
    specialInstructions?: string[];
    specialInstutionsTitle?: string;
    address?: InstitutionAddress;
    currency: Currency;
    email?: EmailAddress;
    status: string;
    newInstitutionId?: number;
    branding?: Branding;
    oauthInstitutionId?: number;
}
export interface InstitutionAccountOwner {
    accountOwner: boolean;
}
export interface InstitutionAch {
    ach: boolean;
}
export interface InstitutionAddress {
    city?: City;
    state?: State;
    country?: Country;
    postalCode?: ZipCode;
    addressLine1?: AddressLine1;
    addressLine2?: AddressLine2;
}
export interface InstitutionAha {
    aha: boolean;
}
export interface InstitutionAvailableBalance {
    availBalance: boolean;
}
export interface InstitutionId {
    institutionId: string;
}
export interface InstitutionLoginId {
    institutionLoginId: string;
}
export interface InstitutionName {
    name: InstitutionName;
}
export interface InstitutionSettings {
    institutionSettings: object;
}
export interface InstitutionStateAgg {
    stateAgg: boolean;
}
export interface InstitutionTransAgg {
    transAgg: boolean;
}
export interface InstitutionVoa {
    voa: boolean;
}
export interface InstitutionVoi {
    voi: boolean;
}
export interface InstitutionWrapper {
    institution: Institution;
}
export interface Institutions {
    found: number;
    displaying: number;
    moreAvailable: boolean;
    createdDate: number;
    institutions: Institution[];
}
export interface InsufficientFundsTransaction {
    amount: number;
    description: string;
    memo?: string;
    postedDate: string;
    transactionId: number;
}
export interface InvestmentTransactionTypes {
    investmentTransactionType: "cancel" | "purchaseToClose" | "purchaseToCover" | "contribution" | "optionExercise" | "optionExpiration" | "fee" | "soldToClose" | "soldToOpen" | "split" | "transfer" | "returnOfCapital" | "income" | "purchased" | "sold" | "dividendReinvest" | "dividend" | "reinvestOfIncome" | "interest" | "deposit" | "otherInfo" | "tax";
}
export interface IpAddressDistance {
    ipAddressDistance: number;
}
export interface IpGeolocationCountryCode {
    ipGeolocationCountryCode: string;
}
export interface IpGeolocationSubdivision {
    ipGeolocationSubdivision: string;
}
export interface IpLastSeenDays {
    ipLastSeenDays: number;
}
export interface IpPhoneDistance {
    ipPhoneDistance: number;
}
export interface IpRisk {
    ipRisk: boolean;
}
export interface IpRiskScore {
    ipRiskScore: number;
}
export interface IsWebView {
    isWebView: boolean;
}
export interface LastName {
    lastName: LastName;
}
export interface LastPaymentDate {
    lastPaymentDate: number;
}
export interface LastPaymentDueDate {
    lastPaymentDueDate: number;
}
export interface LastPaymentReceiveDate {
    lastPaymentReceiveDate: number;
}
export interface LatestPayDate {
    latestPayDate: number;
}
export interface LengthOfReport {
    lengthOfReport: number;
}
export interface LiteConnectParameters {
    language?: ConnectLanguage;
    partnerId: PartnerId;
    customerId: CustomerId;
    institutionId: number;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    experience?: Experience;
    singleUseUrl?: boolean;
    isWebView?: boolean;
}
export interface LoanPaymentDetailCertification {
    loanPaymentDetails: boolean;
}
export interface LoanPaymentDetails {
    loanNumber: string;
    loanPaymentNumber: string;
    loanPaymentAddress: string;
    accountDetail?: LoanPaymentDetailsAccount;
}
export interface LoanPaymentDetailsAccount {
    accountId: AccountId;
    accountNumber: string;
    accountPaymentNumber: string;
    accountPaymentAddress: string;
    accountFuturePayoffAmount?: number;
    accountFuturePayoffDate?: string;
    groupDetail?: LoanPaymentDetailsGroup[];
    loanDetail?: LoanPaymentDetailsLoan[];
}
export interface LoanPaymentDetailsGroup {
    accountId: AccountId;
    groupNumber: string;
    groupPaymentNumber: string;
    groupPaymentAddress: string;
    groupFuturePayoffAmount?: number;
    groupFuturePayoffDate?: string;
    groupLoanDetail: LoanPaymentDetailsLoan[];
}
export interface LoanPaymentDetailsLoan {
    accountId: AccountId;
    loanNumber: string;
    loanPaymentNumber: string;
    loanPaymentAddress: string;
    loanFuturePayoffAmount?: number;
    loanFuturePayoffDate?: string;
}
export interface LoanStatusEndDate {
    loanStatusEndDate: number;
}
export interface LoanStatusStartDate {
    loanStatusStartDate: number;
}
export interface MainPayStatementFields {
    payDate: number;
    startDate?: number;
    endDate?: number;
    payPeriodHours?: number;
    payFrequency?: PayFrequency;
    payType?: "Salary" | "Hourly" | "Daily";
    grossPayAmount: number;
    grossPayAmountYTD?: number;
    netPayAmount?: number;
    netPayAmountYTD?: number;
}
export interface MarketSegment {
    marketSegment: MarketSegment;
}
export interface MaturityDate {
    maturityDate: number;
}
export interface MiddleName {
    middleName: MiddleName;
}
export interface MicroDepositCallbackUrl {
    microDepositCallbackUrl: MicroDepositCallbackUrl;
}
export interface MicroDepositCount {
    depositCount: number;
}
export interface MicroDepositDetails {
    status: MicroDepositStatus;
    statusDescription: string;
    creationDate?: string;
    routingNumber?: RoutingNumber;
    accountNumberLast4?: AccountNumberLast4;
}
export interface MicroDepositInitiation {
    institutionLoginId?: InstitutionLoginId;
    receiver: Receiver;
    callbackUrl?: MicroDepositCallbackUrl;
}
export interface MicroDepositStatus {
    status: MicroDepositStatus;
}
export interface MicroDepositStatusDescription {
    statusDescription: MicroDepositStatusDescription;
}
export interface MicroDepositVerification {
    amounts: DecimalNumber[];
}
export interface MicroDepositVerificationError {
    status: MicroDepositStatus;
    statusDescription: string;
}
export interface MicroEntryVerifyRequestParameter {
    partnerId: PartnerId;
    customerId: CustomerId;
    redirectUri?: RedirectUri;
    webhook?: Webhook;
    webhookContentType?: WebhookContentType;
    webhookData?: WebhookData;
    webhookHeaders?: WebhookHeaders;
    experience?: Experience;
    accountId: AccountId;
}
export interface MonthlyIncome {
    estimatedMonthlyBasePay?: number;
    estimatedMonthlyOvertimePay?: number;
    estimatedMonthlyBonusPay?: number;
    estimatedMonthlyTotalPay: number;
    estimatedMonthlyCommissionPay?: number;
}
export interface MoreResultsAvailable {
    moreAvailable: boolean;
}
export interface Name {
    name: Name;
}
export interface NameClassificationType {
    nameClassificationType: NameClassificationType;
}
export interface NetMonthly {
    month: number;
    net: number;
}
export interface NewConsumer {
    firstName: FirstName;
    lastName: LastName;
    address: Address;
    city: City;
    state: State;
    zip: ZipCode;
    phone: PhoneNumber;
    ssn: SocialSecurityNumber;
    birthday: Birthday;
    email?: EmailAddress;
    suffix?: Suffix;
}
export interface NewCustomer {
    username: CustomerUsername;
    firstName?: FirstName;
    lastName?: LastName;
    applicationId?: ApplicationId;
    phone?: PhoneNumber;
    email?: EmailAddress;
}
export interface NextPaymentDate {
    nextPaymentDate: number;
}
export interface NoZoneDateTime {
    noZoneDateTime: string;
}
export interface NumericAccountId {
    numericAccountId: number;
}
export interface NumericCustomerId {
    numericCustomerId: number;
}
export interface NumericInstitutionId {
    numericInstitutionId: number;
}
export interface NumericInstitutionLoginId {
    numericInstitutionLoginId: number;
}
export interface NumericPreAppId {
    numericPreAppId: number;
}
export interface ObbAccountDetails {
    accountNumberDisplay?: string;
    accountOwner?: ObbAccountOwner;
    aggregationAttemptDate?: string;
    aggregationStatusCode?: number;
    aggregationSuccessDate?: string;
    currency?: string;
    currentBalance?: number;
    id: number;
    institution: ObbInstitution;
    institutionLoginId: number;
    name?: string;
    realAccountNumberLast4?: string;
    status?: string;
    type?: string;
}
export interface ObbAccountOwner {
    address: string;
    name: string;
}
export interface ObbAnalyticsReport {
    accountResults: BalanceAnalyticsAccountResult[];
    businessId?: number;
    businessSummary?: BalanceAnalyticsBusinessSummary;
    customerId: number;
    reportHeader: ObbReportHeader;
    requesterName?: string;
    title: string;
}
export interface ObbAverageWeeklyBalance {
    amount: number;
    fromDate: string;
    toDate: string;
    week: number;
}
export interface ObbCurrentReportRequestDetails {
    reportBeginDate: string;
    reportEndDate: string;
    reportRequestDate: string;
    requestedDaysForReport: number;
    requestedReportBeginDate: string;
}
export interface ObbDailyBalance {
    date: string;
    dayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
    endingBalance: number;
}
export interface ObbDataAvailability {
    historicAvailabilityBeginDate?: string;
    historicAvailabilityEndDate?: string;
    historicAvailableDays: number;
    historicDataAvailability: string;
}
export interface ObbDateRangeAndAmount {
    amount: number;
    period: string;
    periodBeginDate: string;
    periodEndDate: string;
}
export interface ObbDateRangeAndCount {
    count: number;
    period: string;
    periodBeginDate: string;
    periodEndDate: string;
}
export interface ObbErrorMessage {
    errorCode: number;
    message: string;
}
export interface ObbInstitution {
    institutionIconUrl?: string;
    institutionId: number;
    institutionName?: string;
    institutionPrimaryColor?: string;
}
export interface ObbNumWeeksAverageBalanceIncreasing {
    historicAverageWeeklyBalances: ObbAverageWeeklyBalance[];
    historicNumberOfWeeksAverageBalanceIncreasing: number;
    historicNumberOfWeeksWithDataAvailable: number;
}
export interface ObbReportHeader {
    businessAddress?: string;
    businessCity?: string;
    businessName?: string;
    businessState?: string;
    businessZip?: string;
    referenceNumber?: string;
    reportDate: string;
    reportId: string;
}
export interface ObbWeekOfYear {
    fromDate: string;
    toDate: string;
    week: number;
}
export interface OpenDate {
    openDate: number;
}
export interface OriginalMaturityDate {
    originalMaturityDate: number;
}
export interface OutOfSchoolDate {
    outOfSchoolDate: number;
}
export interface Owner {
    name: string;
    address: string;
    city?: string;
    state?: string;
    zip?: string;
}
export interface PartnerCredentials {
    partnerId: PartnerId;
    partnerSecret: string;
}
export interface PartnerCredentialsWithNewSecret {
    partnerId: PartnerId;
    partnerSecret: string;
    newPartnerSecret: string;
}
export interface PartnerId {
    partnerId: string;
}
export interface PartnerName {
    requesterName: PartnerName;
}
export interface PayStat {
    name?: string;
    type: PayStatEarningsCategorizationType;
    description?: string;
    amountCurrent?: number;
    amountYTD?: number;
}
export interface PayStatEarningsCategorizationType {
    type: "bereavement" | "bonus" | "commission" | "holiday" | "jury duty" | "overtime" | "pension" | "pto" | "regular" | "sick" | "unknown" | "vacation" | "reimbursement" | "stock" | "benefit";
}
export interface PayStatement {
    label: "lastPayPeriod" | "lastPayPeriodMinusOne" | "lastPayPeriodMinusTwo" | "previousYearLastPayPeriod" | "previousYear2LastPayPeriod" | "earliestPayPeriod";
    statement: string;
}
export interface PayStatementData {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
}
export interface PayStatementReport {
    assetId: AssetId;
}
export interface PayStatementReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: PayStatementReportConstraints;
}
export interface PayStatementReportConstraints {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface PayStatementReportConstraintsOut {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface PayStatementsFromDate {
    payStatementsFromDate: number;
}
export interface PaymentDueDate {
    paymentDueDate: number;
}
export interface PaymentHistoryAccountSummary {
    accountNumberDisplay: string;
    financialInstitution: string;
    institutionIcon: string;
    currency: Currency;
    status: AccountStatus;
    accountName: string;
    accountOwner: {
        name: AccountOwnerName;
        address: Address;
        city?: City;
        state?: State;
        zip?: ZipCode;
    };
    accountType: AccountType;
    beginningBalance: number;
    averageMonthlyBalance: number;
    currentBalance: number;
    beginDate: string;
    endDate: string;
    totalNonSufficientFunds: number;
    daysSinceNonsufficientFunds: number;
}
export interface PaymentHistoryAnalytics {
    status: 'success';
    riskScore: number;
    transactionHistory: number;
    transactionsSummary: PaymentHistoryTransactionsSummary;
    accountSummaries: PaymentHistoryAccountSummary[];
    customerSummaryByMonths: PaymentHistoryCustomerMonthlySummary[];
}
export interface PaymentHistoryCustomerMonthlySummary {
    month: string;
    averageBalance: number;
    closingBalance: number;
    openingBalance: number;
    totalDeposits: number;
    totalWithdrawals: number;
    nonSufficientFunds: number;
    insurancePayments: number;
    taxPayments: number;
    recurringExpensePayments: number;
    missedRecurringExpensePayments: number;
    recurringLoanPayments: number;
    missedRecurringLoanPayments: number;
}
export interface PaymentHistoryReport {
    title: string;
    customerId: number;
    accountIds: number[];
    businessId?: number;
    requesterName?: string;
    reportHeader: ObbReportHeader;
    analytics: PaymentHistoryAnalytics;
}
export interface PaymentHistoryTransactionsSummary {
    totalNonSufficientFunds: number;
    averageMonthlyNonSufficientFunds: number;
    totalDeposits: number;
    averageMonthlyDeposits: number;
    totalWithdrawals: number;
    averageMonthlyWithdrawals: number;
    beginDate: string;
    endDate: string;
}
export interface PayoffAmountDate {
    payoffAmountDate: number;
}
export interface PayrollData {
    ssn: SocialSecurityNumberNoHyphens;
    dob: ConsumerDateOfBirth;
    reportId?: string;
}
export interface PayrollDataOut {
    payrollDataRetrievalId: string;
    employerNames: string[];
    reportId?: string;
}
export interface PayrollEmployeeAddress {
    address1?: string;
    city?: string;
    state?: string;
    zip?: string;
}
export interface PayrollEmployeeRecord {
    name: string;
    givenName: string;
    familyName: string;
    address?: PayrollEmployeeAddress[];
    legalEntityId?: string;
    originalHireDate?: number;
    latestHireDate?: number;
    latestPayDate?: number;
    daysSinceLastPay?: number;
    numberPayCadenceWithoutPay?: number;
    employmentEndDate?: number;
    employmentDuration?: string;
    employerAddress?: PayrollEmployerAddress[];
    employmentStatusCode: "A" | "NLE" | "L" | "O";
    employmentStatusName: "Active" | "No Longer Employed" | "Leave" | "Other";
    workLevelCode?: string;
    workLevelName?: string;
    workLevelStatus: "Temporary" | "Seasonal" | "Retired" | "Student" | "Full Time" | "Part Time" | "Unspecified";
    positionTitle?: string;
    positionDuration?: string;
}
export interface PayrollEmployerAddress {
    address1?: string;
    city?: string;
    state?: string;
    zip?: string;
}
export interface PayrollEmploymentHistoryVOE {
    asOfDate: number;
    employerName: string;
    payrollSource: string;
    employee: PayrollEmployeeRecord;
    employment: PayrollEmploymentRecord;
    income: PayrollVOEIncomeRecord;
}
export interface PayrollEmploymentHistoryVOIE {
    asOfDate: number;
    employerName: string;
    payrollSource: string;
    employee: PayrollEmployeeRecord;
    employment: PayrollEmploymentRecord;
    income: PayrollVOIEIncomeRecord;
}
export interface PayrollEmploymentRecord {
    employerName: string;
    legalEntityId?: string;
    originalHireDate?: number;
    latestHireDate?: number;
    latestPayDate?: number;
    daysSinceLastPay?: number;
    numberPayCadenceWithoutPay?: number;
    employmentEndDate?: number;
    employmentDuration?: string;
    employerAddress?: PayrollEmployerAddress[];
    employmentStatusCode: "A" | "NLE" | "L" | "O";
    employmentStatusName: "Active" | "No Longer Employed" | "Leave" | "Other";
    workLevelCode?: string;
    workLevelName?: string;
    workLevelStatus: "Temporary" | "Seasonal" | "Retired" | "Student" | "Full Time" | "Part Time" | "Unspecified";
    positionTitle?: string;
    positionDuration?: string;
}
export interface PayrollReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: PayrollReportConstraintsOut;
}
export interface PayrollReportConstraints {
    payrollData: PayrollData;
    reportCustomFields?: ReportCustomField[];
    payStatementsFromDate?: number;
    marketSegment?: MarketSegment;
    excludeEmpInfo?: ExcludeEmpInfo;
    purpose?: PurposeCode;
}
export interface PayrollReportConstraintsOut {
    payrollData: PayrollDataOut;
    reportCustomFields?: ReportCustomField[];
    payStatementsFromDate?: number;
}
export interface PayrollVOEIncomeRecord {
    payFrequency: PayFrequency;
}
export interface PayrollVOIEIncomeRecord {
    payFrequency: PayFrequency;
    payType?: "Salary" | "Hourly" | "Daily";
    basePayRate?: number;
    basePayRateUnit?: "Hourly" | "Daily" | "Weekly" | "Bi-Weekly" | "Semi-Monthly" | "Monthly" | "Quarterly" | "Semi-Annual" | "Annual" | "Every 2.6 wks" | "Every 5.2 wks" | "Other";
    oldestPayStatementAvailable?: string;
    annualIncome?: AnnualIncome[];
    monthlyIncome?: MonthlyIncome;
    directPayStatements?: DirectPayStatements[];
}
export interface PayStat {
    name?: string;
    type: PayStatEarningsCategorizationType;
    description?: string;
    amountCurrent?: number;
    amountYTD?: number;
}
export interface PayStatEarningsCategorizationType {
    type: "bereavement" | "bonus" | "commission" | "holiday" | "jury duty" | "overtime" | "pension" | "pto" | "regular" | "sick" | "unknown" | "vacation" | "reimbursement" | "stock" | "benefit";
}
export interface PayStatement {
    label: "lastPayPeriod" | "lastPayPeriodMinusOne" | "lastPayPeriodMinusTwo" | "previousYearLastPayPeriod" | "previousYear2LastPayPeriod" | "earliestPayPeriod";
    statement: string;
}
export interface PayStatementData {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
}
export interface PayStatementReport {
    assetId: AssetId;
}
export interface PayStatementReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: PayStatementReportConstraints;
}
export interface PayStatementReportConstraints {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface PayStatementReportConstraintsOut {
    paystatementReport: PayStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface PayStatementsFromDate {
    payStatementsFromDate: number;
}
export interface PaystubMonthlyIncomeRecord {
    estimatedMonthlyBasePay?: number;
    estimatedMonthlyOvertimePay?: number;
    estimatedMonthlyBonusPay?: number;
    estimatedMonthlyCommissionPay?: number;
}
export interface PaystubTxVerifyMonthlyIncomeRecord {
    estimatedMonthlyBasePay?: number;
    estimatedMonthlyOvertimePay?: number;
    estimatedMonthlyBonusPay?: number;
    estimatedMonthlyCommissionPay?: number;
    estimatedMonthlyOtherPay?: number;
    estimatedMonthlyTotalPay?: number;
}
export interface PeriodEndDate {
    periodEndDate: number;
}
export interface PeriodStartDate {
    periodStartDate: number;
}
export interface PhoneCarrier {
    phoneCarrier: PhoneCarrier;
}
export interface PhoneCountry {
    phoneCountry: PhoneCountry;
}
export interface PhoneEmailFirstSeenDays {
    phoneEmailFirstSeenDays: number;
}
export interface PhoneLastSeenDays {
    phoneLastSeenDays: number;
}
export interface PhoneLineType {
    phoneLineType: PhoneLineType;
}
export interface PhoneNumber {
    phoneNumber: PhoneNumber;
}
export interface PhoneToAddress {
    phoneToAddress: "match" | "postal-match" | "zip4-match" | "city-state-match" | "metro-match" | "country-match" | "no-match";
}
export interface PhoneToName {
    phoneToName: "not-found" | "match" | "no-match";
}
export interface PhoneValid {
    isPhoneValid: boolean;
}
export interface PortfolioConsumer {
    id: ConsumerId;
    firstName: FirstName;
    lastName: LastName;
    customerId: number;
    ssn: SocialSecurityNumber;
    birthday: Birthday;
    suffix?: Suffix;
}
export interface PortfolioId {
    portfolioId: PortfolioId;
}
export interface PortfolioReport {
    id: ReportId;
    portfolioId: string;
    type: ReportType;
    status: ReportStatus;
    createdDate: number;
}
export interface PortfolioSummary {
    portfolioId: string;
    reports: PortfolioReport[];
}
export interface PortfolioWithConsumerSummary extends PortfolioSummary {
    consumer: PortfolioConsumer;
}
export interface PreAppId {
    preAppId: PreAppId;
}
export interface PrequalificationReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    consolidatedAvailableBalance?: number;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
}
export interface PrequalificationReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    balance: number;
    balanceDate: number;
    availableBalance: number;
    averageMonthlyBalance?: number;
    totNumberInsufficientFundsFeeDebitTxAccount: number;
    totNumberInsufficientFundsFeeDebitTxOver6MonthsAccount?: number;
    totNumberDaysSinceMostRecentInsufficientFundsFeeDebitTxAccount: number;
    transactions?: ReportTransaction[];
    details?: AccountDetailsTxBased;
    position?: ReportAccountPosition;
    asset?: PrequalificationReportAssetSummary;
}
export interface PrequalificationReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: PrequalificationReportConstraintsOut;
}
export interface PrequalificationReportAssetSummary {
    type?: "checking" | "saving" | "moneyMarket" | "cd" | "investment";
    availableBalance?: number;
    currentBalance: number;
    twoMonthAverage: number;
    sixMonthAverage: number;
    beginningBalance: number;
}
export interface PrequalificationReportConstraints {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
}
export interface PrequalificationReportConstraintsOut {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
}
export interface PurposeCode {
    purpose: PurposeCode;
}
export interface Receiver {
    routingNumber: RoutingNumber;
    accountNumber: string;
    accountType: "checking" | "savings";
    name: string;
    memo?: string;
}
export interface RedirectUri {
    redirectUri: RedirectUri;
}
export interface RegisteredApplication {
    preAppId: number;
    status: AppRegistrationStatus;
}
export interface RepaymentPlanEndDate {
    repaymentPlanEndDate: number;
}
export interface RepaymentPlanStartDate {
    repaymentPlanStartDate: number;
}
export interface Report {
    id: ReportId;
    customerType: CustomerType;
    customerId: number;
    requestId: ReportRequestId;
    requesterName?: string;
    createdDate: number;
    title: ReportTitle;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    consolidatedAvailableBalance?: number;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
    income?: ReportIncomeStreamSummary[];
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
    assetIds?: AssetId[];
    numberOfBillableAssets?: number;
    payStatements?: (VOIEPaystubWithStatementPayStatement | VOIEPaystubPayStatement)[];
    employmentHistory?: PayrollEmploymentHistoryVOE[];
    gseEnabled?: boolean;
    assetId?: AssetId;
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    toDate?: number;
    includePending?: boolean;
}
export interface ReportAccountIds {
    accountIds: AccountId[];
}
export interface ReportAccountIdsString {
    accountIds: string;
}
export interface ReportCustomField {
    label?: string;
    value?: string;
    shown?: boolean;
}
export interface ReportCustomFields {
    reportCustomFields: ReportCustomField[];
}
export interface ReportEndDate {
    endDate: number;
}
export interface ReportId {
    id: ReportId;
}
export interface ReportIncomeEstimate {
    netAnnual: number;
    projectedNetAnnual: number;
    estimatedGrossAnnual: number;
    projectedGrossAnnual: number;
}
export interface ReportIncomeStreamSummary {
    confidenceType: EstimateInclusion;
    netMonthly: NetMonthly[];
    incomeEstimate: ReportIncomeEstimate;
}
export interface ReportInstitution {
    id: number;
    name: string;
    urlHomeApp: string;
    accounts?: ReportInstitutionAccount[];
}
export interface ReportInstitutionAccount extends CashFlowReportAccount, PrequalificationReportAccount, TransactionsReportAccount, VOAReportAccount, VOAWithIncomeReportAccount, VOETransactionsReportAccount, VOIReportAccount, VOIETXVerifyReportAccount {
}
export interface ReportRequestId {
    requestId: ReportRequestId;
}
export interface ReportStartDate {
    startDate: number;
}
export interface ReportStatus {
    status: "inProgress" | "success" | "failure";
}
export interface ReportSummary {
    id: ReportId;
    requestId: ReportRequestId;
    requesterName?: string;
    createdDate: number;
    consumerId?: ConsumerId;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
}
export interface ReportTitle {
    title: ReportTitle;
}
export interface ReportTransaction {
    id: number;
    amount: number;
    accountId: number;
    customerId: number;
    status: "active" | "pending" | "shadow";
    description: string;
    postedDate: number;
    createdDate: number;
    memo?: string;
    normalizedPayee?: string;
    institutionTransactionId?: string;
    category?: string;
    type?: "atm" | "cash" | "check" | "credit" | "debit" | "deposit" | "directDebit" | "directDeposit" | "dividend" | "fee" | "interest" | "other" | "payment" | "pointOfSale" | "repeatPayment" | "serviceCharge" | "transfer";
    transactionDate?: number;
    firstEffectiveDate?: number;
    effectiveDate?: number;
    optionExpireDate?: number;
    checkNum?: number;
    escrowAmount?: number;
    feeAmount?: number;
    suspenseAmount?: number;
    interestAmount?: number;
    principalAmount?: number;
    optionStrikePrice?: number;
    unitQuantity?: number;
    unitPrice?: number;
    categorization?: Categorization;
    runningBalanceAmount?: number;
    subaccountSecurityType?: string;
    commissionAmount?: number;
    ticker?: string;
    investmentTransactionType?: InvestmentTransactionTypes;
    taxesAmount?: number;
    currencySymbol?: string;
    incomeType?: string;
    splitDenominator?: number;
    splitNumerator?: number;
    sharesPerContract?: number;
    subAccountFund?: string;
    securityId?: string;
    securityIdType?: SecurityIdType;
}
export interface ReportTransactionBase1 {
    id: number;
    amount: number;
    accountId: number;
    customerId: number;
    status: "active" | "pending" | "shadow";
    description: string;
    postedDate: number;
    createdDate: number;
    memo?: string;
}
export interface ReportTransactionBase2 {
    normalizedPayee?: string;
    institutionTransactionId?: string;
    category?: string;
    type?: "atm" | "cash" | "check" | "credit" | "debit" | "deposit" | "directDebit" | "directDeposit" | "dividend" | "fee" | "interest" | "other" | "payment" | "pointOfSale" | "repeatPayment" | "serviceCharge" | "transfer";
    securityType?: string;
    symbol?: string;
    commission?: number;
}
export interface ReportTransactionNewTxBased {
    id: number;
    amount: number;
    accountId: number;
    customerId: number;
    status: "active" | "pending" | "shadow";
    description: string;
    postedDate: number;
    createdDate: number;
    firstEffectiveDate?: number;
    effectiveDate?: number;
    optionExpireDate?: number;
    checkNum?: number;
    escrowAmount?: number;
    feeAmount?: number;
    suspenseAmount?: number;
    interestAmount?: number;
    principalAmount?: number;
    optionStrikePrice?: number;
    unitQuantity?: number;
    unitPrice?: number;
    categorization?: Categorization;
    runningBalanceAmount?: number;
    subaccountSecurityType?: string;
    commissionAmount?: number;
    ticker?: string;
    investmentTransactionType?: InvestmentTransactionTypes;
    taxesAmount?: number;
    currencySymbol?: string;
    incomeType?: string;
    splitDenominator?: number;
    splitNumerator?: number;
    sharesPerContract?: number;
    subAccountFund?: string;
    securityId?: string;
    securityIdType?: SecurityIdType;
    memo?: string;
}
export interface ReportType {
    reportType: ReportType;
}
export interface RoutingNumber {
    routingNumber: RoutingNumber;
}
export interface Rssd {
    rssd: number;
}
export interface SecurityIdType {
    securityIdType: SecurityIdType;
}
export interface ShowNsf {
    showNsf: boolean;
}
export interface SingleUseUrl {
    singleUseUrl: boolean;
}
export interface SocialSecurityNumber {
    ssn: SocialSecurityNumber;
}
export interface SocialSecurityNumberLastDigits {
    ssn: SocialSecurityNumberLastDigits;
}
export interface SocialSecurityNumberNoHyphens {
    ssn: SocialSecurityNumberNoHyphens;
}
export interface State {
    state: State;
}
export interface StatementData {
    accountId: NumericAccountId;
    statementIndex?: number;
}
export interface StatementEndDate {
    statementEndDate: number;
}
export interface StatementReport {
    assetId: AssetId;
}
export interface StatementReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: StatementReportConstraints;
}
export interface StatementReportConstraints {
    statementReportData: StatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface StatementReportConstraintsOut {
    statementReportData: StatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface StatementStartDate {
    statementStartDate: number;
}
export interface StatementType {
    statementType: StatementType;
}
export interface StringUnixDate {
    stringUnixDate: string;
}
export interface StudentLoanDataCertification {
    studentLoanData: boolean;
}
export interface SubscriptionId {
    subscriptionId: SubscriptionId;
}
export interface SubscriptionRecord {
    id: number;
    accountId: number;
    type: SubscriptionType;
    callbackUrl: TxPushCallbackUrl;
    signingKey: string;
}
export interface SubscriptionType {
    type: "account" | "transaction";
}
export interface Suffix {
    suffix: Suffix;
}
export interface TaxId {
    taxId: TaxId;
}
export interface TestTxPushTransaction {
    amount: number;
    description: string;
    transactionDate: number;
    status?: "active" | "pending";
    postedDate?: number;
}
export interface ThirdPartyAccessKeyData {
    customerId: CustomerId;
    partnerId: PartnerId;
    thirdPartyPartnerId: PartnerId;
    provenance?: ThirdPartyAccessProvenance;
    products: ThirdPartyAccessProduct[];
}
export interface ThirdPartyAccessKeyReceiptData {
    receipt: ThirdPartyAccessReceipt;
    proof: ThirdPartyAccessProof;
}
export interface ThirdPartyAccessPeriod {
    type: ThirdPartyAccessPeriodTypes;
    startTime: string;
    endTime: string;
}
export interface ThirdPartyAccessPeriodTypes {
    type: "timeframe";
}
export interface ThirdPartyAccessPreview {
    signature: string;
    keyId: string;
    timestamp: string;
}
export interface ThirdPartyAccessProduct {
    product: ThirdPartyAccessProductTypes;
    payorId?: string;
    maxCalls?: number;
    accountId: AccountId;
    accessPeriod: ThirdPartyAccessPeriod;
}
export interface ThirdPartyAccessProductTypes {
    product: "moneyTransferDetails" | "availableBalance" | "availableBalanceLive" | "accountOwner" | "paymentIndicator" | "paymentFeedback" | "paymentRouting";
}
export interface ThirdPartyAccessProvenance {
    clientFingerprint?: string;
    ipAddress?: string;
    token?: string;
}
export interface ThirdPartyAccessReceipt {
    profile: number;
    version: string;
    receiptId: string;
    customerId: string;
    partnerId: PartnerId;
    products: ThirdPartyAccessProduct[];
    provenance?: ThirdPartyAccessProvenance;
    timestamp: string;
}
export interface Transaction {
    id: number;
    amount: number;
    accountId: number;
    customerId: number;
    status: "active" | "pending" | "shadow";
    description: string;
    createdDate: number;
    memo?: string;
    type?: "atm" | "cash" | "check" | "credit" | "debit" | "deposit" | "directDebit" | "directDeposit" | "dividend" | "fee" | "interest" | "other" | "payment" | "pointOfSale" | "repeatPayment" | "serviceCharge" | "transfer";
    transactionDate?: number;
    postedDate?: number;
    firstEffectiveDate?: number;
    effectiveDate?: number;
    optionExpireDate?: number;
    checkNum?: number;
    escrowAmount?: number;
    feeAmount?: number;
    suspenseAmount?: number;
    interestAmount?: number;
    principalAmount?: number;
    optionStrikePrice?: number;
    unitQuantity?: number;
    unitPrice?: number;
    categorization?: Categorization;
    runningBalanceAmount?: number;
    subaccountSecurityType?: string;
    commissionAmount?: number;
    ticker?: string;
    investmentTransactionType?: InvestmentTransactionTypes;
    taxesAmount?: number;
    currencySymbol?: string;
    incomeType?: string;
    splitDenominator?: number;
    splitNumerator?: number;
    sharesPerContract?: number;
    subAccountFund?: string;
    securityId?: string;
    securityIdType?: SecurityIdType;
}
export interface TransactionCreatedDate {
    createdDate: number;
}
export interface TransactionDate {
    transactionDate: number;
}
export interface TransactionEffectiveDate {
    effectiveDate: number;
}
export interface TransactionFirstEffectiveDate {
    firstEffectiveDate: number;
}
export interface TransactionId {
    transactionId: number;
}
export interface TransactionOptionExpireDate {
    optionExpireDate: number;
}
export interface TransactionPostedDate {
    postedDate: number;
}
export interface TransactionType {
    type: "atm" | "cash" | "check" | "credit" | "debit" | "deposit" | "directDebit" | "directDeposit" | "dividend" | "fee" | "interest" | "other" | "payment" | "pointOfSale" | "repeatPayment" | "serviceCharge" | "transfer";
}
export interface Transactions {
    found: number;
    displaying: number;
    moreAvailable: boolean;
    fromDate: number;
    toDate: number;
    sort: "asc" | "desc";
    transactions: Transaction[];
}
export interface TransactionsFromDate {
    fromDate: number;
}
export interface TransactionsReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
}
export interface TransactionsReportAccount {
    id: number;
    name: string;
    number: string;
    type: AccountType;
    aggregationStatusCode: number;
    balance: number;
    balanceDate: number;
    transactions: ReportTransaction[];
}
export interface TransactionsReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: TransactionsReportConstraintsOut;
}
export interface TransactionsReportConstraints {
    accountIds?: string;
    fromDate?: number;
    reportCustomFields?: ReportCustomField[];
}
export interface TransactionsReportConstraintsOut {
    accountIds?: AccountId[];
    fromDate?: number;
    toDate?: number;
    includePending?: boolean;
    reportCustomFields?: ReportCustomField[];
}
export interface TransactionsToDate {
    toDate: number;
}
export interface TxPushCallbackUrl {
    txPushCallbackUrl: TxPushCallbackUrl;
}
export interface TxPushSubscriptionParameters {
    callbackUrl: TxPushCallbackUrl;
}
export interface TxPushSubscriptions {
    subscriptions: SubscriptionRecord[];
}
export interface Type1 {
    type: "timeframe";
    startTime: string;
    endTime: string;
}
export interface VOAIReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    netMonthly?: NetMonthly[];
    netAnnual?: number;
    projectedNetAnnual?: number;
    estimatedGrossAnnual?: number;
    projectedGrossAnnual?: number;
    averageMonthlyIncomeNet?: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
}
export interface VOAReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    consolidatedAvailableBalance?: number;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
}
export interface VOAReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    availableBalance: number;
    aggregationStatusCode: number;
    balance: number;
    balanceDate: number;
    averageMonthlyBalance?: number;
    totNumberInsufficientFundsFeeDebitTxAccount: number;
    totNumberInsufficientFundsFeeDebitTxOver2MonthsAccount?: number;
    totNumberDaysSinceMostRecentInsufficientFundsFeeDebitTxAccount: number;
    transactions?: ReportTransaction[];
    details?: AccountDetailsTxBased;
    position?: ReportAccountPosition;
    asset?: PrequalificationReportAssetSummary;
}
export interface VOAReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOAReportConstraintsOut;
}
export interface VOAReportConstraints {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOAReportConstraintsOut {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOAWithIncomeReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    consolidatedAvailableBalance?: number;
    institutions?: ReportInstitution[];
    assets?: PrequalificationReportAssetSummary;
}
export interface VOAWithIncomeReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    availableBalance: number;
    aggregationStatusCode: number;
    balance: number;
    balanceDate: number;
    averageMonthlyBalance?: number;
    totNumberInsufficientFundsFeeDebitTxAccount: number;
    totNumberInsufficientFundsFeeDebitTxOver2MonthsAccount?: number;
    totNumberDaysSinceMostRecentInsufficientFundsFeeDebitTxAccount: number;
    transactions?: ReportTransaction[];
    details?: AccountDetailsTxBased;
    position?: ReportAccountPosition;
    asset?: PrequalificationReportAssetSummary;
    incomeStreams: VOAIReportIncomeStream[];
}
export interface VOAWithIncomeReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOAWithIncomeReportConstraintsOut;
}
export interface VOAWithIncomeReportConstraints {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOAWithIncomeReportConstraintsOut {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    showNsf?: boolean;
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOEPayrollReport {
    employmentHistory: PayrollEmploymentHistoryVOE[];
    gseEnabled?: boolean;
}
export interface VOETransactionsReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
}
export interface VOETransactionsReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    incomeStreams: VOETransactionsReportIncomeStream[];
}
export interface VOETransactionsReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOETransactionsReportConstraintsOut;
}
export interface VOETransactionsReportConstraints {
    reportId: ReportId;
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOETransactionsReportConstraintsOut {
    reportId: ReportId;
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOETransactionsReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    daysSinceLastTransaction: number;
    nextExpectedTransactionDate: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
}
export interface VOIReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
    income: ReportIncomeStreamSummary[];
}
export interface VOIReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    incomeStreams: VOIReportIncomeStream[];
    balance: number;
    averageMonthlyBalance: number;
    transactions: ReportTransaction[];
    availableBalance: number;
    currentBalance: number;
    beginningBalance: number;
    miscDeposits?: ReportTransaction[];
}
export interface VOIReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOIReportConstraintsOut;
}
export interface VOIReportConstraints {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIReportConstraintsOut {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    netMonthly?: NetMonthly[];
    netAnnual?: number;
    projectedNetAnnual?: number;
    estimatedGrossAnnual?: number;
    projectedGrossAnnual?: number;
    averageMonthlyIncomeNet?: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
}
export interface VOIEPayStatement {
    payPeriod?: string;
    billable: boolean;
    assetId: string;
    payDate?: number;
    startDate?: number;
    endDate?: number;
    netPayCurrent?: number;
    netPayYTD?: number;
    grossPayCurrent?: number;
    grossPayYTD?: number;
    payrollProvider?: string;
    employer?: Employer;
    employee?: Employee;
    payStat: PayStat[];
    deductions?: Deduction[];
    directDeposits?: DirectDeposit[];
    monthlyIncome: PaystubMonthlyIncomeRecord | PaystubTxVerifyMonthlyIncomeRecord;
    institutions?: string[];
    errorCode?: number;
    errorMessage?: string;
}
export interface VOIEPaystubPayStatement {
    payPeriod?: string;
    billable: boolean;
    assetId: string;
    payDate?: number;
    startDate?: number;
    endDate?: number;
    netPayCurrent?: number;
    netPayYTD?: number;
    grossPayCurrent?: number;
    grossPayYTD?: number;
    payrollProvider?: string;
    employer?: Employer;
    employee?: Employee;
    payStat: PayStat[];
    deductions?: Deduction[];
    directDeposits?: DirectDeposit[];
    monthlyIncome: PaystubTxVerifyMonthlyIncomeRecord;
    institutions?: string[];
    errorCode?: number;
    errorMessage?: string;
}
export interface VOIEPaystubReport {
    assetIds?: AssetId[];
    numberOfBillableAssets?: number;
    payStatements?: VOIEPaystubWithStatementPayStatement[];
    institutions?: ReportInstitution[];
}
export interface VOIEPaystubReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOIEWithTXVerifyReportConstraints;
}
export interface VOIEPaystubWithStatementData {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
}
export interface VOIEPaystubWithStatementPayStatement extends PayStatementForVoie {
    monthlyIncome: PaystubMonthlyIncomeRecord;
}
export interface VOIEPaystubWithTXVerifyReport {
    assetIds?: AssetId[];
    numberOfBillableAssets?: number;
    payStatements?: VOIEPaystubWithStatementPayStatement[];
    institutions?: ReportInstitution[];
}
export interface VOIEPaystubWithTXVerifyReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOIEWithTXVerifyReportConstraintsOut;
}
export interface VOIEWithInterviewData {
    txVerifyInterview: TxVerifyInterview[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
}
export interface VOIEWithTXVerifyReportConstraints {
    voieWithInterviewData: VOIEWithInterviewData;
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIEWithTXVerifyReportConstraintsOut {
    voieWithInterviewData: VOIEWithInterviewData;
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIETXVerifyReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    incomeStreams?: VOIETXVerifyReportIncomeStream[];
    balance?: number;
    averageMonthlyBalance?: number;
    transactions?: ReportTransactionNewTxBased[];
    details?: AccountDetailsTxBased;
    position?: ReportAccountPosition;
    availableBalance?: number;
}
export interface VOIETXVerifyReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    confidence: number;
    cadence: CadenceDetails;
    netMonthly?: NetMonthly[];
    netAnnual?: number;
    projectedNetAnnual?: number;
    estimatedGrossAnnual?: number;
    projectedGrossAnnual?: number;
    averageMonthlyIncomeNet?: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
}
export interface VOIEReportConstraints {
    voieWithStatementData: VOIEWithStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface VOIEReportConstraintsOut {
    voieWithStatementData: VOIEWithStatementData;
    reportCustomFields?: ReportCustomField[];
}
export interface VOIEWithStatementData {
    assetIds: AssetId[];
    extractEarnings?: boolean;
    extractDeductions?: boolean;
    extractDirectDeposit?: boolean;
}
export interface VOIReport {
    startDate?: number;
    endDate?: number;
    days?: number;
    seasoned?: boolean;
    institutions?: ReportInstitution[];
    income: ReportIncomeStreamSummary[];
}
export interface VOIReportAccount {
    id: number;
    number: string;
    ownerName?: string;
    ownerAddress?: string;
    name: string;
    type: string;
    aggregationStatusCode: number;
    incomeStreams: VOIReportIncomeStream[];
    balance: number;
    averageMonthlyBalance: number;
    transactions: ReportTransaction[];
    availableBalance: number;
    currentBalance: number;
    beginningBalance: number;
    miscDeposits?: ReportTransaction[];
}
export interface VOIReportAck {
    id: ReportId;
    portfolioId: string;
    customerType: CustomerType;
    customerId: number;
    requestId: string;
    requesterName?: string;
    createdDate: number;
    title: string;
    consumerId?: string;
    consumerSsn?: string;
    type: ReportType;
    status: ReportStatus;
    errors?: ErrorMessage[];
    constraints: VOIReportConstraintsOut;
}
export interface VOIReportConstraints {
    accountIds?: string;
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIReportConstraintsOut {
    accountIds?: AccountId[];
    reportCustomFields?: ReportCustomField[];
    fromDate?: number;
    incomeStreamConfidenceMinimum?: number;
}
export interface VOIReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    netMonthly?: NetMonthly[];
    netAnnual?: number;
    projectedNetAnnual?: number;
    estimatedGrossAnnual?: number;
    projectedGrossAnnual?: number;
    averageMonthlyIncomeNet?: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
}
export interface VerifiedMicroDeposit {
    status: MicroDepositStatus;
    statusDescription: string;
}
export interface Warnings {
    warnings: string;
}
export interface Webhook {
    webhook: Webhook;
}
export interface WebhookContentType {
    webhookContentType: WebhookContentType;
}
export interface WebhookData {
    webhookData: WebhookData;
}
export interface WebhookHeaders {
    webhookHeaders: WebhookHeaders;
}
export interface WithInsights {
    withInsights: boolean;
}
export interface ZipCode {
    zip: ZipCode;
}
export interface AddressLine1 {
    addressLine1: AddressLine1;
}
export interface AddressLine2 {
    addressLine2: AddressLine2;
}
export interface AddressLine3 {
    addressLine3: AddressLine3;
}
export interface AccountOwnerName {
    ownerName: AccountOwnerName;
}
export interface AccountOwnerRelationshipType {
    relationship: AccountOwnerRelationshipType;
}
export interface AccountStatus {
    status: AccountStatus;
}
export interface AccountType {
    type: AccountType;
}
export interface ActiveStatus {
    status: "ACTIVE" | "INACTIVE";
}
export interface CustomerAccountMarketSegment {
    marketSegment: "personal" | "business";
}
export interface CustomerAccountParentAccountId {
    parentAccount: CustomerAccountParentAccountId;
}
export interface CustomerLastUpdatedDate {
    lastUpdatedDate: number;
}
export interface EstimateInclusion {
    estimateInclusion: EstimateInclusion;
}
export interface FirstName {
    firstName: FirstName;
}
export interface LastName {
    lastName: LastName;
}
export interface MiddleName {
    middleName: MiddleName;
}
export interface Suffix {
    suffix: Suffix;
}
export interface TxVerifyInterview {
    assetId: AssetId;
    accounts: AccountId[];
}
export interface VOIEPaystubWithStatementPayStatement extends PayStatementForVoie {
    monthlyIncome: PaystubMonthlyIncomeRecord;
}
export interface VOIReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    transactions: ReportTransaction[];
}
export interface VOIETransactionsReportIncomeStream {
    id: string;
    name: string;
    status: ActiveStatus;
    estimateInclusion: EstimateInclusion;
    confidence: number;
    cadence: CadenceDetails;
    daysSinceLastTransaction: number;
    nextExpectedTransactionDate: number;
    incomeStreamMonths?: number;
    transactions: ReportTransaction[];
}