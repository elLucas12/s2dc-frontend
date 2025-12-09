import { ProcAceite, TipoUsuarioEnum, UsuarioInfo } from '@/constants/default';
import useUsuarioInfo from '@/hooks/useUsuarioInfo';
import ApprovalIcon from '@mui/icons-material/Approval';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CancelIcon from '@mui/icons-material/Cancel';
import EventIcon from '@mui/icons-material/Event';
import { AppBar, Box, Button, Icon, IconButton, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import { useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { View } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function Processo({ procAceiteId }: { procAceiteId: number }) {
  const [carregado, setCarregado] = useState(false);
  const router = useRouter();
  const { getUsuarioInfo, setUsuarioInfo, loading, error, usuarioInfoState } = useUsuarioInfo();
  const [procAceite, setProcAceite] = useState(new ProcAceite());

  useLayoutEffect(() => {
    const init = async () => {
      try {
        const usuarioInfo: UsuarioInfo | undefined = await getUsuarioInfo();
        if (usuarioInfo) {
          let procAceiteAux;
          if (usuarioInfo.tipoUsuario === TipoUsuarioEnum.USUARIO_ADMINISTRATIVO) {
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

  return (
    <View onLayout={onLayoutRootView}>
      <AppBar position='static'>
        <Toolbar>
          <IconButton
            edge='start'
            color='inherit'
            aria-label='back'
            onClick={(e) => {
              e.preventDefault();
              router.back();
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
        <Typography variant="h4">Processo Número {procAceite.id}</Typography>
        <Typography variant="subtitle1">Atualizado em {new Date(procAceite.atualizadoEm).toLocaleDateString()}</Typography>
        <Box sx={{
          margin: 'auto',
        }}>
          <List sx={{
            display: 'flex',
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
        </Box>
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
            startIcon={<ApprovalIcon />}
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
            sx={{
              marginTop: 5,
              marginLeft: 3,
            }}
          >
            Cancelar Processo
          </Button>
        </Box>
      </Box>
    </View>
  );
}