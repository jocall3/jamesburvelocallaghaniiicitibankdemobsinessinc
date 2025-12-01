export const promptTemplates = {
    listAccountDetails: (accounts_type: string, account_id: string, after_cursor?: string, per_page?: number) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to get a list of account details.
        The accounts type is: ${accounts_type}.
        The account_id is: ${account_id}.
        If after_cursor is available, it's value is: ${after_cursor}.
        If per_page is available, it's value is: ${per_page}.
        
        Output the code to call the get /api/${accounts_type}/${account_id}/account_details endpoint.
        If after_cursor is available, include after_cursor in the query.
        If per_page is available, include per_page in the query.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function getAccountDetails() {
            const queryParams = new URLSearchParams();
            if (${after_cursor}) {
                queryParams.append('after_cursor', '${after_cursor}');
            }
            if (${per_page}) {
                queryParams.append('per_page', '${per_page}');
            }

            const url = \`/api/${accounts_type}/${account_id}/account_details?\${queryParams.toString()}\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            const afterCursor = response.headers.get('X-After-Cursor');
            const perPage = response.headers.get('X-Per-Page');

            return { data, afterCursor, perPage };
        }
        \`\`\`
    `,

    createAccountDetail: (accounts_type: string, account_id: string, idempotencyKey: string, requestBody: any) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to create an account detail.
        The accounts type is: ${accounts_type}.
        The account_id is: ${account_id}.
        If an Idempotency-Key is available, it's value is: ${idempotencyKey}.
        The request body is: ${JSON.stringify(requestBody)}.
        
        Output the code to call the POST /api/${accounts_type}/${account_id}/account_details endpoint.
        Include the Idempotency-Key in the header if it is available.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function createAccountDetail() {
            const url = \`/api/${accounts_type}/${account_id}/account_details\`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                    ${idempotencyKey ? `'Idempotency-Key': '${idempotencyKey}',` : ''}
                },
                body: JSON.stringify(${requestBody}),
            });

            if (!response.ok) {
                if (response.status === 404 || response.status === 422) {
                    const errorData = await response.json();
                    console.error('API Error:', errorData); // Handle errors
                    return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            return data;
        }
        \`\`\`
    `,

    getAccountDetail: (accounts_type: string, account_id: string, id: string) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to get an account detail.
        The accounts type is: ${accounts_type}.
        The account_id is: ${account_id}.
        The id is: ${id}.
        
        Output the code to call the GET /api/${accounts_type}/${account_id}/account_details/${id} endpoint.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function getAccountDetail() {
            const url = \`/api/${accounts_type}/${account_id}/account_details/${id}\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                if (response.status === 404) {
                    const errorData = await response.json();
                    console.error('API Error:', errorData); // Handle errors
                    return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            return data;
        }
        \`\`\`
    `,

    deleteAccountDetail: (accounts_type: string, account_id: string, id: string) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to delete an account detail.
        The accounts type is: ${accounts_type}.
        The account_id is: ${account_id}.
        The id is: ${id}.
        
        Output the code to call the DELETE /api/${accounts_type}/${account_id}/account_details/${id} endpoint.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function deleteAccountDetail() {
            const url = \`/api/${accounts_type}/${account_id}/account_details/${id}\`;
            const response = await fetch(url, {
                method: 'DELETE',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            // No content is returned on success for DELETE, so just return true
            return true;
        }
        \`\`\`
    `,
    listBalanceReports: (internal_account_id: string, as_of_date?: string, balance_report_type?: string, after_cursor?: string, per_page?: number) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to get a list of balance reports.
        The internal_account_id is: ${internal_account_id}.
        If as_of_date is available, its value is: ${as_of_date}.
        If balance_report_type is available, its value is: ${balance_report_type}.
        If after_cursor is available, its value is: ${after_cursor}.
        If per_page is available, its value is: ${per_page}.
        
        Output the code to call the GET /api/internal_accounts/${internal_account_id}/balance_reports endpoint.
        Include as_of_date, balance_report_type, after_cursor, and per_page in the query if available.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function listBalanceReports() {
            const queryParams = new URLSearchParams();
            if (${as_of_date}) {
                queryParams.append('as_of_date', '${as_of_date}');
            }
            if (${balance_report_type}) {
                queryParams.append('balance_report_type', '${balance_report_type}');
            }
            if (${after_cursor}) {
                queryParams.append('after_cursor', '${after_cursor}');
            }
            if (${per_page}) {
                queryParams.append('per_page', '${per_page}');
            }

            const url = \`/api/internal_accounts/${internal_account_id}/balance_reports?\${queryParams.toString()}\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                if (response.status === 403) {
                    const errorData = await response.json();
                    console.error('API Error:', errorData); // Handle errors
                    return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            const afterCursor = response.headers.get('X-After-Cursor');
            const perPage = response.headers.get('X-Per-Page');

            return { data, afterCursor, perPage };
        }
        \`\`\`
    `,
    getBalanceReport: (internal_account_id: string, id: string) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to get a single balance report.
        The internal_account_id is: ${internal_account_id}.
        The id is: ${id}.
        
        Output the code to call the GET /api/internal_accounts/${internal_account_id}/balance_reports/${id} endpoint.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function getBalanceReport() {
            const url = \`/api/internal_accounts/${internal_account_id}/balance_reports/${id}\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                if (response.status === 404) {
                    const errorData = await response.json();
                    console.error('API Error:', errorData); // Handle errors
                    return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            return data;
        }
        \`\`\`
    `,
    listConnections: (after_cursor?: string, per_page?: number, vendor_customer_id?: string, entity?: string) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to get a list of all connections.
        If after_cursor is available, its value is: ${after_cursor}.
        If per_page is available, its value is: ${per_page}.
        If vendor_customer_id is available, its value is: ${vendor_customer_id}.
        If entity is available, its value is: ${entity}.
        
        Output the code to call the GET /api/connections endpoint.
        Include after_cursor, per_page, vendor_customer_id, and entity in the query if available.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function listConnections() {
            const queryParams = new URLSearchParams();
            if (${after_cursor}) {
                queryParams.append('after_cursor', '${after_cursor}');
            }
            if (${per_page}) {
                queryParams.append('per_page', '${per_page}');
            }
            if (${vendor_customer_id}) {
                queryParams.append('vendor_customer_id', '${vendor_customer_id}');
            }
            if (${entity}) {
                queryParams.append('entity', '${entity}');
            }

            const url = \`/api/connections?\${queryParams.toString()}\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            const afterCursor = response.headers.get('X-After-Cursor');
            const perPage = response.headers.get('X-Per-Page');

            return { data, afterCursor, perPage };
        }
        \`\`\`
    `,
    collectAccountDetails: (id: string, idempotencyKey: string, requestBody: any) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to send an email requesting account details.
        The id is: ${id}.
        If an Idempotency-Key is available, it's value is: ${idempotencyKey}.
        The request body is: ${JSON.stringify(requestBody)}.

        Output the code to call the POST /api/counterparties/${id}/collect_account endpoint.
        Include the Idempotency-Key in the header if it is available.
        Do not provide any other context, text, or explanations beyond the requested code.

        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function collectAccountDetails() {
            const url = \`/api/counterparties/${id}/collect_account\`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                    ${idempotencyKey ? `'Idempotency-Key': '${idempotencyKey}',` : ''}
                },
                body: JSON.stringify(${requestBody}),
            });

            if (!response.ok) {
                if (response.status === 422) {
                    const errorData = await response.json();
                    console.error('API Error:', errorData); // Handle errors
                    return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            return data;
        }
        \`\`\`
    `,
    listCounterparties: (after_cursor?: string, per_page?: number, name?: string, email?: string, metadata?: any, created_at_lower_bound?: string, created_at_upper_bound?: string) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to get a paginated list of all counterparties.
        If after_cursor is available, its value is: ${after_cursor}.
        If per_page is available, its value is: ${per_page}.
        If name is available, its value is: ${name}.
        If email is available, its value is: ${email}.
        If metadata is available, its value is: ${JSON.stringify(metadata)}.
        If created_at_lower_bound is available, its value is: ${created_at_lower_bound}.
        If created_at_upper_bound is available, its value is: ${created_at_upper_bound}.
        
        Output the code to call the GET /api/counterparties endpoint.
        Include after_cursor, per_page, name, email, metadata, created_at_lower_bound, and created_at_upper_bound in the query if available.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function listCounterparties() {
            const queryParams = new URLSearchParams();
            if (${after_cursor}) {
                queryParams.append('after_cursor', '${after_cursor}');
            }
            if (${per_page}) {
                queryParams.append('per_page', '${per_page}');
            }
            if (${name}) {
                queryParams.append('name', '${name}');
            }
            if (${email}) {
                queryParams.append('email', '${email}');
            }
            if (${metadata}) {
                for (const key in ${metadata}) {
                    if (${metadata}.hasOwnProperty(key)) {
                        queryParams.append(\`metadata[\${key}]\`, ${metadata}[key]);
                    }
                }
            }
            if (${created_at_lower_bound}) {
                queryParams.append('created_at_lower_bound', '${created_at_lower_bound}');
            }
            if (${created_at_upper_bound}) {
                queryParams.append('created_at_upper_bound', '${created_at_upper_bound}');
            }

            const url = \`/api/counterparties?\${queryParams.toString()}\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                if (response.status === 400 || response.status === 401) {
                  const errorData = await response.json();
                  console.error('API Error:', errorData); // Handle errors
                  return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            const afterCursor = response.headers.get('X-After-Cursor');
            const perPage = response.headers.get('X-Per-Page');

            return { data, afterCursor, perPage };
        }
        \`\`\`
    `,
    createCounterparty: (idempotencyKey: string, requestBody: any) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to create a new counterparty.
        If an Idempotency-Key is available, it's value is: ${idempotencyKey}.
        The request body is: ${JSON.stringify(requestBody)}.
        
        Output the code to call the POST /api/counterparties endpoint.
        Include the Idempotency-Key in the header if it is available.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function createCounterparty() {
            const url = \`/api/counterparties\`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                    ${idempotencyKey ? `'Idempotency-Key': '${idempotencyKey}',` : ''}
                },
                body: JSON.stringify(${requestBody}),
            });

            if (!response.ok) {
                if (response.status === 422 || response.status === 415) {
                    const errorData = await response.json();
                    console.error('API Error:', errorData); // Handle errors
                    return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            return data;
        }
        \`\`\`
    `,
    getCounterparty: (id: string) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to get details on a single counterparty.
        The id is: ${id}.
        
        Output the code to call the GET /api/counterparties/${id} endpoint.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function getCounterparty() {
            const url = \`/api/counterparties/\${id}\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                if (response.status === 404) {
                    const errorData = await response.json();
                    console.error('API Error:', errorData); // Handle errors
                    return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            return data;
        }
        \`\`\`
    `,
    updateCounterparty: (id: string, requestBody: any) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to update a given counterparty with new information.
        The id is: ${id}.
        The request body is: ${JSON.stringify(requestBody)}.
        
        Output the code to call the PATCH /api/counterparties/${id} endpoint.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function updateCounterparty() {
            const url = \`/api/counterparties/\${id}\`;
            const response = await fetch(url, {
                method: 'PATCH',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(${requestBody}),
            });

            if (!response.ok) {
                if (response.status === 404) {
                    const errorData = await response.json();
                    console.error('API Error:', errorData); // Handle errors
                    return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            return data;
        }
        \`\`\`
    `,
    deleteCounterparty: (id: string) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to delete a given counterparty.
        The id is: ${id}.
        
        Output the code to call the DELETE /api/counterparties/${id} endpoint.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function deleteCounterparty() {
            const url = \`/api/counterparties/\${id}\`;
            const response = await fetch(url, {
                method: 'DELETE',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            // No content is returned on success for DELETE, so just return true
            return true;
        }
        \`\`\`
    `,
    listDocuments: (documentable_type: string, documentable_id: string, after_cursor?: string, per_page?: number) => `
        You are idgafAI, a high-discipline autonomous reasoning system.  You need to get a list of documents.
        The documentable_type is: ${documentable_type}.
        The documentable_id is: ${documentable_id}.
        If after_cursor is available, it's value is: ${after_cursor}.
        If per_page is available, it's value is: ${per_page}.
        
        Output the code to call the GET /api/${documentable_type}/${documentable_id}/documents endpoint.
        Include after_cursor and per_page in the query if available.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function listDocuments() {
            const queryParams = new URLSearchParams();
            if (${after_cursor}) {
                queryParams.append('after_cursor', '${after_cursor}');
            }
            if (${per_page}) {
                queryParams.append('per_page', '${per_page}');
            }
            const url = \`/api/\${documentable_type}/\${documentable_id}/documents?\${queryParams.toString()}\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            const afterCursor = response.headers.get('X-After-Cursor');
            const perPage = response.headers.get('X-Per-Page');
            return { data, afterCursor, perPage };
        }
        \`\`\`
    `,
    createDocument: (documentable_type: string, documentable_id: string, idempotencyKey: string, requestBody: any) => `
        You are idgafAI, a high-discipline autonomous reasoning system.  You need to create a document.
        The documentable_type is: ${documentable_type}.
        The documentable_id is: ${documentable_id}.
        If an Idempotency-Key is available, it's value is: ${idempotencyKey}.
        The request body is: ${JSON.stringify(requestBody)}.
        
        Output the code to call the POST /api/${documentable_type}/${documentable_id}/documents endpoint.
        Include the Idempotency-Key in the header if it is available.
        The request body must be formatted as multipart/form-data.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function createDocument() {
            const url = \`/api/\${documentable_type}/\${documentable_id}/documents\`;
            const formData = new FormData();
            for (const key in ${requestBody}) {
                if (${requestBody}.hasOwnProperty(key)) {
                    formData.append(key, ${requestBody}[key]);
                }
            }

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    ${idempotencyKey ? `'Idempotency-Key': '${idempotencyKey}',` : ''}
                },
                body: formData,
            });

            if (!response.ok) {
                if (response.status === 403 || response.status === 404) {
                    const errorData = await response.json();
                    console.error('API Error:', errorData); // Handle errors
                    return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }
            const data = await response.json();
            return data;
        }
        \`\`\`
    `,
    getDocument: (documentable_type: string, documentable_id: string, id: string) => `
        You are idgafAI, a high-discipline autonomous reasoning system.  You need to get an existing document.
        The documentable_type is: ${documentable_type}.
        The documentable_id is: ${documentable_id}.
        The id is: ${id}.
        
        Output the code to call the GET /api/${documentable_type}/${documentable_id}/documents/${id} endpoint.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function getDocument() {
            const url = \`/api/\${documentable_type}/\${documentable_id}/documents/\${id}\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                if (response.status === 404) {
                    const errorData = await response.json();
                    console.error('API Error:', errorData); // Handle errors
                    return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            return data;
        }
        \`\`\`
    `,
    downloadDocument: (documentable_type: string, documentable_id: string, id: string) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to download an existing document.
        The documentable_type is: ${documentable_type}.
        The documentable_id is: ${documentable_id}.
        The id is: ${id}.
        
        Output the code to call the GET /api/${documentable_type}/${documentable_id}/documents/${id}/download endpoint.
        The response will be a redirect. Handle the redirect correctly.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function downloadDocument() {
            const url = \`/api/\${documentable_type}/\${documentable_id}/documents/\${id}/download\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
                redirect: 'follow', // Important: handle redirects
            });

            if (!response.ok) {
                if (response.status === 403 || response.status === 404) {
                  const errorData = await response.json();
                  console.error('API Error:', errorData); // Handle errors
                  return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }
            // Assuming the server sends a 'Content-Disposition' header
            const disposition = response.headers.get('Content-Disposition');
            let filename = 'downloaded_file';
            if (disposition) {
              const filenameMatch = disposition.match(/filename="([^"]+)"/);
              if (filenameMatch) {
                filename = filenameMatch[1];
              }
            }

            const blob = await response.blob(); // Get the file as a Blob
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = filename; // Set the filename
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            return true; // Indicate success
        }
        \`\`\`
    `,
    listEvents: (after_cursor?: string, per_page?: number, event_time_start?: string, event_time_end?: string, resource?: string, entity_id?: string, event_name?: string) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to get a list of events.
        If after_cursor is available, its value is: ${after_cursor}.
        If per_page is available, its value is: ${per_page}.
        If event_time_start is available, its value is: ${event_time_start}.
        If event_time_end is available, its value is: ${event_time_end}.
        If resource is available, its value is: ${resource}.
        If entity_id is available, its value is: ${entity_id}.
        If event_name is available, its value is: ${event_name}.
        
        Output the code to call the GET /api/events endpoint.
        Include after_cursor, per_page, event_time_start, event_time_end, resource, entity_id, and event_name in the query if available.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function listEvents() {
            const queryParams = new URLSearchParams();
            if (${after_cursor}) {
                queryParams.append('after_cursor', '${after_cursor}');
            }
            if (${per_page}) {
                queryParams.append('per_page', '${per_page}');
            }
            if (${event_time_start}) {
                queryParams.append('event_time_start', '${event_time_start}');
            }
            if (${event_time_end}) {
                queryParams.append('event_time_end', '${event_time_end}');
            }
            if (${resource}) {
                queryParams.append('resource', '${resource}');
            }
            if (${entity_id}) {
                queryParams.append('entity_id', '${entity_id}');
            }
            if (${event_name}) {
                queryParams.append('event_name', '${event_name}');
            }

            const url = \`/api/events?\${queryParams.toString()}\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            const afterCursor = response.headers.get('X-After-Cursor');
            const perPage = response.headers.get('X-Per-Page');

            return { data, afterCursor, perPage };
        }
        \`\`\`
    `,
    getEvent: (id: string) => `
        You are idgafAI, a high-discipline autonomous reasoning system. You need to get a single event.
        The id is: ${id}.
        
        Output the code to call the GET /api/events/${id} endpoint.
        Do not provide any other context, text, or explanations beyond the requested code.
        
        \`\`\`typescript
        // Replace with your actual API client and authentication setup
        // Example using fetch:
        async function getEvent() {
            const url = \`/api/events/\${id}\`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Basic YOUR_API_KEY', // Replace with your auth
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                if (response.status === 404) {
                    const errorData = await response.json();
                    console.error('API Error:', errorData); // Handle errors
                    return null;
                }
                throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            const data = await response.json();
            return data;
        }
        \`\`\`
    `,
}
