<script setup>
import { ref, toRef, onMounted, computed, watch, watchEffect } from 'vue';  
import {createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged} from "firebase/auth";
import { query, where, storage, db, auth,  ref as storageRef, uploadBytes, getDownloadURL, deleteObject, collection, getDocs, setDoc, addDoc, deleteDoc, doc } from '../firebase';
import { useAuthStore } from '@/stores/authStore';
import { updateDoc } from 'firebase/firestore';
import { serverTimestamp } from "firebase/firestore"; 



const marks = ref([{
  value: 3,
  description: "low knowlage",
  przedmiot_id: "Matematyka"
},
{ 
  value: 4,
  description: "medium knowlage",
  przedmiot_id: "Historia"
}]);
const persons = ref([]); 
const loggingEmail = ref("");
const loggingPassowrd = ref("");
const newUserEmail = ref("");
const newUserPassword = ref("");
const selectedStudent = ref(null); 
const selectedClass = ref(null); 
const isAddingMark = ref(false);
const newMark = ref("");
const newMarkSubject = ref(null);
const describe = ref("");
const isOpen = ref(false);  
const isOpenMarkPanel = ref(false); 
const isEdit = ref(false); 
const markSubject = ref("");
const editMark = ref("");
const editMarkDescribtion = ref("");
const dateMark = ref("");
const teacherFromMark = ref(""); 
const markId = ref(0);


 

const togglePanel = () => { 
  if(!selectedStudent.value) {
    alert("Wybierz ucznia aby dodać ocenę!");
    return 0;
  }
  if (selectedStudent.value) isOpen.value = !isOpen.value;
  if (isOpen.value) {
  blurFilter.value = 'blur(10px)';
  }
}


const switchToEditMark = () => { 
  isEdit.value = !isEdit.value
  editMark.value = marks.value[markId.value].ocena;
  editMarkDescribtion.value = marks.value[markId.value].opis; 
};


const toggleMarkPanel = (markIndex, sub) => {
  if(!isOpenMarkPanel.value) {
    markId.value = markIndex; 
    editMark.value = marks.value[markId.value].ocena;
    editMarkDescribtion.value = marks.value[markId.value].opis; 
    markSubject.value = sub; 
    //alert("toDate:  "+ JSON.stringify(marks.value[markId.value]) );
    dateMark.value = marks.value[markId.value].data;
    if(dateMark.value)  dateMark.value = dateMark.value.toDate().toLocaleString();
    else dateMark.value = "Brak";

    let i=0;
    //dateMark.value = marks.value[markId.value].data.toDate().toLocaleString();
    const teacherId = marks.value[markId.value].nauczyciel_id;
    const teacher = persons.value.find(obj => { 
      return obj.id === teacherId;  
    });  
   // alert("id naucz.: "+teacherId+"toDate:  "+ JSON.stringify(teacher));

    teacherFromMark.value = teacher.imie + " " + teacher.nazwisko;
    
  }
  else{
    editMarkDescribtion.value = "";
    editMark.value = "";
    isEdit.value = false;
  }
  if(true) isOpenMarkPanel.value = !isOpenMarkPanel.value; // Zmiana stanu panelu 
  blurEffect();
};

const subId = ref("");
//const loggedUser = ref(null);
const authData = useAuthStore();

function change(){
  isAddingMark.value = !isAddingMark.value;
}

 
 
 


//Computed
const students = computed(() => 
  persons.value.filter(p => p.rola === 'uczen')
);
const teacherSubjects = computed(() => 
  authData.subjects.filter(s =>  authData.user.przedmioty_id.includes(s.id))
);
const teacherStudents = computed(() => 
  students.value.filter(s =>  s.klasa_id === selectedClass.value)
);
 


//Watch
watch(selectedStudent, () =>{
  fetchMarks(); 
   
});

/*
watch(lg, () =>{
  lg.value =  toRef(props, 'lg'); 
});*/

/*
watchEffect(() => {
  console.log('lg:', lg.value);
});
*/



const getSubjectId = async (subjectName) => { 
  const q = query(collection(db, 'przedmioty'), where('nazwa', '==', subjectName)); 
  const querySnapshot = await getDocs(q); 
  querySnapshot.forEach((doc) => { subId.value = doc.id; }); 
  alert("nid "+ subId.value); 
  //return subjectId; 
};

 
const addNewMark = async () => {
  if (!newMark.value || !newMarkSubject.value || !describe.value || !selectedStudent.value || !authData.user.uid) {
      alert("Wszystkie pola muszą być uzupełnione!");
      return;
  } 

  if (isNaN(newMark.value)) {
  alert("Ocena musi być liczbą!");
  return;
  } 

   try {
    const documentData = {
      ocena: newMark.value, 
      przedmiot_id: newMarkSubject.value,
      opis: describe.value,
      uczen_id: selectedStudent.value,
      nauczyciel_id: authData.user.uid,
      data: serverTimestamp()
    };
    const docRef = await addDoc(collection(db, 'oceny'), documentData);
    //marks.value.push(documentData);
    fetchMarks();
    setTimeout(() => {
      if(authData.ifAlert)  alert("Ocena dodana!");
    }, 600);
 
    // Resetowanie pól po dodaniu oceny
    newMark.value = "";
    newMarkSubject.value = "";
    describe.value = "";
  } catch (e) {
    console.error("Błąd podczas dodawania oceny: ", e);
  }  
  
};


const EditMark = async () => { 

  try {
    
 
    marks.value[markId.value].ocena = editMark.value;
    marks.value[markId.value].opis = editMarkDescribtion.value;
  
    //v1
    //const docRef = doc(db, 'oceny', markEdit.value.id); // Zamień 'docId' na ID dokumentu
    //await updateDoc(docRef, { ocena : markEdit.value.ocena, opis : markEdit.value.opis });

    //v2
    const docRef = doc(db, 'oceny', marks.value[markId.value].id); // Zamień 'docId' na ID dokumentu
    await updateDoc(docRef, { ocena : editMark.value, opis : editMarkDescribtion.value });
     

    

    isEdit.value=false;
    setTimeout(() => {
      if(authData.ifAlert)  alert("Zmodyfikowano ocenę!");
    }, 200);
  } catch (e) {
    console.error("Błąd podczas edycji oceny: ", e);
  }  
  
};



const deleteMark = async () => { 
try { 
  await deleteDoc(doc(db, 'oceny', marks.value[markId.value].id)); 
  marks.value.splice(markId.value,1);  
  isOpenMarkPanel.value = false;
  setTimeout(() => {
    if(authData.ifAlert)  alert("Usunięto ocenę!");
  }, 200);
} catch (e) {
  console.error("Błąd podczas usuwania oceny: ", e);
}  

};

 

 
async function fetchMarks() {
  marks.value = []; 
  try{
    const querySnapshot = await getDocs(collection(db, 'oceny'));
    marks.value = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
     
  }catch(error){
    console.error('błąd podczas pobierania ocen', error);
  }
};


/*async function fetchMarks() {
  marks.value = []; 
  if (!loggedUser.value) {
    console.error('Użytkownik nie jest zalogowany');
    return;
  }
  try {
    const q = query(collection(db, "oceny"), where('uczen_id', '==', loggedUser.value.uid));
    const querySnapshot = await getDocs(q);
    marks.value = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    alert("pobrano ocny dla uid: "+loggedUser.value.uid);
    console.log('Pobrane oceny:', marks.value);
  } catch (error) {
    console.error('Błąd podczas pobierania ocen', error);
  }
}*/



async function fetchPersons() {
  try{
    const querySnapshot = await getDocs(collection(db, 'osoby'));
    persons.value = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }catch(error){
    console.error('błąd podczas pobierania osób', error);
  }
};




/*

const loginUser = async () => { 
  try { 
    const userCredential = await signInWithEmailAndPassword(
      auth, loggingEmail.value, loggingPassowrd.value
    ); 
    loggedUser.value = { 
      uid: userCredential.user.uid, 
      email: userCredential.user.email || "", 
    }; 
    //await fetchUserData(loggedUser.value.uid);
    alert("Zalogowano użytkownika!"); 
    await fetchPersons();
  } catch (error) { 
    alert("Błąd: " + error.message); 
  } 
};

const addUser = async () => {
  try{
    const userCredential = await createUserWithEmailAndPassword(
      auth, newUserEmail.value, newUserPassword.value
    );
    users.value.push({
      uid: userCredential.user.uid,
      email: userCredential.user.email || "",
    });
    await checkAndAddUser(userCredential.user.uid, userCredential.user.email);
    alert("Dodano uzytkownika!" + users.value[0].uid + users.value[0].email);
  }catch(error)
  {
    alert("błąd: " + error.message);
  }
};

 

const logoutUser = async () => { 
  try { 
    await signOut(auth); 
    loggedUser.value = null; 
    alert("Wylogowano użytkownika!"); 
  } catch (error) { 
    alert("Błąd podczas wylogowywania: " + error.message); 
  } 
};
*/


 /*
const checkAndAddUser = async (uid, email) => {
  try {
    const docRef = doc(db, "osoby", uid);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      await setDoc(docRef, {
        email: email,
        rola: "uczen", // Przykładowa rola, możesz dostosować do swoich potrzeb
        imie: "",
        nazwisko: "",
        klasa_id: ""
      });
      console.log("Dodano nowego użytkownika do kolekcji osoby.");
    }
  } catch (error) {
    console.error("Błąd podczas dodawania użytkownika:", error);
  }
};
*/


 
 



onMounted(() => { 
  
  authData.initAuthListener();

  setTimeout(() => { 
    fetchMarks(); 
  }, 5000);

  //fetchClasses(); 
  fetchPersons();
  //fetchSubjects(); 
});
  

 
// Zmienna przechowująca wartość rozmycia
const blurFilter = ref('');
 

// Funkcja zmieniająca efekt rozmycia
function blurEffect() {
  blurFilter.value = 'blur(0px)';
  // Po 4 sekundach resetujemy efekt rozmycia
  setTimeout(() => {
    blurFilter.value = 'blur(4px)';
  }, 1);
};


</script>

  




<template>
 
  
  <div v-if="isOpen" class="overlay" :style="{ backdropFilter: blurFilter }"> 
    <form class="panel" @submit.prevent="addNewMark()">    
      <label for="">Ocena: </label>
      <input v-model="newMark" type="number">
      <label for="">Przedmiot: </label>
      <select id="wyborNowa" name="wyborNowa" v-model="newMarkSubject">
        <option v-for="s in teacherSubjects" :value="s.id">{{ s.nazwa }}</option>
      </select>
      <label for="">Opis oceny: </label>
      <input v-model="describe" type="text">
      <button>Dodaj ocenę</button>
      <button @click="togglePanel">Zamknij</button> 
    </form>
  </div>
 
  

  <div v-if="isOpenMarkPanel" class="overlay" :style="{ backdropFilter: blurFilter }"> 
    <div class="panel" >
      <h3>{{ markSubject }}</h3>  
        <label for="">Ocena:  
          <div v-if="isEdit">
            <br>
            <input  v-model="editMark" type="number" style="position: relative; top: -17px; margin-bottom: -10px;">
          </div>
          <span v-else>{{ editMark }}</span>
        </label>
        <label for="">Opis:  
          <div v-if="isEdit">
            <br>
            <input  v-model="editMarkDescribtion" type="text" style="position: relative; top: -17px; margin-bottom: -10px;">
          </div>
          <span v-else>{{ editMarkDescribtion }}</span>
        </label> 
      <label for="">Data: {{ dateMark }}</label>
      <label for="">Przez: {{ teacherFromMark }}</label>
       
      <button v-if="isEdit" @click="EditMark()">Zapisz ocenę</button>
      <button v-else-if="!isEdit && authData.isTeacher" @click="switchToEditMark()">Edytuj ocenę</button>  <!---->
      <button v-if="authData.isTeacher && !isEdit" @click="deleteMark()">Usuń ocenę</button>
      <button @click="toggleMarkPanel">Zamknij</button> 
    </div> 
  </div>

    
 

  <h1 class="hed">Oceny</h1>
  <br>  

  <div v-if="authData.isAuthenticated">
    <!---<div class="nav-bar-teacher" v-if="authData.isTeacher" >
      <label>Klasa: </label>
      <select  id="wybor" name="wybor" v-model="selectedClass">
        <option v-for="c in authData.classes" :value="c.id">  {{ c.nazwa }} </option>
      </select>
      <label>Wybierz ucznia: </label>
      <select  id="wybor" name="wybor" v-model="selectedStudent">
        <option v-for="s in teacherStudents" :value="s.id">{{ s.imie }} {{ s.nazwisko }}</option>
      </select> 
      <button @click=" togglePanel(); blurEffect();">Nowa ocena</button> 
    </div>
  -->

  <div class="nav-bar-teacher" v-if="authData.isTeacher">
  <div class="form-group">
    <label for="wybor-klasa">Klasa:</label>
    <select id="wybor-klasa" name="wybor-klasa" v-model="selectedClass" @change="selectedStudent=null">
      <option v-for="c in authData.classes" :value="c.id">{{ c.nazwa }}</option>
    </select>
  </div>

  <div class="form-group">
    <label for="wybor-uczen">Wybierz ucznia:</label>
    <select id="wybor-uczen" name="wybor-uczen" v-model="selectedStudent">
      <option v-for="s in teacherStudents" :value="s.id">{{ s.imie }} {{ s.nazwisko }}</option>
    </select>
  </div>

  <button @click="togglePanel(); blurEffect();">Nowa ocena</button>
</div>



 

 
   <!--Wyswietl tabelę ocen jesli jest zalogowany-->
   <table border="2" class="marks-table">
      <tr>
          <th>Przedmioty</th>
          <th >Oceny</th>
      </tr>

      
      <!--Jeśli jest nauczycielem-->
      <tr v-if="authData.isTeacher" v-for="subject in teacherSubjects" :key="subject.name" class="marks-row" >
          <td>{{ subject.nazwa }}</td>
          <td class="marks-container" >

              
              <div v-for="(mark, index) in marks" :key="mark.description"  class="mark-box" >  
                  <div  v-if="mark.przedmiot_id===subject.id &&  mark.uczen_id==selectedStudent"  class="mark-box-num" @click="toggleMarkPanel(index, subject.nazwa) ">{{ mark.ocena }}</div> 
              </div>
            

          </td>
      </tr>
       


      <!--Jesli jest uczniem--> 
      <tr v-if="!authData.isTeacher" v-for="subject in authData.subjects" :key="subject.name" class="marks-row" >
          <td>{{ subject.nazwa }}</td>
          <td class="marks-container" >

              
              <div v-for="(mark,index) in marks" :key="mark.description"  class="mark-box" >  
                  <div  v-if="mark.przedmiot_id===subject.id && mark.uczen_id == authData.getUserId"  class="mark-box-num" @click="toggleMarkPanel(index, subject.nazwa) ">{{ mark.ocena }}</div> 
              </div>
              

          </td>
      </tr>
      



    </table>

 




  </div>
  <span v-else>Jeśli chcesz wyświetlić oceny musisz sie zalogować !!!</span>


 
   


  <div v-if="false">
  <h3>klasy</h3>
  <div v-for="c in classes">{{ c }}</div>
  <h3>oceny</h3>
  <div v-for="c in marks">{{ c }}</div>
  <h3>osoby</h3>
  <div v-for="c in persons">{{ c }}</div>
  <h3>przedmioty</h3>
  <div v-for="c in subjects">{{ c }}</div>
  </div>

</template>









<style scoped>


h3{
  color: v-bind('authData.selectedColor'); 
  margin-left: auto;
  margin-right: auto;
  margin-bottom: 10px;
}

.edit-panel
{
  display: flex;
  flex-direction: column;

}

.nav-bar-teacher  {
  display: flex;
  align-items: center;
  gap: 3rem; /* Odstępy między elementami */
  padding: 0.5rem; /* Wewnętrzne marginesy */ 
  margin-left: 240px;
  
}

.nav-bar-teacher button{
  width: auto;
}

.form-group {
  display: flex;
  flex-direction: column; /* Układ label nad select */
}

label {
  font-size: 0.9rem;
  margin-bottom: 0.2rem; /* Odstęp między label a select */
}















.hed{
  color: v-bind('authData.selectedColor'); 
  margin-bottom: 50px;
}
 .marks-table
 {
  margin-top: 5px;
 }
 .marks-table th {
  background-color: v-bind('authData.selectedColor'); 
}
.marks-table th,
.marks-table td {
  border: 1px solid  v-bind('authData.selectedColor'); 
  padding: 8px;
  text-align: left;
  
}
  
.overlay {
  width: 100%;
  height: 100%;
  position: fixed;
  top: 0;
  left: 0;
  background-color: rgba(124, 123, 123, 0.322); /* Ciemne, półprzezroczyste tło */
  display: flex;
  justify-content: center;
  align-items: center;
  transition: backdrop-filter 0.7s ease-in-out;  /* Efekt rozmycia z płynnością */
}

.panel { 
  display: flex;
  flex-direction: column;
  margin-right: 300px; 
  min-height: 300px;
  background: rgba(44, 44, 44, 0.829);
  border-radius: 10px;
  padding: 20px;
  z-index: 1;
  backdrop-filter: blur(0px);  /* Panel bez rozmycia */

  opacity: 0; /* Początkowo niewidoczny */
  transform: translateY(-20px); /* Opcjonalnie przesunięcie w górę */
  animation: fadeIn 2.8s forwards; /* Czas trwania 0.5s, zachowanie po animacji */

  border: 5px solid rgba(0, 0, 0, 0); 
  box-shadow: 0 0 20px rgba(0, 0, 0, 1.7);
}

/* Definicja animacji fadeIn */
@keyframes fadeIn {
  0% {
    opacity: 0;
    transform: translateY(-20px); /* Początkowa pozycja */
  }
  100% {
    opacity: 1;
    transform: translateY(0); /* Końcowa pozycja */
  }
}









.marks-table{
  color: rgb(223, 226, 14);
  
 }

 .marks-row{
   margin: 0;
 }

 .marks-container{
  width: 50vw;
  height: 50px;
  display: flex;
  padding-left: 15px;
  
 }



 .mark-box-num{
  background-color: rgb(69, 177, 7);
  width: 30px;
  height: 30px;
  padding: 4px;
  margin-right: 10px;
  text-align: center;
  border-radius: 3px;
  cursor: pointer;
  font-weight: 700;
  
 }

 .mark-box{
  margin-top: auto;
  margin-bottom: auto;
  
 }






 input, select{
  padding: 10px 20px 10px 20px;
  color: #3498db;
  width: 200px; 
  background-color: transparent;
  border: solid 2px #3498db;
  box-shadow: 0 0 4px #3498db, inset 0 0 4px #3498db;
  border-radius: 6px;
  font-weight: 550;
  margin-bottom: 8px;
 
}

select{
  width: auto;
  padding-left: 10px;
  padding-right: 8px;
  font-size: small; 
}


input::placeholder { 
    color: #3498db;  
}

button{
padding: 10px 20px 10px 20px;
  color:  #3561c2;
  width: 200px; 
  background-color: transparent;
  border: solid 2px #3561c2;
  box-shadow: 0 0 4px  #3561c2, inset 0 0 4px  #3561c2;
  border-radius: 6px;
  font-weight: 550;
  margin-top: 12px;
}

button:hover{
    background-color: #3561c2;
    color: rgba(18, 18, 18, 0.956); 
}

button:active{
    border: solid 2px white;
    box-shadow:  0 0 10px wheat;
    color: wheat;
}

 


</style>

 


 

 