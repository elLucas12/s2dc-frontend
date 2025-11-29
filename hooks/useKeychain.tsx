import { accessTokenKeyName } from '@/constants/default';
import * as SecureStore from 'expo-secure-store';
import { useState } from 'react';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

export default function useKeychain() {
  const [tokenData, setTokenData] = useState('');

  const setToken = async (token: string) => {
    try {
      if (isWeb) {
        localStorage.setItem(accessTokenKeyName, JSON.stringify(token));
      } else {
        await SecureStore.setItemAsync(accessTokenKeyName, JSON.stringify(token));
      }
      setTokenData(token);
    } catch (error: any) {
      console.error(error.msg);
      return;
    }
    // try {
    //   await Keychain.setGenericPassword(uname, JSON.stringify(token), {
    //     // accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_ANY, // Exigir biometria
    //     accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY, // Acesso restritivo
    //   });
    //   console.log(`Token UNAME "${uname}" salvo...`);
    // } catch(error) {
    //   console.error('Falha ao salvar o token', error);
    // }
  };

  const getToken = async () => {
    try {
      return (isWeb
        ? localStorage.getItem(accessTokenKeyName)
        : await SecureStore.getItemAsync(accessTokenKeyName)
      );
    } catch(error: any) {
      console.error(error.msg);
      return;
    }
    // try {
    //   const cred = await Keychain.getGenericPassword();
    //   if (cred) {
    //     const token = JSON.parse(cred.password);
    //     console.log(`Token UNAME "${cred.username}" recuperado...`);
    //     setTokenData(token);
    //     return token;
    //   }
    // } catch(error) {
    //   console.error('Falha ao recuperar o token', error);
    // }
  }

  return { getToken, setToken, tokenData };
}