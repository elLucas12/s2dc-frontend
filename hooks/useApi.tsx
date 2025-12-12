import { accessTokenKeyName } from '@/constants/default';
import { useState } from 'react';

export default function useApi() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const executarRequisicao = async (url: string) => {
    setLoading(true);
    setError(null);
    const token = localStorage.getItem(accessTokenKeyName);
    try {
      let resp;
      if (token) {
        resp = await fetch(url, {
          method: 'GET',
          headers: {
            'Accept': '*/*',
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${JSON.parse(token)}`,
          },
        });
      } else {
        resp = await fetch(url, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        });
      }

      // Retorno de erro, se for o caso
      if (!resp.ok) {
        throw new Error(`Erro HTTP Código ${resp.status}`);
      }

      const respData = await resp.json();
      setData(respData);
      return respData;
    } catch (error: any) {
      setError(error.message);
      console.error('Erro ao realizar requisição, ', error);
    } finally {
      setLoading(false);
    }
  };

  return { executarRequisicao, data, loading, error };
}