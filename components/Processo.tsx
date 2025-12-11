import { apiUrlTemplateAprovarProc, apiUrlTemplateCancelarProc } from '@/constants/api_backend';
import { EventoProcAceite, ProcAceite, TipoUsuarioEnum, UsuarioInfo } from '@/constants/default';
import useApi from '@/hooks/useApi';
import useUsuarioInfo from '@/hooks/useUsuarioInfo';
import ApprovalIcon from '@mui/icons-material/Approval';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CancelIcon from '@mui/icons-material/Cancel';
import CreateIcon from '@mui/icons-material/Create';
import EventIcon from '@mui/icons-material/Event';
import { AppBar, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Icon, IconButton, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import { useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { View } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function Processo({ procAceiteId }: { procAceiteId: number }) {
  const [carregado, setCarregado] = useState(false);
  const router = useRouter();
  const [tipoUsuario, setTipoUsuario] = useState(TipoUsuarioEnum.FUNCIONARIO);
  const { getUsuarioInfo, setUsuarioInfo, loading, error, usuarioInfoState } = useUsuarioInfo();
  const { executarRequisicao, data, loading: loadingGet, error: errorGet } = useApi();
  const [procAceite, setProcAceite] = useState(new ProcAceite());
  const [dialog, setDialog] = useState({
    visivel: false,
    titulo: '',
    corpo: '',
  });
  const [reloadKey, setReloadKey] = useState(0);

  useLayoutEffect(() => {
    const init = async () => {
      try {
        const usuarioInfo: UsuarioInfo | undefined = await getUsuarioInfo();
        if (usuarioInfo) {
          let procAceiteAux;
          if (usuarioInfo.tipoUsuario === TipoUsuarioEnum.USUARIO_ADMINISTRATIVO) {
            setTipoUsuario(TipoUsuarioEnum.USUARIO_ADMINISTRATIVO);
            procAceiteAux = usuarioInfo.infoUsuarioAdministrativo.procsAceite.filter((proc) => proc.id === procAceiteId)[0];
          } else {
            procAceiteAux = usuarioInfo.infoFuncionario.cadastrosClinicos.filter((cad) => cad.procAceite.id === procAceiteId)[0].procAceite;
          }
          
          // armazenando informações atualizadas e/ou locais
          setProcAceite(procAceiteAux);
        }
      } catch (error) {
        console.warn(error);
      } finally {
        setCarregado(true);
      }
    }
    if (!carregado) init();
  }, [])

  const onLayoutRootView = useCallback(async () => {
    if (carregado) {
      await SplashScreen.hideAsync();
    }
  }, [carregado]);

  const forcarReload = () => {
    setReloadKey(prev => prev + 1);
  }

  const onAprovarProcesso = async (e: any) => {
    e.preventDefault();
    const resp = await executarRequisicao(apiUrlTemplateAprovarProc(procAceiteId));
    if (!resp || errorGet) {
      setDialog({
        visivel: true,
        titulo: 'Falha ao aprovar processo!',
        corpo: 'Favor consultar o administrador do sistema se o problema persistir'
      });
      return;
    }
    setDialog({
      visivel: true,
      titulo: 'Processo Aprovado com Sucesso!',
      corpo: ''
    });

    forcarReload();
  }

  const onAdicionarEvento = async (e: any) => {
    e.preventDefault();

    let newEvento = new EventoProcAceite();
    newEvento.titulo = 'Título';
    newEvento.corpo = 'Corpo Textual do evento';
    newEvento.descricao = 'Descrição curta do evento';

    let usuarioInfo = usuarioInfoState;
    if (usuarioInfo.tipoUsuario === TipoUsuarioEnum.USUARIO_ADMINISTRATIVO) {
      let procIdx = usuarioInfo.infoUsuarioAdministrativo.procsAceite.findIndex((proc) => proc.id === procAceiteId);
      usuarioInfo.infoUsuarioAdministrativo.procsAceite[procIdx].eventosProcAceite.push(newEvento);
    } else {
      let cadIdx = usuarioInfo.infoFuncionario.cadastrosClinicos.findIndex((cad) => cad.procAceite.id === procAceiteId);
      usuarioInfo.infoFuncionario.cadastrosClinicos[cadIdx].procAceite.eventosProcAceite.push(newEvento);
    }
    setUsuarioInfo(usuarioInfo, true);
    alert('Novo evento adicionado! Agora, realize a edição deste...');
    forcarReload();
  }

  const onCancelarProcesso = async (e: any) => {
    e.preventDefault();
    const resp = await executarRequisicao(apiUrlTemplateCancelarProc(procAceiteId));
    if (!resp || errorGet) {
      setDialog({
        visivel: true,
        titulo: 'Falha ao cancelar processo!',
        corpo: 'Favor consultar o administrador do sistema se o problema persistir'
      });
      return;
    }
    setDialog({
      visivel: true,
      titulo: 'Processo Cancelado com Sucesso!',
      corpo: ''
    });

    forcarReload();
  }

  return (
    <View onLayout={onLayoutRootView} key={reloadKey}>
      <AppBar position='static'>
        <Toolbar>
          <IconButton
            edge='start'
            color='inherit'
            aria-label='back'
            onClick={(e) => {
              e.preventDefault();
              router.push({
                pathname: '/(tabs)/processos'
              });
            }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography
            variant='h6'
            component='div'
            sx={{ flexGrow: 1 }}
          >
            Lista Processos
          </Typography>
        </Toolbar>
      </AppBar>

      <Box component="div" sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        margin: 'auto',
        paddingTop: 5
      }}>
        <Typography variant="h4">
          Processo Número {procAceite.id}
        </Typography>
        <Typography variant="subtitle1">
          Atualizado em {new Date(procAceite.atualizadoEm).toLocaleDateString()}
        </Typography>
        {procAceite.aprovado && <Typography variant="subtitle2" color="success">
          Processo já aprovado
        </Typography>}
        {procAceite.cancelado && <Typography variant="subtitle2" color="warning">
          Processo foi cancelado
        </Typography>}
        <Box sx={{
          margin: 'auto',
        }}>
          <List sx={{
            display: 'flex',
            margin: 'auto'
          }}>
            {procAceite.eventosProcAceite.map((evento, eventoIdx) => {
              return (
                <ListItem
                  key={eventoIdx + 1}
                  sx={{
                    display: 'flex',
                    mb: '15px',
                  }}
                >
                  <ListItemButton
                    onClick={(e) => {
                      e.preventDefault();
                      router.push({
                        pathname: '/(tabs)/processos/[procAceiteId]/[eventoId]',
                        params: {
                          procAceiteId: Number(procAceiteId),
                          eventoId: Number(evento.id),
                        }
                      });
                    }}
                  >
                    <ListItemIcon>
                      <Icon>
                        <EventIcon />
                      </Icon>
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="caption">
                          {evento.titulo}
                        </Typography>
                      }
                      secondary={"id " + evento.id?.toString()}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
          {tipoUsuario === TipoUsuarioEnum.USUARIO_ADMINISTRATIVO &&<>
            <Box sx={{
              margin: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}>
              <Button 
                variant="text" 
                type="button"
                disabled={procAceite.aprovado || procAceite.cancelado}
                startIcon={<CreateIcon />}
                onClick={onAdicionarEvento}
                onTouchStart={onAdicionarEvento}
              >
                Criar Evento
              </Button>
            </Box>
          </>}
        </Box>
        {tipoUsuario === TipoUsuarioEnum.USUARIO_ADMINISTRATIVO &&<>
          <Box component='div' sx={{
            margin: 'auto',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 10,
          }}>
            <Button 
              variant="text" 
              type="button"
              color='success'
              disabled={procAceite.aprovado}
              startIcon={<ApprovalIcon />}
              onClick={onAprovarProcesso}
              onTouchStart={onAprovarProcesso}
              sx={{
                marginTop: 5,
                marginRight: 3,
              }}
            >
              Aprovar Processo
            </Button>
            <Button 
              variant="text" 
              type="button"
              startIcon={<CancelIcon />}
              color='error'
              disabled={procAceite.cancelado}
              onClick={onCancelarProcesso}
              onTouchStart={onCancelarProcesso}
              sx={{
                marginTop: 5,
                marginLeft: 3,
              }}
            >
              Cancelar Processo
            </Button>
          </Box>
        </>}
      </Box>

      {/* Dialog de eventos */}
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
          <Button 
            onClick={() => setDialog({...dialog, visivel: false})}
            onTouchStart={() => setDialog({...dialog, visivel: false})}
          >
            Entendido
          </Button>
        </DialogActions>
      </Dialog>
    </View>
  );
}