import firebase from 'firebase';
import 'firebase/auth';
import 'firebase/firestore';

// Credenciais do Firebase
// Copie do Console do Firebase > Configurações do projeto > Seus apps > app Web
const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

// Só inicializa o Firebase quando as credenciais estiverem preenchidas
export const firebaseConfigurado = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

if (firebaseConfigurado && !firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// auth: login, cadastro e recuperação de senha
// db: banco de dados Firestore (coleção 'jogadores')
export const auth = firebaseConfigurado ? firebase.auth() : null;
export const db = firebaseConfigurado ? firebase.firestore() : null;

export default firebase;
