// src/hooks/useApi.ts
import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:3001/api';

// ==================== TYPE DEFINITIONS ====================

export interface Document {
  id: string;
  name: string;
  parent_id?: string | null;
  type: 'section' | 'folder' | 'page';
  title?: string;
  content?: string;
  last_saved?: string;
  created_at?: string;
  items?: Document[];
}

export interface Credential {
  id: string;
  app_name: string;
  app_link: string;
  username: string;
  password: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
  id: number;
  username: string;
  theme: string;
  updated_at?: string;
}

// ==================== HELPER FUNCTIONS ====================

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  return String(error);
};

// ==================== DOCUMENTS API ====================

export const useDocuments = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/documents`);
      const data = await response.json();
      setDocuments(data);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const createDocument = async (document: any) => {
    try {
      const response = await fetch(`${API_URL}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(document),
      });
      const data = await response.json();
      await fetchDocuments();
      return data;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  const updateDocument = async (id: string, updates: any) => {
    try {
      const response = await fetch(`${API_URL}/documents/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await response.json();
      await fetchDocuments();
      return data;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  const deleteDocument = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/documents/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      await fetchDocuments();
      return data;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  return {
    documents,
    loading,
    error,
    createDocument,
    updateDocument,
    deleteDocument,
    refetch: fetchDocuments,
  };
};

// ==================== CREDENTIALS API ====================

export const useCredentials = () => {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCredentials = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/credentials`);
      const data = await response.json();
      setCredentials(data);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCredentials();
  }, []);

  const createCredential = async (credential: any) => {
    try {
      const response = await fetch(`${API_URL}/credentials`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credential),
      });
      const data = await response.json();
      await fetchCredentials();
      return data;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  const updateCredential = async (id: string, updates: any) => {
    try {
      const response = await fetch(`${API_URL}/credentials/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await response.json();
      await fetchCredentials();
      return data;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  const deleteCredential = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/credentials/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      await fetchCredentials();
      return data;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  return {
    credentials,
    loading,
    error,
    createCredential,
    updateCredential,
    deleteCredential,
    refetch: fetchCredentials,
  };
};

// ==================== USER SETTINGS API ====================

export const useSettings = () => {
  const [settings, setSettings] = useState<UserSettings>({
    id: 1,
    username: '',
    theme: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/settings`);
      const data = await response.json();
      setSettings(data);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const updateSettings = async (newSettings: {
    username?: string;
    theme?: string;
  }) => {
    try {
      const response = await fetch(`${API_URL}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings),
      });
      const data = await response.json();
      await fetchSettings();
      return data;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  return {
    settings,
    loading,
    error,
    updateSettings,
    refetch: fetchSettings,
  };
};
