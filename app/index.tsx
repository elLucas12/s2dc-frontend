import FormularioLogin from "@/components/FormularioLogin";
import useApiAuth, { TIPO_USUARIO } from "@/hooks/useApiAuth";
import { Redirect } from "expo-router";
import React from "react";
import { View } from "react-native";

export default function Index() {
  const { autenticar, temToken, autenticacaoError, tokenData } = useApiAuth();

  // Verificando quais redirecionamentos fazer.
  if (tokenData) {
    const usuarioInfo = localStorage.getItem('usuario-info');
    if (usuarioInfo) {
      const usuarioInfoObj = JSON.parse(usuarioInfo);
      switch (usuarioInfoObj.tipoUsuario) {
        case TIPO_USUARIO.FUNCIONARIO:
          return <Redirect href={"/(tabs)/minhasinformacoes"} />;
        case TIPO_USUARIO.USUARIO_ADMINISTRATIVO:
          return <Redirect href={"/(tabs)/processos"} />;
        default:
          console.error('Tipo de usuário inválido!');
          break;
      }
    }
    console.warn('[root-INDEX] Índice usuario-info não encontrado no ls');
  }

  return (
    <View>
      <FormularioLogin />
    </View>
  );
}
