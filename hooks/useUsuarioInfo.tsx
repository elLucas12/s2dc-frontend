import { apiUrlFuncionario, apiUrlUsuarioAdministrativo } from "@/constants/api_backend";
import { TipoUsuarioEnum, UsuarioInfo, accessTokenKeyName, usuarioInfoKeyName } from "@/constants/default";
import { useRouter } from "expo-router";
import { useLayoutEffect, useState } from "react";
import useApi from "./useApi";
import useApiAuth from "./useApiAuth";
import useApiPost from "./useApiPost";
import useApiPut from "./useApiPut";

export default function useUsuarioInfo() {
  const [usuarioInfoState, setUsuarioInfoState] = useState(new UsuarioInfo());
  const { autenticar, temToken, autenticacaoError, tokenData } = useApiAuth();
  const [isInit, setIsInit] = useState(true);
  const router = useRouter();
  const { executarRequisicao, data, loading, error } = useApi();
  const { 
    executarRequisicao: executarRequisicaoPost, 
    loading: loadingPost, 
    error: errorPost, 
    data: dataPost,
  } = useApiPost();
  const { 
    executarRequisicao: executarRequisicaoPut, 
    loading: loadingPut,
    error: errorPut, 
    data: dataPut,
  } = useApiPut();

  // Definindo valores locais
  useLayoutEffect(() => {
    const init = async () => {
      const usuarioInfo = localStorage.getItem(usuarioInfoKeyName);
      if (usuarioInfo) {
        const usuarioInfoObj: UsuarioInfo = JSON.parse(usuarioInfo);
        setUsuarioInfoState(usuarioInfoObj);
      }
      await getUsuarioInfo();
    };
    if (isInit) init();
  }, [usuarioInfoKeyName, setUsuarioInfoState]);
  
  /**
   * Define valores locais (localStorage) e valores remotos no localStorage
   */
  const setLocalStorageValues = async () => {
    const usuarioInfo = localStorage.getItem(usuarioInfoKeyName);
    if (usuarioInfo) {
      const usuarioInfoObj: UsuarioInfo = JSON.parse(usuarioInfo);
      setUsuarioInfoState(usuarioInfoObj);
    }
  };

  /**
   * Redireciona para a página de login e apaga dados do localStorage.
   */
  const resetarRedirecionar = async () => {
    localStorage.removeItem(accessTokenKeyName);
    localStorage.removeItem(usuarioInfoKeyName);
    router.push({
      pathname: '/',
    });
  }

  /**
   * Consulta informações cadastrais do usuário (conforme tipo).
   * @returns Atualiza o state 'data' e retorna os dados.
   */
  const getUsuarioInfo = async () => {
    // Atualizando com dados remotos (com token existente)
    if (await temToken()) {
      const respData = await executarRequisicao(
        (usuarioInfoState.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO
          ? apiUrlFuncionario
          : apiUrlUsuarioAdministrativo)
      );

      /*
       * Verifica existência de erros e valores resultantes de requisição, além de
       * verificar se existem valores locais de usuário.
       * -> avança caso não existam ou ocorram erros.
      */
      if (!respData || error) {
        if (!(usuarioInfoState.infoFuncionario.id === 0 && usuarioInfoState.infoUsuarioAdministrativo.id === 0)) {
          resetarRedirecionar();
        }
        return;
      }
      
      const usuarioInfoObj = usuarioInfoState;
      if (usuarioInfoState.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO) {
        usuarioInfoObj.infoFuncionario = respData;
      } else {
        usuarioInfoObj.infoUsuarioAdministrativo = respData;
      }
      setUsuarioInfoState(usuarioInfoObj);
      return usuarioInfoObj;
    }

    // TODO: Fazer autenticação com armazenamento de (ident, senha) localmente
    // Redireciona para página de login e apaga dados do localStorage
    await resetarRedirecionar();
  };

  const setUsuarioInfo = async (usuarioInfo: UsuarioInfo, isAtualizacao?: boolean) => {
    // realizando requisição POST ao endpoint de informações correto
    let respDataObj;
    if (isAtualizacao) {
      if (usuarioInfoState.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO) {
        respDataObj = await executarRequisicaoPut(
          apiUrlFuncionario,
          usuarioInfo.infoFuncionario,
        );
        console.log(usuarioInfo.infoFuncionario);
        console.log(respDataObj);
      } else {
        respDataObj = await executarRequisicaoPut(
          apiUrlUsuarioAdministrativo,
          usuarioInfo.infoUsuarioAdministrativo,
        );
      }
    } else {
      if (usuarioInfoState.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO) {
        respDataObj = await executarRequisicaoPost(
          apiUrlFuncionario,
          usuarioInfo.infoFuncionario,
        );
      } else {
        respDataObj = await executarRequisicaoPost(
          apiUrlUsuarioAdministrativo,
          usuarioInfo.infoUsuarioAdministrativo,
        );
      }
    }

    if (!respDataObj || error) {
      console.error("[ERRO setUsuarioInfo]", respDataObj, error);
      return;
    }

    // Guardando no armazenamento local e state
    let usuarioInfoObj: UsuarioInfo = usuarioInfoState;
    if (usuarioInfoState.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO) {
      usuarioInfoObj.infoFuncionario = respDataObj;
    } else {
      usuarioInfoObj.infoUsuarioAdministrativo = respDataObj;
    }

    localStorage.setItem(usuarioInfoKeyName, JSON.stringify(usuarioInfoObj));
    setUsuarioInfoState(usuarioInfoObj);
    return usuarioInfoObj;
  };

  return { getUsuarioInfo, setUsuarioInfo, loading, error, usuarioInfoState };
}