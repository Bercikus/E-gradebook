import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
//import { query, storage, db,  ref as storageRef, uploadBytes, getDownloadURL, deleteObject, collection,getDoc, getDocs, setDoc, addDoc, deleteDoc, doc  } from 'firebase/firestore'

export const useFirestoreStore = defineStore('firestore', () => {
    const dataList = ref([]);
    const error = ref(null);

    //Akcja: pobieranie danych
    async function fetchData() {
        try{

        }catch(err){
            error.value = err.message;
        }

        
    }
    return {dataList, error, fetchData};

})





















