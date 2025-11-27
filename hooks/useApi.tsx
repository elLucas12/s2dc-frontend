import { useState } from 'react';

export default function useApi(token?: string | null) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const executarRequisicao = async (url: string) => {
    setLoading(true);
    setError(null);
    try {
      let resp;
      if (token) {
        resp = await fetch(url, {
          method: 'GET',
          headers: {
            'Accept': '*/*',
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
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
      setData(data);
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