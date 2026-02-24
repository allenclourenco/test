import {
  SecretsManagerClient,
  CreateSecretCommand,
  GetSecretValueCommand,
  UpdateSecretCommand,
  DeleteSecretCommand,
} from "@aws-sdk/client-secrets-manager";

const client = new SecretsManagerClient({ region: process.env.AWS_REGION! });

export interface OAuthTokens {
  access_token: string;
  refresh_token?: string;
  expires_at?: number; // Unix timestamp
  token_type?: string;
  scope?: string;
}

/**
 * Store OAuth tokens in AWS Secrets Manager.
 * Returns the secret name/ARN to store as reference in the DB.
 */
export async function storeOAuthTokens(
  secretName: string,
  tokens: OAuthTokens
): Promise<string> {
  const secretString = JSON.stringify(tokens);

  try {
    // Try to update first (if secret already exists)
    await client.send(
      new UpdateSecretCommand({
        SecretId: secretName,
        SecretString: secretString,
      })
    );
  } catch (err: any) {
    if (err.name === "ResourceNotFoundException") {
      // Create new secret
      await client.send(
        new CreateSecretCommand({
          Name: secretName,
          SecretString: secretString,
          Description: "OAuth credentials for analytics integration",
        })
      );
    } else {
      throw err;
    }
  }

  return secretName;
}

/**
 * Retrieve OAuth tokens from AWS Secrets Manager.
 */
export async function getOAuthTokens(
  secretName: string
): Promise<OAuthTokens> {
  const response = await client.send(
    new GetSecretValueCommand({ SecretId: secretName })
  );

  if (!response.SecretString) {
    throw new Error(`Secret ${secretName} has no string value`);
  }

  return JSON.parse(response.SecretString) as OAuthTokens;
}

/**
 * Delete OAuth tokens when user disconnects an integration.
 */
export async function deleteOAuthTokens(secretName: string): Promise<void> {
  await client.send(
    new DeleteSecretCommand({
      SecretId: secretName,
      ForceDeleteWithoutRecovery: true,
    })
  );
}

/**
 * Build a consistent secret name for a data source.
 * Format: analytics/{accountId}/{dataSourceType}/{dataSourceId}
 */
export function buildSecretName(
  accountId: string,
  dataSourceType: string,
  dataSourceId: string
): string {
  return `analytics/${accountId}/${dataSourceType}/${dataSourceId}`;
}
