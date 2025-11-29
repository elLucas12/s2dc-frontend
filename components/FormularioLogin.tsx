import { TipoUsuarioEnum, UsuarioInfo, usuarioInfoKeyName } from "@/constants/default";
import useApiAuth from "@/hooks/useApiAuth";
import { Box, Button, Switch, Text, TextInput } from "@react-native-material/core";
import { useRouter } from "expo-router";
import React, { useLayoutEffect, useState } from "react";
import { StyleSheet } from "react-native";

export default function FormularioLogin() {
  const router = useRouter();
  const { autenticar, temToken, autenticacaoError, tokenData } = useApiAuth();
  const [isLoginAdministrativo, setIsLoginAdministrativo] = useState(false);
  const [formData, setFormData] = useState({
    ident: '',
    senha: '',
  });

  const redirecionarUsuario = async (tipoUsuario: TipoUsuarioEnum) => {
    switch (tipoUsuario) {
      case TipoUsuarioEnum.FUNCIONARIO:
        router.push({
          pathname: "/(tabs)/minhasinformacoes",
          // params: {token: token}, // minhasinformacoes já recebe pelo getToken
        });
        break;
      case TipoUsuarioEnum.USUARIO_ADMINISTRATIVO:
        router.push({
          pathname: "/(tabs)/processos",
        });
      default:
        console.error('Tipo de usuário inválido!');
        break;
    }
  }

  useLayoutEffect(() => {
    const init = async () => {
      if (await temToken()) {
        let lsUsuarioInfo = localStorage.getItem(usuarioInfoKeyName);
        if (lsUsuarioInfo) {
          const usuarioInfo: UsuarioInfo = JSON.parse(lsUsuarioInfo);
          await redirecionarUsuario(usuarioInfo.tipoUsuario);
        }
      }
    }
  }, [temToken, router]);

  const lidarEntrada = (campo: string, entrada: any) => {
    setFormData({
      ...formData,
      [campo]: entrada
    });
  };

  const lidarSubmissao = async () => {
    const tipoUsuario = isLoginAdministrativo ? TipoUsuarioEnum.USUARIO_ADMINISTRATIVO : TipoUsuarioEnum.FUNCIONARIO;

    // Realiza a autenticação do usuário
    const token = await autenticar(formData.ident, formData.senha, tipoUsuario);
    if (token) {
      // Armazenando informações de usuário para renderização e telas
      const lsUsuarioInfo = localStorage.getItem(usuarioInfoKeyName);
      let usuarioInfo: UsuarioInfo = (lsUsuarioInfo ? JSON.parse(lsUsuarioInfo) : new UsuarioInfo());
      usuarioInfo.tipoUsuario = tipoUsuario;
      
      // tupla (ident, senha)
      if (usuarioInfo.tipoUsuario === TipoUsuarioEnum.USUARIO_ADMINISTRATIVO) {
        usuarioInfo.infoUsuarioAdministrativo.email = formData.ident;
        usuarioInfo.infoUsuarioAdministrativo.senha = formData.senha;
      } else {
        usuarioInfo.infoFuncionario.cpf = formData.ident;
        usuarioInfo.infoFuncionario.senha = formData.senha;
      }
      localStorage.setItem(
        usuarioInfoKeyName, 
        JSON.stringify(usuarioInfo),
      );

      // Roteando para caminho correto, conforme tipo de usuário
      await redirecionarUsuario(tipoUsuario);
    }
  };

  return (
    <Box style={{
      display: 'flex',
      flexDirection: 'column',
    }}>
      <Box style={styles.container}>
        <Text variant="h3" style={styles.title}>
          Entrar no Sistema
        </Text>
        <Text variant="subtitle2" style={styles.subtitle}>
          Preencha o formulário para entrar no sistema S2DC
        </Text>
      </Box>
      <Box style={styles.container}>
        {isLoginAdministrativo ?
          <TextInput 
            variant="standard"
            placeholder="Email"
            value={formData.ident}
            onChangeText={(text) => lidarEntrada('ident', text)}
            keyboardType="email-address"
            inputMode="email"
            autoCapitalize="none"
          />
          : 
          <TextInput 
            variant="standard"
            placeholder="CPF"
            value={formData.ident}
            onChangeText={(text) => lidarEntrada('ident', text)}
            autoCapitalize="none"
            inputMode="numeric"
          />
        }
        <TextInput 
          variant="standard"
          placeholder="Senha"
          value={formData.senha}
          onChangeText={(text) => lidarEntrada('senha', text)}
          secureTextEntry={true}
        />
        <Box style={styles.containerInput}>
          <Text>Login Administrativo?</Text>
          <Switch 
            value={isLoginAdministrativo}
            disabled={false}
            onValueChange={() => setIsLoginAdministrativo(isLoginAdministrativo => !isLoginAdministrativo)}
            style={styles.switch}
          />
        </Box>
        <Button 
          variant="contained" 
          title={'Entrar'} 
          onPress={lidarSubmissao} 
          onTouchStart={lidarSubmissao}
          onPressOut={(e) => e.preventDefault()}
        />
      </Box>
      {autenticacaoError && <Text style={styles.error}>{autenticacaoError}</Text>}
    </Box>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 'auto',
  },
  containerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
  },
  switch: {
    marginLeft: 10,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  error: {
    padding: 25, 
    textAlign: 'center', 
    color: 'red',
  },
});