import { FuncionarioSexoEnum, TipoUsuarioEnum, UsuarioInfo, usuarioInfoKeyName } from "@/constants/default";
import useApiAuth from "@/hooks/useApiAuth";
import useApiRegister from "@/hooks/useApiRegister";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography
} from "@mui/material";
import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useCallback, useLayoutEffect, useState } from "react";
import { Dimensions, Platform, StyleSheet, View } from "react-native";

SplashScreen.preventAutoHideAsync();

export default function FormularioRegistrar() {
  const router = useRouter();
  const { autenticar, temToken, autenticacaoError, tokenData } = useApiAuth();
  const { registrar, registrarError, loading } = useApiRegister();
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
    nome: '',
    cpf: '',
    ctps: '',
    senha: '',
    sexo: FuncionarioSexoEnum.NDA,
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
    const resp = await registrar({
      tipoUsuario: TipoUsuarioEnum.FUNCIONARIO,
      infoUsuarioTipado: formData,
    });
    if (!resp) {
      setDialog({
        titulo: 'Falha ao Registrar',
        corpo: 'Consulte o administrador do sistema para mais informações!',
        visivel: true,
      });
      return;
    }
    // Redirecionando funcionário recem registrado
    setDialog({
      titulo: 'Registrado com Sucesso!',
      corpo: '',
      visivel: true,
    });
    await new Promise(resolve => setTimeout(resolve, 2000));
    await redirecionarUsuario(TipoUsuarioEnum.FUNCIONARIO);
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
          
          if (json['cpf'].length != 11) {
            setFormErro("CPF inválido!");
            return;
          }

          lidarSubmissao();
        }}
      >
        <Box sx={styles.container}>
          <Typography variant="h3" sx={styles.title}>
            Registrar-se
          </Typography>
          <Typography variant="subtitle2" sx={styles.subtitle}>
            Preencha o formulário para registrar-se no sistema S2DC
          </Typography>
        </Box>
        <Box sx={styles.container}>
          <TextField
            autoFocus={false}
            required={true}
            variant="filled"
            margin="normal"
            type="text"
            fullWidth={true}
            placeholder="Nome"
            label="Nome"
            id="nome"
            name="nome"
            value={formData.nome}
            onChange={(e) => {
              e.preventDefault();
              setFormData({...formData, nome: e.target.value});
            }}
            autoCapitalize="none"
          />
          <TextField
            autoFocus={false}
            required={true}
            variant="filled"
            margin="normal"
            type="text"
            fullWidth={true}
            placeholder="CPF"
            label="CPF"
            id="cpf"
            name="cpf"
            value={formData.cpf}
            onChange={(e) => {
              e.preventDefault();
              const val = e.target.value;
              if (val.length <= 11) {
                lidarEntrada('cpf', val);
              } 
            }}
            autoCapitalize="none"
          />
          <TextField
            autoFocus={false}
            required={true}
            variant="filled"
            margin="normal"
            type="text"
            fullWidth={true}
            placeholder="Número de CTPS"
            label="CTPS"
            id="ctps"
            name="ctps"
            onChange={(e) => {
              e.preventDefault();
              setFormData({...formData, ctps: e.target.value})
            }}
            value={formData.ctps}
            autoCapitalize="none"
          />
          <FormControl fullWidth sx={{
            marginTop: 2,
          }}>
            <InputLabel id="sexo-label">Sexo</InputLabel>
            <Select
              labelId="sexo"
              id="sexo-select"
              name="sexo"
              value={formData.sexo}
              label="Sexo"
              onChange={(e) => {
                e.preventDefault();
                setFormData({...formData, sexo: e.target.value});
              }}
            >
              <MenuItem value={FuncionarioSexoEnum.NDA}>Não Marcado</MenuItem>
              <MenuItem value={FuncionarioSexoEnum.MASC}>Masculino</MenuItem>
              <MenuItem value={FuncionarioSexoEnum.FEM}>Feminino</MenuItem>
              <MenuItem value={FuncionarioSexoEnum.OUTRO}>Outros</MenuItem>
            </Select>
          </FormControl>
          <TextField
            autoFocus={false}
            required={true}
            variant="filled"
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
          }}>
            <Button 
              variant="contained" 
              type='submit'
              sx={{
                margin: 'auto',
                marginTop: 5,
              }}
            >Registrar</Button>
          </Box>
          <Typography variant="body2" sx={styles.error}>
            {formErro}
          </Typography>
        </Box>
        {registrarError && <Typography sx={styles.error}>{registrarError}</Typography>}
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
        minWidth: 300,
      },
      containerInput: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 2,
        margin: 'auto',
        resizeMode: 'resize',
        minWidth: 300,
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