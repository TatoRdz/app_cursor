export interface ApiKey {
  id: string;
  name: string;
  key: string;
  createdAt: string;
  type?: string;
  usage?: number;
}

export type KeyType = 'dev' | 'prod';

