// Shared storage for API keys
// In production, replace this with a proper database

export interface ApiKey {
  id: string;
  name: string;
  key: string;
  createdAt: string;
}

let apiKeys: ApiKey[] = [];

export function getAllKeys(): ApiKey[] {
  return apiKeys;
}

export function getKeyById(id: string): ApiKey | undefined {
  return apiKeys.find((k) => k.id === id);
}

export function createKey(name: string): ApiKey {
  const key = `sk_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
  
  const newKey: ApiKey = {
    id: Date.now().toString(),
    name: name.trim(),
    key,
    createdAt: new Date().toISOString(),
  };

  apiKeys.push(newKey);
  return newKey;
}

export function updateKey(id: string, name: string): ApiKey | null {
  const index = apiKeys.findIndex((k) => k.id === id);
  
  if (index === -1) {
    return null;
  }

  apiKeys[index] = {
    ...apiKeys[index],
    name: name.trim(),
  };

  return apiKeys[index];
}

export function deleteKey(id: string): boolean {
  const index = apiKeys.findIndex((k) => k.id === id);
  
  if (index === -1) {
    return false;
  }

  apiKeys.splice(index, 1);
  return true;
}

