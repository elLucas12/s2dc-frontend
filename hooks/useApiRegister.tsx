import { apiUrlRegistrarFuncionario, apiUrlRegistrarUsuarioAdministrativo } from "@/constants/api_backend";
import { TipoUsuarioEnum } from "@/constants/default";
import { useState } from "react";
import useApiPost from "./useApiPost";

export default function useApiRegister() {
  const [registrarError, setRegistrarError] = useState(null);
  const { executarRequisicao, loading, error, data } = useApiPost();

  const registrar = async ({
    tipoUsuario,
    infoUsuarioTipado,
  }: {
    tipoUsuario: TipoUsuarioEnum,
    infoUsuarioTipado: any,
  }) => {
    const urlRequisicao = (
      tipoUsuario === TipoUsuarioEnum.FUNCIONARIO 
      ? apiUrlRegistrarFuncionario
      : apiUrlRegistrarUsuarioAdministrativo
    );
    const resp = await executarRequisicao(urlRequisicao, infoUsuarioTipado);
    if (!resp || error) {
      setRegistrarError(error);
      return false;
    }
    return true;
  };

  return { registrar, registrarError, loading };
};