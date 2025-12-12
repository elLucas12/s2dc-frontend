import { Box, Typography } from '@mui/material';
import * as SplashScreen from 'expo-splash-screen';
import React from 'react';
import { View } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function FuncionarioNaoEncontrado() {
  return (
    <View>
      <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        mt: 6,
      }}>
        <Box component='div' sx={{
          margin: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center'
        }}>
          <Typography variant='h2'>
            Funcionário não encontrado!
          </Typography>
          <Typography variant='subtitle1'>
            Caso isso seja um erro, entre em contato com o administrador do sistema...
          </Typography>
        </Box>
      </Box>
    </View>
  );
}