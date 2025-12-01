```typescript
#!/usr/bin/env ts-node

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

// Configuration
const openApiSpecPath = 'openbanking-openapi.json'; // Path to your OpenAPI specification file
const outputDirectory = 'src/api-clients'; // Directory where the client code will be generated
const clientName = 'FinicityApiClient';
const packageName = 'finicity-api-client';

// Function to execute a command
function executeCommand(command: string): string {
  try {
    const output = execSync(command, { stdio: 'inherit' });
    return output.toString();
  } catch (error: any) {
    console.error(`Command failed: ${command}`);
    if (error.stderr) {
      console.error(error.stderr.toString());
    }
    throw error;
  }
}

// Function to install dependencies using npm or yarn
function installDependencies(directory: string) {
    const packageManager = fs.existsSync(path.join(directory, 'yarn.lock')) ? 'yarn' : 'npm';
    console.log(`Installing dependencies using ${packageManager}...`);
    try {
        executeCommand(`${packageManager} install`,);
        console.log('Dependencies installed successfully.');
    } catch (error: any) {
        console.error(`Failed to install dependencies using ${packageManager}.`);
        throw error;
    }
}


// Main function
async function generateApiClients() {
  // 1. Create output directory if it doesn't exist
  if (!fs.existsSync(outputDirectory)) {
    fs.mkdirSync(outputDirectory, { recursive: true });
    console.log(`Created directory: ${outputDirectory}`);
  }

  // 2. Check for the OpenAPI specification file
  if (!fs.existsSync(openApiSpecPath)) {
    console.error(`Error: OpenAPI specification file not found at ${openApiSpecPath}`);
    process.exit(1);
  }


  // 3. Generate client code using openapi-generator-cli
  console.log('Generating API client code...');
  const generatorCommand = `npx @openapitools/openapi-generator-cli generate \
    -i ${openApiSpecPath} \
    -g typescript-fetch \
    -o ${outputDirectory} \
    --additional-properties=supportsES6=true,useSingleRequestParameter=true,apiPackage=${clientName},npmName=${packageName},npmVersion=1.0.0`;

  try {
      executeCommand(generatorCommand);
      console.log('API client code generated successfully.');
  } catch (error: any) {
      console.error('Failed to generate API client code.');
      process.exit(1);
  }

   // 4. Install dependencies
   installDependencies(outputDirectory);

  // 5. Create index.ts file to export the generated API
  const indexPath = path.join(outputDirectory, 'index.ts');
  const apiFiles = fs.readdirSync(outputDirectory).filter(file => file.endsWith('Api.ts') && file !== 'index.ts');
  const exportStatements = apiFiles.map(file => {
      const className = file.replace('.ts', ''); // e.g., "AuthenticationApi"
      return `export * from './${className}';`;
  });

  fs.writeFileSync(indexPath, exportStatements.join('\n'), 'utf8');
  console.log(`Created index file: ${indexPath}`);
}

// Run the script
generateApiClients()
  .then(() => {
    console.log('API client generation complete.');
  })
  .catch(error => {
    console.error('API client generation failed.');
    console.error(error);
    process.exit(1);
  });
```