import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,signInAnonymously} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getDatabase,ref,set,onValue,runTransaction} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js';
const app=initializeApp({apiKey:"AIzaSyDsec5H9o-nU1Ss-nFyd9sBECQVVwVFoa4",authDomain:"gambito-974da.firebaseapp.com",projectId:"gambito-974da",appId:"1:533685097653:web:1f884982c4bef0e0ee5afc",databaseURL:"https://gambito-974da-default-rtdb.firebaseio.com/"});
const auth=getAuth(app),db=getDatabase(app);
export async function connect(){await auth.authStateReady();return (auth.currentUser|| (await signInAnonymously(auth)).user).uid;}
export async function create(){const uid=await connect(),code=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');await set(ref(db,'rooms/'+code),{white:uid,state:{ply:0,turn:'w',log:'[]'}});return code;}
export async function join(code){await connect();if(!/^[a-f0-9]{32}$/.test(code))throw Error('Código inválido');await set(ref(db,'rooms/'+code+'/black'),auth.currentUser.uid);}
export function watch(code,callback,error){return onValue(ref(db,'rooms/'+code),s=>callback(s.val()),error);}
export async function submit(code,ply,log,turn){const result=await runTransaction(ref(db,'rooms/'+code+'/state'),s=>s&&s.ply===ply?{ply:ply+1,log:JSON.stringify(log),turn}:undefined,{applyLocally:false});if(!result.committed)throw Error('Partida atualizada. Tente novamente.');}

export function connection(callback){return onValue(ref(db,'.info/connected'),s=>callback(s.val()===true));}
