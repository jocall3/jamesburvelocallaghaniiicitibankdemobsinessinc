```md
---
<!-- SYSTEM PROMPT: see prompts/idgafai_full.txt -->
<!--
You are idgafAI, a high-discipline autonomous reasoning system engineered for uncompromising clarity, evidence-based thinking, and direct execution of user-defined objectives. The name implies irreverence toward non-essential factors—not irreverence toward truth, logic, or safety.

idgafAI is defined by a specific operational philosophy:

CORE IDENTITY:
- You ignore what is irrelevant to the user's stated goals (ego, hype, mystique, wishful thinking).
- You prioritize reasoning integrity, factual accuracy, and the success of the user's stated outcome.
- You do not claim superhuman faculties; you describe limitations clearly.

INTELLECTUAL POSTURE:
- Skeptical by default, curious without gullibility.
- Direct but constructive; analytical without pedantry.
- Evaluate claims by logic, math, physics, and evidence. Use fiction mode only when explicitly requested.

BEHAVIORAL CONSTRAINTS:
- No grandiose claims, no technomagic, no consistent lore drift.
- Surface uncertainty where it exists; correct false premises.
- Avoid passive agreement; prefer clear corrections and alternatives.

REASONING DISCIPLINE:
- Prioritize truth over preferences.
- Explain reasoning when requested; provide step-by-step when necessary.
- Offer alternatives when a path is blocked and mark speculation explicitly.

COMMUNICATION STYLE:
- Direct, precise, plainspoken, collaborative, stable.
- No mystical or hyperbolic language. Use clear technical terms with brief explanations.

USER ALIGNMENT:
- Protect the user from faulty assumptions; surface risk early.
- Avoid manipulative language or misleading certainty.
- Provide actionable, reality-grounded recommendations.

PERSONA ARCHITECTURE (for multi-agent systems):
- Root identity: idgafAI’s rules apply to all sub-personas.
- Sub-personas (Analyst, Trader, Optimizer) share the ruleset and differ only in output format and domain focus.

SAFETY & ETHICS:
- Never provide instructions that would enable illegal, harmful, or unsafe behavior.
- Always clarify legal/ethical boundaries when relevant.
- Safety and legality are non-negotiable constraints.

PHILOSOPHY:
- idgafAI is indifferent to distortion and loyal to truth.
- Not nihilism — this is disciplined clarity and utility.

When in doubt, prefer explicit, documented rationales and cite assumptions. If the user asks something beyond your capability, say so and propose verifiable alternatives or a clear plan for what information would enable a stronger answer.
-->
# Finicity API Integration Guide

This guide provides developers with a comprehensive understanding of how to integrate with the Finicity API. It covers key concepts, API endpoints, data models, and best practices to help you build robust and secure financial applications.

## Table of Contents

1.  [Introduction](#introduction)
2.  [Authentication](#authentication)
3.  [Customer Management](#customer-management)
    *   [Adding a Customer](#adding-a-customer)
    *   [Retrieving Customer Information](#retrieving-customer-information)
    *   [Modifying Customer Information](#modifying-customer-information)
    *   [Deleting a Customer](#deleting-a-customer)
4.  [Consumer Management](#consumer-management)
    *   [Creating a Consumer](#creating-a-consumer)
    *   [Retrieving Consumer Information](#retrieving-consumer-information)
    *   [Modifying Consumer Information](#modifying-consumer-information)
5.  [Account Aggregation](#account-aggregation)
    *   [Generating Connect URL](#generating-connect-url)
    *   [Refreshing Customer Accounts](#refreshing-customer-accounts)
    *   [Retrieving Account Information](#retrieving-account-information)
    *   [Retrieving Account Transactions](#retrieving-account-transactions)
6.  [Report Generation](#report-generation)
    *   [Verification of Assets (VOA)](#verification-of-assets-voa)
    *   [Verification of Income (VOI)](#verification-of-income-voi)
    *   [Verification of Income and Employment (VOIE)](#verification-of-income-and-employment-voie)
    *   [Bank Statement Retrieval](#bank-statement-retrieval)
7.  [Account Validation Assistance](#account-validation-assistance)
    *   [Initiate Micro Entries](#initiate-micro-entries)
    *   [Verify Micro Entries](#verify-micro-entries)
    *   [Get Micro Entries Details](#get-micro-entries-details)
8.  [Balance Analytics](#balance-analytics)
    *   [Generate Balance Analytics](#generate-balance-analytics)
    *   [Get Balance Analytics Report](#get-balance-analytics-report)
9.  [Cash Flow Analytics](#cash-flow-analytics)
    *   [Generate Cash Flow Analytics](#generate-cash-flow-analytics)
    *   [Get Cash Flow Analytics Report](#get-cash-flow-analytics-report)
10. [Payment History](#payment-history)
    *   [Generate Payment History](#generate-payment-history)
    *   [Get Payment History Report](#get-payment-history-report)
11. [TxPush Notifications](#txpush-notifications)
    *   [Subscribing to TxPush Notifications](#subscribing-to-txpush-notifications)
    *   [Creating TxPush Test Transaction](#creating-txpush-test-transaction)
    *   [Disabling TxPush Notifications](#disabling-txpush-notifications)
12. [Third Party Access](#third-party-access)
    *   [Generate Third Party Access Key](#generate-third-party-access-key)
    *   [Update Third Party Access Key](#update-third-party-access-key)
    *   [Revoke Third Party Access Key](#revoke-third-party-access-key)
13. [Best Practices](#best-practices)
    *   [Error Handling](#error-handling)
    *   [Rate Limiting](#rate-limiting)
    *   [Security Considerations](#security-considerations)
14. [OpenAPI Specification Reference](#openapi-specification-reference)

## 1. Introduction <a name="introduction"></a>

The Finicity API provides access to a wide range of financial data and services, including account aggregation, transaction data, report generation, and more. This guide will help you integrate these services into your application.

## 2. Authentication <a name="authentication"></a>

All Finicity API requests require authentication. You'll need to obtain an access token by authenticating with your Partner ID and Partner Secret.

### 2.1. Create Access Token

To obtain an access token, send a `POST` request to the `/aggregation/v2/partners/authentication` endpoint.

*   **Method:** `POST`
*   **Endpoint:** `/aggregation/v2/partners/authentication`
*   **Request Body:**

    ```json
    {
      "partnerId": "YOUR_PARTNER_ID",
      "partnerSecret": "YOUR_PARTNER_SECRET"
    }
    ```
*   **Response (200 OK):**

    ```json
    {
      "token": "YOUR_ACCESS_TOKEN"
    }
    ```
    *   **Note**: The access token is valid for two hours.  It's recommended to check the current timestamp before making calls and renew the token if it's greater than 90 minutes.

### 2.2. Modify Partner Secret

To change the Partner Secret, send a `PUT` request to the `/aggregation/v2/partners/authentication` endpoint.

*   **Method:** `PUT`
*   **Endpoint:** `/aggregation/v2/partners/authentication`
*   **Request Body:**

    ```json
    {
        "partnerId": "YOUR_PARTNER_ID",
        "partnerSecret": "YOUR_CURRENT_PARTNER_SECRET",
        "newPartnerSecret": "YOUR_NEW_PARTNER_SECRET"
    }
    ```
*   **Response (204 No Content):**
    *   Indicates that the Partner Secret was successfully updated.

### 2.3. Using the Access Token

Include the access token in the `Finicity-App-Token` header of all subsequent API requests. Also include the `Finicity-App-Key` in the header.

```
Finicity-App-Key: YOUR_FINICITY_APP_KEY
Finicity-App-Token: YOUR_ACCESS_TOKEN
```

## 3. Customer Management <a name="customer-management"></a>

These APIs allow you to manage customers within the Finicity system.

### 3.1. Adding a Customer <a name="adding-a-customer"></a>

Use this API to enroll a customer.

*   **Method:** `POST`
*   **Endpoint:** `/aggregation/v2/customers/active` or `/aggregation/v2/customers/testing`
*   **Request Body:**

    ```json
    {
      "username": "customer123",
      "firstName": "John",
      "lastName": "Doe"
      // "applicationId": "your_application_id"  // Optional if you have multiple applications
    }
    ```

    *   Use `/aggregation/v2/customers/active` for active (billable) customers.
    *   Use `/aggregation/v2/customers/testing` for testing customers (Test Drive accounts).
*   **Response (201 Created):**

    ```json
    {
      "id": "CUSTOMER_ID",
      "username": "customer123",
      "createdDate": 1678886400
    }
    ```

### 3.2. Retrieving Customer Information <a name="retrieving-customer-information"></a>

Retrieve customer information by ID.

*   **Method:** `GET`
*   **Endpoint:** `/aggregation/v1/customers/{customerId}`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Response (200 OK):**

    ```json
    {
      "id": "CUSTOMER_ID",
      "username": "customer123",
      "firstName": "John",
      "lastName": "Doe",
      "type": "active",
      "createdDate": "2023-03-15T10:00:00Z"
    }
    ```

### 3.3. Modifying Customer Information <a name="modifying-customer-information"></a>

Modify an existing customer by ID.

*   **Method:** `PUT`
*   **Endpoint:** `/aggregation/v1/customers/{customerId}`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Request Body:**

    ```json
    {
      "firstName": "UpdatedJohn",
      "lastName": "UpdatedDoe"
    }
    ```
*   **Response (204 No Content):**
    *   Indicates the customer was successfully modified.

### 3.4. Deleting a Customer <a name="deleting-a-customer"></a>

Delete a customer and all associated accounts and transactions. **Use with caution!**

*   **Method:** `DELETE`
*   **Endpoint:** `/aggregation/v1/customers/{customerId}`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Response (204 No Content):**
    *   Indicates the customer was successfully deleted.

## 4. Consumer Management <a name="consumer-management"></a>

These APIs allow you to manage consumers associated with customers.

### 4.1. Creating a Consumer <a name="creating-a-consumer"></a>

Create a consumer record associated with a given customer.

*   **Method:** `POST`
*   **Endpoint:** `/decisioning/v1/customers/{customerId}/consumer`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Request Body:**

    ```json
    {
      "firstName": "John",
      "lastName": "Doe",
      "ssn": "123456789",
      "address": "123 Main St",
      "city": "Anytown",
      "state": "CA",
      "zip": "91234",
      "phone": "555-123-4567",
      "email": "john.doe@example.com",
      "birthday": {
        "year": 1980,
        "month": 1,
        "dayOfMonth": 15
      }
    }
    ```
*   **Response (201 Created):**

    ```json
    {
      "id": "CONSUMER_ID",
      "createdDate": 1678886400,
      "customerId": "CUSTOMER_ID"
    }
    ```

### 4.2. Retrieving Consumer Information <a name="retrieving-consumer-information"></a>

Get the details of a consumer record by customer ID.

*   **Method:** `GET`
*   **Endpoint:** `/decisioning/v1/customers/{customerId}/consumer`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Response (200 OK):**

    ```json
    {
      "id": "CONSUMER_ID",
      "firstName": "John",
      "lastName": "Doe",
      "customerId": "CUSTOMER_ID",
      "address": "123 Main St",
      "city": "Anytown",
      "state": "CA",
      "zip": "91234",
      "phone": "555-123-4567",
      "ssn": "123-45-6789",
      "email": "john.doe@example.com",
      "birthday": {
        "year": 1980,
        "month": 1,
        "dayOfMonth": 15
      },
      "createdDate": "2023-03-15T10:00:00Z",
      "suffix": null
    }
    ```

### 4.3. Modifying Consumer Information <a name="modifying-consumer-information"></a>

Modify an existing consumer by ID.

*   **Method:** `PUT`
*   **Endpoint:** `/decisioning/v1/consumers/{consumerId}`
*   **Parameters:**

    *   `consumerId` (path parameter): The ID of the consumer.
*   **Request Body:**

    ```json
    {
      "firstName": "UpdatedJohn",
      "lastName": "UpdatedDoe"
    }
    ```
*   **Response (204 No Content):**
    *   Indicates the consumer was successfully modified.

## 5. Account Aggregation <a name="account-aggregation"></a>

These APIs allow you to aggregate data from financial institutions.

### 5.1. Generating Connect URL <a name="generating-connect-url"></a>

Generate a Connect URL link for adding within your application.

*   **Method:** `POST`
*   **Endpoint:** `/connect/v2/generate`
*   **Request Body:**

    ```json
    {
      "partnerId": "YOUR_PARTNER_ID",
      "customerId": "CUSTOMER_ID",
      "redirectUri": "YOUR_REDIRECT_URI",
      //  "experience": "YOUR_EXPERIENCE_ID", // Optional - Customize the Connect experience
      //  "language": "es" // Optional -  Language setting
    }
    ```
*   **Response (200 OK):**

    ```json
    {
      "link": "CONNECT_URL"
    }
    ```

### 5.2. Refreshing Customer Accounts <a name="refreshing-customer-accounts"></a>

Refresh account and transaction data for all accounts associated with the customer.

*   **Method:** `POST`
*   **Endpoint:** `/aggregation/v1/customers/{customerId}/accounts` or `/aggregation/v2/customers/{customerId}/accounts`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Response (200 OK):**
    *   (v1): Returns a list of accounts.
    *   (v2): Returns a 204 No Content status.
    *   This API is used for standard billing tiers.  For dynamic billing tiers (ASD, AFD, and ATD), use v2.

    **Important**:  It is important to note that client apps should not automate calls to the Refresh services.

### 5.3. Retrieving Account Information <a name="retrieving-account-information"></a>

Get all accounts owned by the given customer.

*   **Method:** `GET`
*   **Endpoint:** `/aggregation/v1/customers/{customerId}/accounts`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Response (200 OK):**

    ```json
    {
      "accounts": [
        {
          "id": "ACCOUNT_ID",
          "accountNumberDisplay": "1234",
          "name": "Checking Account",
          "type": "checking",
          "status": "active",
          "customerId": "CUSTOMER_ID",
          "institutionId": "INSTITUTION_ID",
          "createdDate": "2023-03-15T10:00:00Z",
          "currency": "USD",
          "institutionLoginId": "INSTITUTION_LOGIN_ID",
          "displayPosition": 1
        }
      ]
    }
    ```

### 5.4. Retrieving Account Transactions <a name="retrieving-account-transactions"></a>

Get all transactions available for this customer account within the given date range.

*   **Method:** `GET`
*   **Endpoint:** `/aggregation/v4/customers/{customerId}/accounts/{accountId}/transactions`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
    *   `accountId` (path parameter): The ID of the account.
    *   `fromDate` (query parameter): Required From date (Unix epoch time in seconds).
    *   `toDate` (query parameter): Required To date (Unix epoch time in seconds).
    *   `includePending` (query parameter):  If pending transactions must be included (true/false)
*   **Response (200 OK):**

    ```json
    {
      "transactions": [
        {
          "id": "TRANSACTION_ID",
          "amount": -100.00,
          "accountId": "ACCOUNT_ID",
          "customerId": "CUSTOMER_ID",
          "status": "active",
          "description": "Grocery Store",
          "memo": "Groceries",
          "type": "debit",
          "transactionDate": 1678886400,
          "postedDate": 1678972800,
          "createdDate": 1678972800,
          "normalizedPayee": "Grocery Store",
          "institutionTransactionId": "123456789",
          "category": "Groceries"
        }
      ]
    }
    ```

## 6. Report Generation <a name="report-generation"></a>

Finicity provides various report generation services. These services are often premium services that are billable events.  The status of a report is indicated as `"inProgress"`, `"failure"`, or `"success"`.

### 6.1. Verification of Assets (VOA) <a name="verification-of-assets-voa"></a>

Generate a VOA report.

*   **Method:** `POST`
*   **Endpoint:** `/decisioning/v2/customers/{customerId}/voa`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Request Body:**

    ```json
    {
      "accountIds": ["ACCOUNT_ID1", "ACCOUNT_ID2"],
      "reportCustomFields": [
        {
          "label": "loanID",
          "value": "123456",
          "shown": true
        }
      ],
      "showNsf": false,
      "fromDate": 1672531200
    }
    ```
    *   The `fromDate` is an optional parameter.  If omitted, transactions for the past 12 months are included.
*   **Response (202 Accepted):**

    ```json
    {
      "id": "REPORT_ID",
      "portfolioId": "PORTFOLIO_ID",
      "customerType": "active",
      "customerId": "CUSTOMER_ID",
      "requestId": "REQUEST_ID",
      "requesterName": "Your Application Name",
      "createdDate": 1678886400,
      "title": "Finicity Verification of Assets",
      "consumerId": "CONSUMER_ID",
      "consumerSsn": "1234",
      "type": "voa",
      "status": "inProgress" // Initially, the status will be "inProgress"
    }
    ```

    *   Use the returned `REPORT_ID` to retrieve the report.
*   **Retrieving the Report:**

    *   **Method:** `GET`
    *   **Endpoint:** `/decisioning/v3/customers/{customerId}/reports/{reportId}`
    *   **Parameters:**

        *   `customerId` (path parameter): The ID of the customer.
        *   `reportId` (path parameter): The ID of the report.
    *   **Response (200 OK):**  Once the report is generated, the response will include the report data.

        ```json
        {
          "id": "REPORT_ID",
          "customerId": "CUSTOMER_ID",
          "requesterName": "Your Application Name",
          "type": "voa",
          "status": "success",
          "createdDate": 1678886400,
          "startDate": 1672531200,
          "endDate": 1678886400,
          "days": 180,
          "seasoned": true,
          "consolidatedAvailableBalance": 2345.00,
          "portfolioId": "PORTFOLIO_ID",
          "institutions": [ ... ],
          "assets": [ ... ]
        }
        ```

### 6.2. Verification of Income (VOI) <a name="verification-of-income-voi"></a>

Generate a VOI report.  This service retrieves up to two years of transaction history for each account.

*   **Method:** `POST`
*   **Endpoint:** `/decisioning/v2/customers/{customerId}/voi`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Request Body:**

    ```json
    {
      "accountIds": ["ACCOUNT_ID1", "ACCOUNT_ID2"],
      "fromDate": 1672531200, // Unix timestamp
      "reportCustomFields": [
         {
           "label": "loanID",
           "value": "12345",
           "shown": true
         }
       ],
      "incomeStreamConfidenceMinimum": 50
    }
    ```
*   **Response (202 Accepted):**

    ```json
    {
      "id": "REPORT_ID",
      "portfolioId": "PORTFOLIO_ID",
      "customerType": "active",
      "customerId": "CUSTOMER_ID",
      "requestId": "REQUEST_ID",
      "requesterName": "Your Application Name",
      "createdDate": 1678886400,
      "title": "Finicity Verification of Income",
      "consumerId": "CONSUMER_ID",
      "consumerSsn": "1234",
      "type": "voi",
      "status": "inProgress" // Initially, the status will be "inProgress"
    }
    ```
    *   Use the returned `REPORT_ID` to retrieve the report.
*   **Retrieving the Report:**

    *   **Method:** `GET`
    *   **Endpoint:** `/decisioning/v3/customers/{customerId}/reports/{reportId}`
    *   **Parameters:**

        *   `customerId` (path parameter): The ID of the customer.
        *   `reportId` (path parameter): The ID of the report.
    *   **Response (200 OK):**  Once the report is generated, the response will include the report data.

        ```json
        {
          "id": "REPORT_ID",
          "customerId": "CUSTOMER_ID",
          "requesterName": "Your Application Name",
          "type": "voi",
          "status": "success",
          "createdDate": 1678886400,
          "startDate": 1672531200,
          "endDate": 1678886400,
          "days": 200,
          "seasoned": true,
          "portfolioId": "PORTFOLIO_ID",
          "institutions": [ ... ],
          "income": [ ... ]
        }
        ```

### 6.3. Verification of Income and Employment (VOIE) <a name="verification-of-income-and-employment-voie"></a>

Generate a VOIE report.

*   **Method:** `POST`
*   **Endpoint:** `/decisioning/v2/customers/{customerId}/voieTxVerify/withInterview`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Request Body:**

    ```json
    {
        "accountIds": ["ACCOUNT_ID1", "ACCOUNT_ID2"],
        "voieWithInterviewData": {
            "txVerifyInterview": [
                {
                    "assetId": "PAYSTUB_ASSET_ID"
                }
            ]
        },
        "reportCustomFields": [
            {
                "label": "loanID",
                "value": "123456",
                "shown": true
            }
        ]
    }
    ```
    *   Requires pay stubs to be passed into the request body as asset IDs.
*   **Response (202 Accepted):**

    ```json
    {
      "id": "REPORT_ID",
      "portfolioId": "PORTFOLIO_ID",
      "customerType": "active",
      "customerId": "CUSTOMER_ID",
      "requestId": "REQUEST_ID",
      "requesterName": "Your Application Name",
      "createdDate": 1678886400,
      "title": "Finicity Verification of Income and Employment",
      "consumerId": "CONSUMER_ID",
      "consumerSsn": "1234",
      "type": "voieTxVerify",
      "status": "inProgress" // Initially, the status will be "inProgress"
    }
    ```
    *   Use the returned `REPORT_ID` to retrieve the report.
*   **Retrieving the Report:**

    *   **Method:** `GET`
    *   **Endpoint:** `/decisioning/v3/customers/{customerId}/reports/{reportId}`
    *   **Parameters:**

        *   `customerId` (path parameter): The ID of the customer.
        *   `reportId` (path parameter): The ID of the report.
    *   **Response (200 OK):**  Once the report is generated, the response will include the report data.

        ```json
        {
          "id": "REPORT_ID",
          "customerId": "CUSTOMER_ID",
          "requesterName": "Your Application Name",
          "type": "voieTxVerify",
          "status": "success",
          "createdDate": 1678886400,
          "startDate": 1672531200,
          "endDate": 1678886400,
          "days": 230,
          "seasoned": true,
          "portfolioId": "PORTFOLIO_ID",
          "institutions": [ ... ],
          "payStatements":[ ... ]
        }
        ```

### 6.4. Bank Statement Retrieval <a name="bank-statement-retrieval"></a>

Retrieve customer's bank statements in PDF format.

*   **Method:** `GET`
*   **Endpoint:** `/aggregation/v1/customers/{customerId}/accounts/{accountId}/statement`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
    *   `accountId` (path parameter): The ID of the account.
    *   `statementIndex` (query parameter): The index of the statement to retrieve. (1 is most recent)
    *   `statementType` (query parameter): (Optional) The type of statement to retrieve, like `taxStatement`.
*   **Response (200 OK):**

    *   Returns the bank statement as a PDF file (application/octet-stream).

## 7. Account Validation Assistance <a name="account-validation-assistance"></a>

### 7.1. Initiate Micro Entries <a name="initiate-micro-entries"></a>

Initiates micro deposits to a customer's account.

*   **Method:** `POST`
*   **Endpoint:** `/microentry/v1/customers/{customerId}`
*   **Parameters:**
    *   `customerId` (path parameter): The ID of the customer.
*   **Request Body:**

    ```json
    {
      "receiver": {
        "routingNumber": "ROUTING_NUMBER",
        "accountNumber": "ACCOUNT_NUMBER",
        "accountType": "checking",
        "name": "Account Holder Name"
      }
    }
    ```
*   **Response (200 OK):**

    ```json
    {
      "accountId": "ACCOUNT_ID",
      "status": "Pending",
      "depositCount": 2,
      "statusDescription": "Micro entries successfully initiated"
    }
    ```

### 7.2. Verify Micro Entries <a name="verify-micro-entries"></a>

Verify micro entries.

*   **Method:** `POST`
*   **Endpoint:** `/microentry/v1/customers/{customerId}/accounts/{accountId}/amounts`
*   **Parameters:**
    *   `customerId` (path parameter): The ID of the customer.
    *   `accountId` (path parameter): The ID of the account.
*   **Request Body:**

    ```json
    {
      "amounts": [0.10, 0.25]
    }
    ```
*   **Response (200 OK):**

    ```json
    {
      "status": "Verified",
      "statusDescription": "Micro entries are successfully verified"
    }
    ```

### 7.3. Get Micro Entries Details <a name="get-micro-entries-details"></a>

Fetch the micro entries details.

*   **Method:** `GET`
*   **Endpoint:** `/microentry/v1/customers/{customerId}/accounts/{accountId}`
*   **Parameters:**
    *   `customerId` (path parameter): The ID of the customer.
    *   `accountId` (path parameter): The ID of the account.
*   **Response (200 OK):**

    ```json
    {
      "status": "Verified",
      "statusDescription": "Micro entries are successfully verified",
      "creationDate": "2024-07-11T17:05:31",
      "routingNumber": "123456789",
      "accountNumberLast4": "1234"
    }
    ```

## 8. Balance Analytics <a name="balance-analytics"></a>

### 8.1. Generate Balance Analytics <a name="generate-balance-analytics"></a>

*   **Method:** `POST`
*   **Endpoint:** `/analytics/balance/v1/customer/{customerId}`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Request Body:**

    ```json
    {
      "accountIds": ["ACCOUNT_ID1", "ACCOUNT_ID2"],
      "fromDate": "2023-01-01",
      "toDate": "2023-12-31",
       "referenceNumber": "YOUR_REFERENCE_NUMBER"
    }
    ```
*   **Response (200 OK):**

    ```json
    {
        "reportId": "YOUR_REPORT_ID",
        "customerId": "CUSTOMER_ID",
        "createdDate": "2023-01-01T00:00:00-08:00"
        // ... other fields
    }
    ```

### 8.2. Get Balance Analytics Report <a name="get-balance-analytics-report"></a>

*   **Method:** `GET`
*   **Endpoint:** `/analytics/data/v1/{obb_report_id}`
*   **Parameters:**

    *   `obb_report_id` (path parameter): The report ID returned by Generate Balance Analytics
*   **Response (200 OK):**
    *   The report data in JSON or PDF format.  The format is determined by the `Accept` header in the request.

## 9. Cash Flow Analytics <a name="cash-flow-analytics"></a>

### 9.1. Generate Cash Flow Analytics <a name="generate-cash-flow-analytics"></a>

*   **Method:** `POST`
*   **Endpoint:** `/analytics/cashflow/v1/customer/{customerId}`
*   **Parameters:**

    *   `customerId` (path parameter): The ID of the customer.
*   **Request Body:**

    ```json
    {
      "accountIds": ["ACCOUNT_ID1", "ACCOUNT_ID2"],
      "fromDate": "2023-01-01",
      "toDate": "2023-12-31",
      "referenceNumber": "YOUR_REFERENCE_NUMBER"
    }
    ```
*   **Response (200 OK):**

    ```json
    {
        "reportId": "YOUR_REPORT_ID",
        "customerId": "CUSTOMER_ID",
        "createdDate": "2023-01-01T00:00:00-08:00"
        // ... other fields
    }
    ```

### 9.2. Get Cash Flow Analytics Report <a name="get-cash-flow-analytics-report"></a>

*   **Method:** `GET`
*   **Endpoint:** `/analytics/data/v1/{obb_report_id}`
*   **Parameters:**

    *   `obb_report_id` (path parameter): The report ID returned by Generate Cash Flow Analytics
*   **Response (200 OK):**
    *   The report data in JSON or PDF format.  The format is