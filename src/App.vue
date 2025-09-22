<template>
  
  <div class="app">
    <div class="header">
      <router-link class="router" to="/">Strona Główna</router-link>
      <router-link class="router" to="/oceny">Oceny </router-link> 
      <button v-if="authData.user == null" @click="redirectToLogin">Logowanie</button>
      <button  v-if="authData.user == null" @click="redirectToRegister">Rejestracja</button>
      <div class="loginInfo" v-if="authData.user != null">
        <img class="user-detail" src="https://static-00.iconduck.com/assets.00/profile-default-icon-512x511-v4sw4m29.png" width="28px" height="28px" alt="">
      
        <router-link to="/userpanel"><span class="router">{{ authData.user.imie }}  {{ authData.user.nazwisko }} </span> </router-link>
        {{ authData.user.email }} 
        <span class="zall">zalogowny!!!</span>
      </div>
      <button  v-if="authData.user != null" @click="authData.logout()">Wyloguj</button>
      
    </div>
    <div class="content">
      <router-view    :lg="loggedUser"></router-view>
    </div>

    <footer>mr. Szafarski</footer>
 

     
  </div> 
</template>





 


<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import {createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged} from "firebase/auth";
import {query, storage, db, auth,  ref as storageRef, uploadBytes, getDownloadURL, deleteObject, collection,getDoc, getDocs, setDoc, addDoc, deleteDoc, doc } from './firebase';
import { useAuthStore } from './stores/authStore'; 

const authData = useAuthStore(); 
const lgFor = ref({a: "aa"});
const xd = ref({d: "dd", b: "bb"});
const router = useRouter();
//const loggedUser = computed(() => authData.user);

 

const selectedColor = ref("#ff5733"); // Domyślny kolor
watch(selectedColor, (newColor) => {
  // Zaktualizuj zmienną CSS przy każdej zmianie koloru
  document.documentElement.style.setProperty('--dynamic-color', newColor);
});






// Przechowywanie obrazów w Firebase Storage
const images = ref([]); // Tablica przechowująca informacje o przesłanych obrazach

const uploadImage = async (file) => {
  if (!file) {
    alert("Nie wybrano pliku!");
    return;
  }

  try {
    // Tworzenie odniesienia do miejsca w Storage
    const fileRef = storageRef(storage, `images/${file.name}`);
    await uploadBytes(fileRef, file); // Przesyłanie pliku

    const downloadURL = await getDownloadURL(fileRef); // Pobieranie URL do pobrania pliku
    await addDoc(collection(db, "pictures"), {
      url: downloadURL,
      name: file.name,
    });

    if(authData.ifAlert)  alert("Plik przesłany pomyślnie!");
    fetchImages(); // Odświeżanie listy obrazów
  } catch (error) {
    console.error("Błąd podczas przesyłania pliku:", error);
    alert("Błąd podczas przesyłania pliku: " + error.message);
  }
};

const deleteImage = async (imageId, imageName) => {
  try {
    // Tworzenie odniesienia do pliku w Storage
    const fileRef = storageRef(storage, `images/${imageName}`);
    await deleteObject(fileRef); // Usuwanie pliku ze Storage

    // Usuwanie wpisu z Firestore
    await deleteDoc(doc(db, "pictures", imageId));
    alert("Obraz usunięty pomyślnie!");
    fetchImages(); // Odświeżanie listy obrazów
  } catch (error) {
    console.error("Błąd podczas usuwania pliku:", error);
    alert("Błąd podczas usuwania pliku: " + error.message);
  }
};


















const redirectToLogin = () => {
  router.push("/login");
};
const redirectToRegister = () => {
  router.push("/register");
};



const fetchImages = async () => {
  images.length = 0;
  const querySnapshot = await getDocs(collection(db,'pictures'));
  querySnapshot.forEach((doc) => {
    images.push({ id: doc.id, ...doc.data() });
  });

};
 

const addRule = async (userId) => { 
  //pobranie dokumentu osoby uzytkownika
  const personUser = ref(null);
  try {
    const docRef = doc(db, 'osoby',  userId);  
    const docSnap = await getDoc(docRef);

    console.log("sprawdzam");
    console.log(docSnap.data())

    if (docSnap.exists()) {  
      personUser.value = {
        id: docSnap.id,
        ...docSnap.data()
      }; 
    } else {
      console.log("Dokument o podanym ID nie istnieje");
    }
  } catch (error) {
    console.error('błąd podczas pobierania osoby w addRule', error);
  }
  
  //dodanie pola identyfikującego rolę
  const isT = personUser.value.rola === "nauczyciel";
  loggedUser.value={ 
        ...loggedUser.value,
        isTeacher: isT
      }; 
}

 
onMounted(() => {
  // Monitorowanie zmian stanu zalogowania użytkownika 
  authData.initAuthListener();
});

 


</script>









<style scoped>
 


 .router{
  color: v-bind('authData.selectedColor');
  white-space: nowrap;
 }




/* Cały układ */
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh; /* Gwarancja pełnego ekranu */
  width: auto;
}

/* Nagłówek */
.header {
  position: sticky; /* Utrzymuje nagłówek na górze podczas przewijania */
  top: 0; /* Przyklejenie do góry */
  background-color: #1a1a1a; /* Tło nagłówka */
  padding: 10px; /* Odstępy wewnętrzne */
  z-index: 1000; /* Nad innymi elementami */
  display: flex; /* Układ poziomy */
  justify-content: center; /* Wyśrodkowanie zawartości */
  gap: 10px; /* Odstępy między linkami i przyciskami */
}

/* Główna zawartość */
.content {
  flex: 1; /* Wypełnia resztę dostępnej przestrzeni */
  padding: 20px; /* Odstępy wokół treści */
  background-color: #121212; /* Tło treści */
  color: white; /* Kolor tekstu */
  display: flex;
  flex-direction: column;
  align-items: center; /* Wyśrodkowanie w poziomie */
  justify-content: center; /* Wyśrodkowanie w pionie */
}

/* Formularz stylizacja */
form {
  display: flex;
  flex-direction: column;
  gap: 10px; /* Odstępy między polami formularza */
  border: solid 3px  v-bind('authData.selectedColor'); 
  box-shadow: 0 0 4px v-bind('authData.selectedColor'), inset 0 0 4px v-bind('authData.selectedColor');
  border-radius: 13px;
  background-color: transparent;
  padding: 20px 50px 30px 50px;
  
}

button {
  padding: 4px 10px;
  background-color: #007bff;
  color: white;
  border: none;
  cursor: pointer;
  transition: background-color 0.3s;
  border-radius: 3px;
}

button:hover {
  background-color: #0056b3;
}

.loginInfo{
  color: aliceblue;
  font-size: smaller;
  font-weight: normal;
  margin-top: auto;
  margin-bottom: auto;
  margin-left: auto;
  min-width: 400px; 
  display: flex;
  justify-content: flex-end;
}

.loginInfo span{
  font-weight: 900;
  font-size: small; 
  font-family: Arial, Helvetica, sans-serif;
  cursor: pointer;
}


.loginInfo .zal{
  color: #77b6a2;
  font-weight: bolder;
  font-size: small;  
}



.zall{
  color: var(--dynamic-color);
}

/* Ustawienie zmiennej CSS */
:root {
  --dynamic-color: #ff5733; /* Domyślny kolor */
}


 
</style>
