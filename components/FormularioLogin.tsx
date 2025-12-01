import { TipoUsuarioEnum, UsuarioInfo, usuarioInfoKeyName } from "@/constants/default";
import useApiAuth from "@/hooks/useApiAuth";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useCallback, useLayoutEffect, useState } from "react";
import { Dimensions, Platform, StyleSheet, View } from "react-native";

SplashScreen.preventAutoHideAsync();

export default function FormularioLogin() {
  const router = useRouter();
  const { autenticar, temToken, autenticacaoError, tokenData } = useApiAuth();
  const [carregado, setCarregado] = useState(false);
  const [usuarioInfo, setUsuarioInfo] = useState(new UsuarioInfo());
  const [temDadosLocais, setTemDadosLocais] = useState(false);
  const [formErro, setFormErro] = useState('');
  const [dialog, setDialog] = useState({
    visivel: false,
    titulo: '',
    corpo: '',
  });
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
      try {
        if (await temToken()) {
          let lsUsuarioInfo = localStorage.getItem(usuarioInfoKeyName);
          if (lsUsuarioInfo) {
            setUsuarioInfo(JSON.parse(lsUsuarioInfo));
            setTemDadosLocais(true);
          } else {
            setTemDadosLocais(false);
          }
        }
      } catch (error: any) {
        console.warn(error);
      } finally {
        setCarregado(true);
      }
    }
    if (!carregado) init();
  }, [temToken, setCarregado, setUsuarioInfo, setTemDadosLocais]);

  const onLayoutRootView = useCallback (async () => {
    if (carregado) {
      await SplashScreen.hideAsync();
      
      // Redireciona caso existam dados locais
      if (temDadosLocais) {
        await redirecionarUsuario(usuarioInfo.tipoUsuario);
      }
    }
  }, [carregado, temDadosLocais]);

  // Não carrega componente caso esteja carregando
  if (!carregado) {
    return null;
  }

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
      return;
    }

    // dialog de erro
    setDialog({
      visivel: true,
      titulo: 'Falha ao entrar',
      corpo: (autenticacaoError === 'Login Inválido/Não autorizado!'
        ? 'Login e senha inválidos! Tente novamente com outras credenciais.'
        : 'Falha desconhecida ao logar, favor entrar em contato com administrador do sistema.'
      )
    });

    // sleep 2seg.
    // await new Promise(resolve => setTimeout(resolve, 2000));
  };

  return (
    <View 
      onLayout={() => onLayoutRootView()} 
    >
      <Box 
        component="form"
        sx={{
          display: 'flex',
          flexDirection: 'column',
        }}
        onSubmit={(e) => {
          e.preventDefault();

          const json: { [key: string]: any } = {};
          const dados = new FormData(e.currentTarget);
          dados.forEach((val, key) => {
            json[key] = val;
          });
          if (isLoginAdministrativo) {
            if (!json['email'].includes('@')) {
              setFormErro("Email inválido!");
              return;
            }
          } else {
            if (json['cpf'].length != 11) {
              setFormErro("CPF inválido!");
              return;
            }
          }

          lidarSubmissao();
        }}
      >
        <Box sx={styles.container}>
          <Typography variant="h3" sx={styles.title}>
            Entrar no Sistema
          </Typography>
          <Typography variant="subtitle2" sx={styles.subtitle}>
            Preencha o formulário para entrar no sistema S2DC
          </Typography>
        </Box>
        <Box sx={styles.container}>
          {isLoginAdministrativo ?
            <TextField
              autoFocus={false}
              required={true}
              variant="standard"
              margin="normal"
              type="email"
              fullWidth={true}
              placeholder="Email"
              label="Email"
              id="email"
              name="email"
              value={formData.ident}
              onChange={(e) => {
                e.preventDefault();
                const val = e.target.value;
                if (val.length <= 256) {
                  lidarEntrada('ident', val);
                }
              }}
              autoCapitalize="none"
            />
            : 
            <TextField
              autoFocus={false}
              required={true}
              variant="standard"
              margin="normal"
              type="text"
              fullWidth={true}
              placeholder="CPF"
              label="CPF"
              id="cpf"
              name="cpf"
              value={formData.ident}
              onChange={(e) => {
                e.preventDefault();
                const val = e.target.value;
                if (val.length <= 11) {
                  lidarEntrada('ident', val);
                } 
              }}
              autoCapitalize="none"
            />
          }
          <TextField
            autoFocus={false}
            required={true}
            variant="standard"
            margin="normal"
            type="password"
            fullWidth={true}
            placeholder="Senha"
            label="Senha"
            id="senha"
            name="senha"
            onChange={(e) => {
              e.preventDefault();
              const val = e.target.value;
              if (val.length <= 64) {
                lidarEntrada('senha', val);
              }
            }}
            value={formData.senha}
            autoCapitalize="none"
          />
          <Box sx={{
            margin: 'auto',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: 2,
            verticalAlign: 'center',
          }}>
            <Typography variant="body1" sx={{
              margin: 'auto',
              marginRight: 0,
            }}>Login Administrativo?</Typography>
            <Switch 
              sx={{
                margin: 'auto',
                marginLeft: 0,
              }}
              value={isLoginAdministrativo}
              disabled={false}
              onChange={() => setIsLoginAdministrativo(isLoginAdministrativo => !isLoginAdministrativo)}
            />
          </Box>
          <Box sx={{
            margin: 'auto',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
          }}>
            <Button 
              variant="contained" 
              type='submit'
              sx={{
                margin: 'auto',
                marginTop: 5,
              }}
            >Entrar</Button>
          </Box>
          <Typography variant="body2" sx={styles.error}>
            {formErro}
          </Typography>
        </Box>
        {autenticacaoError && <Typography sx={styles.error}>{autenticacaoError}</Typography>}
      </Box>
      
      <Dialog
        open={dialog.visivel}
        onClose={() => setDialog({...dialog, visivel: false})}
      >
        <DialogTitle>{dialog.titulo}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {dialog.corpo}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog({...dialog, visivel: false})}>
            Entendido
          </Button>
        </DialogActions>
      </Dialog>
    </View>
  );
}

const styles = StyleSheet.create({
  ...Platform.select({
    web: {
      container: {
        margin: 'auto',
        resizeMode: 'resize',
        minWidth: 600,
      },
      containerInput: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 2,
        margin: 'auto',
        resizeMode: 'resize',
        minWidth: 600,
      },
    },
    default: {
      container: {
        margin: 'auto',
        resizeMode: 'resize',
      },
      containerInput: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 2,
        margin: 'auto',
        minWidth: Dimensions.get('window').width - 10,
        resizeMode: 'stretch',
      },
    },
  }),
  title: {
    marginTop: 5,
    marginBottom: 3,
    textAlign: 'center',
  },
  error: {
    padding: 5, 
    textAlign: 'center', 
    color: 'red',
  },
  container: {
    margin: 'auto',
  },
  containerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
  },
  subtitle: {
    textAlign: 'center',
  },
});