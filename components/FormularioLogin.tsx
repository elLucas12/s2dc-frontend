import useApiAuth, { TIPO_USUARIO } from "@/hooks/useApiAuth";
import { Box, Button, Switch, Text, TextInput } from "@react-native-material/core";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { StyleSheet } from "react-native";

export default function FormularioLogin() {
  const router = useRouter();
  const { autenticar, temToken, autenticacaoError, tokenData } = useApiAuth();
  const [isLoginAdministrativo, setIsLoginAdministrativo] = useState(false);
  const [formData, setFormData] = useState({
    ident: '',
    senha: '',
  });

  const lidarEntrada = (campo: string, entrada: any) => {
    setFormData({
      ...formData,
      [campo]: entrada
    });
  };

  const lidarSubmissao = async () => {
    const tipoUsuario = isLoginAdministrativo ? TIPO_USUARIO.USUARIO_ADMINISTRATIVO : TIPO_USUARIO.FUNCIONARIO;

    // Realiza a autenticação do usuário
    const token = await autenticar(formData.ident, formData.senha, tipoUsuario);
    if (token) {
      // Armazenando informações de usuário para renderização e telas
      const lsInfoUsuario = localStorage.getItem('usuario-info');
      localStorage.setItem(
        'usuario-info', 
        JSON.stringify((lsInfoUsuario 
          ? { ...JSON.parse(lsInfoUsuario), tipoUsuario: TIPO_USUARIO.FUNCIONARIO }
          : { tipoUsuario: TIPO_USUARIO.FUNCIONARIO }
        )),
      );

      // Roteando para caminho correto, conforme tipo de usuário
      switch (tipoUsuario) {
        case TIPO_USUARIO.FUNCIONARIO:
          router.push({
            pathname: "/(tabs)/minhasinformacoes",
            // params: {token: token}, // minhasinformacoes já recebe pelo getToken
          });
          break;
        case TIPO_USUARIO.USUARIO_ADMINISTRATIVO:
          router.push({
            pathname: "/(tabs)/processos",
          });
        default:
          console.error('Tipo de usuário inválido!');
          break;
      }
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
      </Box>
      <Box style={styles.container}>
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
      {autenticacaoError && <Text style={{padding: 25, textAlign: 'center', color: 'red'}}>{autenticacaoError}</Text>}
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
  }
});