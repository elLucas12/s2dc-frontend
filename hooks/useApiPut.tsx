import { accessTokenKeyName } from "@/constants/default";
import { useState } from "react";

/**
 * Define método para executar requisições PUT com um Bearer Token.
 * 
 * @returns Método para requisições e states: carregamento, erro e dados últimos.
 */
export default function useApiPut() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const executarRequisicao = async (url: string, putData: any) => {
    setLoading(true);
    setError(null);

    const token = localStorage.getItem(accessTokenKeyName);
    // console.log(`[*] POST url "${url}" postData "${JSON.stringify(postData)}"`)
    try {
      let resp;
      if (token) {
        resp = await fetch(url, {
          method: 'PUT',
          headers: {
            'Accept': '*/*',
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${JSON.parse(token)}`,
          },
          body: JSON.stringify(putData),
        });
      } else {
        resp = await fetch(url, {
          method: 'PUT',
          headers: {
            'Accept': '*/*',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(putData),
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