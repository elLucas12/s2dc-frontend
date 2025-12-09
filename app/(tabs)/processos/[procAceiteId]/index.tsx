import Processo from '@/components/Processo';
import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView } from 'react-native';

export default function ProcAceiteId() {
  const { procAceiteId } = useLocalSearchParams();

  return (
    <ScrollView>
      <Stack.Screen options={{
        headerShown: false, 
        title: "Processo ID " + procAceiteId 
      }} />
      <Processo procAceiteId={Number(procAceiteId)} />
    </ScrollView>
  );
}
