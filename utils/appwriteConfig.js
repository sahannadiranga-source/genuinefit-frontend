
import { Client, Account, Databases } from 'appwrite';

export const appwrite = {
  endpoint: 'https://fra.cloud.appwrite.io/v1', 
  projectId: '687676d3002af64cc541',
};

const client = new Client()
  .setEndpoint(appwrite.endpoint)
  .setProject(appwrite.projectId);

export const account = new Account(client);
export const databases = new Databases(client);
