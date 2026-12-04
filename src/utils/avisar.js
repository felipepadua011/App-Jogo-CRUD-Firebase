import { Alert, Platform } from 'react-native';

// Mostra uma mensagem para o usuário
// O Alert.alert não aparece no navegador (preview Web), então lá usamos o alert do próprio navegador
export function avisar(titulo, mensagem) {
  if (Platform.OS === 'web') {
    window.alert(`${titulo}\n\n${mensagem}`);
  } else {
    Alert.alert(titulo, mensagem);
  }
}
