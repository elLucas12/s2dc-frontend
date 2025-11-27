import { appName, appVersion } from "@/constants/default";
import { useState } from "react";

/**
 * Define método para executar requisições POST com um Bearer Token (opcional).
 * 
 * @param token String com token a ser utilizado nas requisições.
 * @returns Método para requisições e states: carregamento, erro e dados últimos.
 */
export default function useApiPost(token?: string | null) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const executarRequisicao = async (url: string, postData: any) => {
    setLoading(true);
    setError(null);
    // console.log(`[*] POST url "${url}" postData "${JSON.stringify(postData)}"`)
    try {
      let resp;
      if (token) {
        resp = await fetch(url, {
          method: 'POST',
          headers: {
            'Accept': '*/*',
            'Content-Type': 'application/json',
            'User-Agent': `${appName}/${appVersion}`,
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(postData),
        });
      } else {
        resp = await fetch(url, {
          method: 'POST',
          headers: {
            'Accept': '*/*',
            'Content-Type': 'application/json',
            'User-Agent': `${appName}/${appVersion}`,
          },
          body: JSON.stringify(postData),
        });
      }

      // Retorno de erro, se for o caso
      if (!resp.ok) {
        let msg;
        if (resp.status === 401) {
          msg = 'Login Inválido/Não autorizado!';
        } else {
          msg = `Erro HTTP Código ${resp.status}`;
        }
        throw new Error(msg);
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

  return { executarRequisicao, loading, error, data }
}