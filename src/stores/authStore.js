import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { auth, getDoc, collection, query, where, getDocs, setDoc, addDoc, doc, db } from '@/firebase'
import { updateDoc } from 'firebase/firestore';
import {createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged} from "firebase/auth";
import { useRouter } from 'vue-router';


export const useAuthStore = defineStore('auth', () => {
    const user = ref(null);
    const error = ref(null);
    const router = useRouter();
    const classes = ref([]);
    const subjects = ref([]);
    const selectedColor = ref("#00c084"); // Domyślny kolor
    const ifAlert = ref(false);

    
    //Getter: czy jest zalogowany
    const isAuthenticated = computed(() => user.value !== null);

    //Getter: uid uzytkownika
    const getUserId = computed(() => user.value.uid);

    //Getter: uid uzytkownika
    const isTeacher = computed(() => { 
        return user.value.rola === "nauczyciel";
    });


    //Akcje
    function setColor(newColor) {
      selectedColor.value = newColor;
    }
    

    const getUserData = async (uid) => {
        try {
        const docRef = doc(db, "osoby", uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            const userData = docSnap.data();  
            return userData;
        } else {
            console.log("Brak danych użytkownika!");
        }
        } catch (error) {
            console.log("Błąd podczas pobierania danych użytkownika:", error);
        console.error("Błąd podczas pobierania danych użytkownika:", error);
        }
    };

    const fetchUserData = async (uid) => {
        try {
        const docRef = doc(db, "osoby", uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            const userData = docSnap.data();
            loggedUser.value = {
            ...loggedUser.value,
            rola: userData.rola,
            imie: userData.imie,
            nazwisko: userData.nazwisko,
            klasa_id: userData.klasa_id,
            };
            if (loggedUser.value.rola === "uczen") {
            await fetchOceny(); // Pobierz oceny, jeśli użytkownik jest uczniem
            }
        } else {
            console.log("Brak danych użytkownika!");
        }
        } catch (error) {
        console.error("Błąd podczas pobierania danych użytkownika:", error);
        }
    };

                       
    const addSubject = async (newSubjectName, newSubjectDesc, newSubjectReq, newSubjectRoom) => {  
        if (!newSubjectName || !newSubjectDesc || !newSubjectReq || !newSubjectRoom) {
            alert("Wszystkie pola muszą być uzupełnione!");
            return;
        } 
      
        try {
            const documentData = {
                nazwa: newSubjectName, 
                opis: newSubjectDesc, 
                sala: newSubjectRoom,
                wymagania: newSubjectReq,
            };
            const docRef = await addDoc(collection(db, 'przedmioty'), documentData); 
            subjects.value.push(documentData);
        } catch (e) {
          console.error("Błąd podczas dodawania oceny: ", e);
        }  
        
    };

    
    const updateTeacherSubjects = async (tSub) => { 

        try {
         
        const docRef = doc(db, 'osoby', getUserId.value); // Zamień 'docId' na ID dokumentu
        await updateDoc(docRef, { przedmioty_id : tSub});
        
     
        setTimeout(() => {
            if(ifAlert.value)  alert("Zmodyfikowano przedmioty nauczyciela!");
        }, 200);
        } catch (e) {
        console.error("Błąd podczas zapisu przedmiotów nauczyciela: ", e);
        }  
        
    };
    
    
    async function fetchClasses() {
        try{
        const querySnapshot = await getDocs(collection(db, 'klasy'));
        classes.value = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        }catch(error){ 
        console.error('błąd podczas pobierania klas', error);
        }
    };

    async function fetchSubjects() {
        try{
          const querySnapshot = await getDocs(collection(db, 'przedmioty'));
          subjects.value = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
        }catch(error){
          console.error('błąd podczas pobierania przedmiotow', error);
        }
      };
  
    //Akcja: logowanie użytkonwika
    async function login(email, pass) {  
        try{
            const userCridential = await signInWithEmailAndPassword(auth, email, pass); 
            user.value = userCridential.user;
           /* user.value = { 
                uid: userCredential.user.uid, 
                email: userCredential.user.email || "", 
            };*/  

            error.value = null;  
           
            //authData.user = user.value; 
            if(ifAlert.value)  alert("Zalogowano użytkownika!");
 
           
            //przejscie do strony glownej
            router.push("/");
        } catch(err)   {
            error.value = "Logowanie: " + err.message;
        }
    }

    const register = async (newEmail, newPassword, name, lastname, newRule, classTo, teacherSubjects) => {
        try{
            const userCridential = await createUserWithEmailAndPassword(
                auth, newEmail, newPassword
            );
            user.value = userCridential.user;
            /*loggedUser.value = { 
            uid: userCredential.user.uid, 
            email: userCredential.user.email || "", 
            };  */
 

             // Przygotowanie danych dla dokumentu
            const documentData = {
                imie: name,
                nazwisko: lastname,
                rola: newRule,
            };

            // Warunek sprawdzający, czy klasa istnieje
            if (classTo) {
                documentData.klasa_id = classTo; // Dodanie pola klasa_id
            } else {
                documentData.przedmioty_id = teacherSubjects; // Dodanie pola przedmioty_id
            }

            // Dodanie nowego dokumentu osoby
            await setDoc(doc(db, 'osoby', userCridential.user.uid), documentData);
            



            //dodanie nowego dokumentu osoby
            /*await setDoc(doc(db, 'osoby', userCridential.user.uid), { 
                imie: name,
                nazwisko: lastname,
                rola: newRule,
                klasa_id: classTo,
            }); */
 
            user.value = {
                ...user.value,
                imie: name,
                nazwisko: lastname,
                rola: newRule,
            };
      
            router.push("/");

          window.location.reload();
        
          if(ifAlert.value)  alert("Dodano uzytkownika!");
          
          //alert("Dodano uzytkownika! ID:" + loggedUser.value.uid + " Email: "+ loggedUser.value.email);
        }catch(error)
        {
          console.log(error);
          alert("błąd: " + error.message);
        }
      }; 
      

    //Akcja: wylogowanie
    async function logout() {
        await signOut(auth);
        user.value = null;
        //przejscie do strony glownej
        router.push("/");
        if(ifAlert.value)  alert("Wylogowano użytkownika!"); 
    }

    //Aktualizacja danych uzytkownika poprzez pobranie z bazy i dopisanie do obiektu
    async function updateUser() {
        const UserData = await getUserData(user.value.uid);   
        user.value = {
            ...user.value,
            ...UserData
        }; 
    }


    //Akcja: nasluchiwanie zmian autoryzacji logowania
    function initAuthListener() { 
        onAuthStateChanged(auth, (authUser) => { 
            if(authUser){ 
                user.value = authUser;
                updateUser();
            }
            else{

            }  
        });

        fetchClasses();
        fetchSubjects(); 
    }



    return {    user, error, classes, subjects, fetchClasses, fetchSubjects, isAuthenticated, 
        login, logout, register, initAuthListener, getUserId, isTeacher, addSubject, selectedColor, 
        setColor, ifAlert, updateTeacherSubjects  }; 
})























