

import {initializeApp} from "firebase/app";
import {getStorage, ref, uploadBytes, getDownloadURL, deleteObject} from "firebase/storage";
import {getFirestore, collection, getDoc, getDocs, setDoc, addDoc, deleteDoc, doc, query, where} from "firebase/firestore";
import {getAuth} from "firebase/auth";



const firebaseConfig = {
    apiKey: "AIzaSyBdyTSCL3wu13Rquw92Tl08oNnjquiKlkk",
    authDomain: "dziennik-968b6.firebaseapp.com",
    projectId: "dziennik-968b6",
    storageBucket: "dziennik-968b6.appspot.com",
    messagingSenderId: "941194511579",
    appId: "1:941194511579:web:3e43f38f97be4a00c038fe",
    measurementId: "G-WB7J89M02R"
  };

//inicjalizacja firebase
const app = initializeApp(firebaseConfig); 

//eksport instancji autoryzacji
const storage = getStorage(app);
const db = getFirestore(app); 
const auth = getAuth(app); 
export { query, where, storage, db, auth,  ref, uploadBytes, getDownloadURL, deleteObject, collection, getDocs, setDoc, addDoc, deleteDoc, doc , getDoc};















