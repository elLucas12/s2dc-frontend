import { apiUrlLoginFuncionario, apiUrlLoginUsuarioAdministrativo } from "@/constants/api_backend";
import { TipoUsuarioEnum } from "@/constants/default";
import useKeychain from "@/hooks/useKeychain";
import { useState } from "react";
import useApiPost from "./useApiPost";

export default function useApiAuth() {
  const [autenticacaoError, setAutenticacaoError] = useState(null);
  const { getToken, setToken, tokenData } = useKeychain();
  const { executarRequisicao, loading, error, data } = useApiPost();

  /**
   * Verifica se existe um token de acesso no keyring.
   * @returns Token de acesso em string ou nulo.
   */
  const temToken = async (): Promise<boolean> => {
    const keychainToken = await getToken();
    return (keychainToken ? true : false);
  }

  /**
   * Realiza a autenticação de determinando usuário no contexto da API.
   * @param ident Identificador (cpf, para funcionários, e-mail, para admins).
   * @param senha String com senha plana.
   * @param tipoUsuario Tipo de usuário, conforme enum definido 
   *   (FUNCIONARIO ou USUARIO_ADMINISTRATIVO).
   * @returns Retorna o token de acesso do respectivo usuário 
   *   (pode ser acessado pelo hook useKeychain).
   */
  const autenticar = async (ident: string, senha: string, tipoUsuario: TipoUsuarioEnum) => {
    // Verificando se já existe um token armazenado no keyring
    if (await temToken()) {
      // console.warn('Token existente não será substituído...');
      return await getToken();
    }
    // TODO: [Fix] token será gerado em toda chamada (mesmo existindo no ls)

    // Requisição de novo token
    const corpoRequisicao = (
      tipoUsuario === TipoUsuarioEnum.FUNCIONARIO 
      ? { cpf: ident, senha: senha } 
      : { email: ident, senha: senha }
    );
    const urlRequisicao = (
      tipoUsuario === TipoUsuarioEnum.FUNCIONARIO 
      ? apiUrlLoginFuncionario
      : apiUrlLoginUsuarioAdministrativo
    );
    const resp = await executarRequisicao(urlRequisicao, corpoRequisicao);
    if (!resp || error) {
      setAutenticacaoError(error);
      return;
    }

    // Armazenando no keychain e rotornando-o
    setToken(resp.access_token);
    return await getToken();
  };

  return { autenticar, temToken, autenticacaoError, tokenData };
};