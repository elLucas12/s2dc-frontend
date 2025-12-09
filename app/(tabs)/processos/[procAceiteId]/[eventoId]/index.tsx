import Evento from '@/components/Evento';
import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView } from 'react-native';

export default function EventoId() {
  const { procAceiteId, eventoId } = useLocalSearchParams();

  return (
    <ScrollView>
      <Stack.Screen options={{
        headerShown: false, 
        title: "Evento ID " + eventoId 
      }} />
      <Evento procAceiteId={Number(procAceiteId)} eventoId={Number(eventoId)} />
    </ScrollView>
  );
}
