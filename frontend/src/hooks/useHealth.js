'use client';

import { useState, useEffect } from 'react';
import { ApiService } from '../services/api';

export function useHealth() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await ApiService.health.check();
      if (response && response.success) {
        setHealth(response.data);
      } else {
        setError(response.message || 'Unable to connect to backend API');
        setHealth(null);
      }
    } catch (err) {
      setError(err.message);
      setHealth(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
    // Re-check every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return {
    health,
    loading,
    error,
    refetch: checkHealth
  };
}
