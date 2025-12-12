import { apiUrlTemplateLinkPublico } from '@/constants/api_backend';
import { InfoFuncionario } from '@/constants/default';
import useApi from '@/hooks/useApi';
import useApiPost from '@/hooks/useApiPost';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField, Typography } from '@mui/material';
import * as SplashScreen from 'expo-splash-screen';
import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import FuncionarioNaoEncontrado from './FuncionarioNaoEncontrado';
import FuncionarioView from './FuncionarioView';

SplashScreen.preventAutoHideAsync();

export default function Funcionario({ funcionarioId }: { funcionarioId: number }) {
  const [carregado, setCarregado] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [chavePassou, setChavePassou] = useState(false);
  const [dialog, setDialog] = useState({
    visivel: false,
    titulo: '',
    corpo: '',
  });
  const [chaveAlfanumerica, setChaveAlfanumerica] = useState('');
  const { 
    executarRequisicao: executarRequisicaoPost, 
    loading: loadingPost, 
    error: errorPost,
    data: dataPost
  } = useApiPost();
  const { 
    executarRequisicao: executarRequisicaoGet, 
    data: dataGet, 
    loading: loadingGet, 
    error: errorGet 
  } = useApi();
  const [existe, setExiste] = useState(false);
  const [infoFuncionario, setInfoFuncionario] = useState(new InfoFuncionario());

  useEffect(() => {
    const fetchFuncionario = async () => {
      try {
        // GET rota de informações de link público
        // Retorna se o funcionário tem link público (bool)
        const respData = await executarRequisicaoGet(
          apiUrlTemplateLinkPublico(funcionarioId)
        );
        if (respData && respData.linkPublicoAtivo) {
          setExiste(true);
        } else {
          throw new Error(`Requisição GET de link público para ID ${funcionarioId} falhou!`);
        }
      } catch (error) {
        console.warn(error);
        // setExiste(false);
      } finally {
        setCarregado(true);
      }
    }
    if (!carregado) fetchFuncionario();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (carregado) {
      await SplashScreen.hideAsync();
    }
  }, [carregado]);

  const forcarReload = () => {
    setReloadKey(prev => prev + 1);
  }

  const lidarSubmissao = async () => {
    // requisição de dados do funcionário com chave
    const resp = await executarRequisicaoPost(
      apiUrlTemplateLinkPublico(funcionarioId),
      {
        chaveAlfanumerica: chaveAlfanumerica,
      }
    );
    if (resp) {
      setInfoFuncionario(resp);
      setExiste(true);
      setChavePassou(true); // permite retorno de info de funcionário
    } else {
      setDialog({
        visivel: true,
        titulo: 'Chave Alfanumérica Inválida',
        corpo: 'Digite a chave alfanumérica correta para acessar os dados clínicos!',
      });
    }
  }

  if (chavePassou && carregado) {
    return (
      <FuncionarioView infoFuncionario={infoFuncionario} />
    );
  }

  if (!existe && carregado) {
    return (
      <FuncionarioNaoEncontrado />
    );
  }

  return (
    <View onLayout={onLayoutRootView}>
      <Box 
        component="form"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          mt: 4,
        }}
        onSubmit={(e) => {
          e.preventDefault();
          lidarSubmissao();
        }}
      >
        <Box sx={{
          margin: 'auto',
          textAlign: 'center',
        }}>
          <Typography variant="h3">
            Senha Alfanumérica
          </Typography>
          <Typography variant="subtitle2">
            Digite a senha alfanumérica do cadastro clínico!
          </Typography>
        </Box>
        <Box sx={{
          margin: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          <TextField
            autoFocus={false}
            required={true}
            variant="standard"
            margin="normal"
            type="password"
            fullWidth={true}
            placeholder="Chave Alfanumérica"
            label="Chave Alfanumérica"
            id="chaveAlfanumerica"
            name="chaveAlfanumerica"
            onChange={(e) => {
              e.preventDefault();
              setChaveAlfanumerica(e.target.value);
            }}
            value={chaveAlfanumerica}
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
              loading={loadingPost}
              disabled={loadingPost}
            >
              {loadingPost ? 'Aguardando...' : 'Enviar'}
            </Button>
          </Box>
        </Box>
        {errorGet && <Typography color='error'>{errorGet}</Typography>}
        {errorPost && <Typography color='error'>{errorPost}</Typography>}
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