<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/authStore'; 
import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/firebase';
 
const authData = useAuthStore();
const newEmail = ref("");
const newPassword = ref("");
const newRule = ref(false);
const newClass = ref("");
const name = ref("");
const lastname = ref("");
const selectedClass = ref(null); 
const selectedSubjectIds = ref([]);

const handleRegister = () => {
    let rule = newRule.value ? "nauczyciel" : "uczen";   //Jesli przekazana wartosc z checkboxa, jest true to przypisuje nauczyciel
    authData.register(newEmail.value, newPassword.value, name.value, lastname.value, rule, selectedClass.value, selectedSubjectIds.value);
}

const AddNewClass = async () => {
  if (!newClass.value) {
      alert("Podaj klasę!");
      return;
  }  
 
   try {
    const documentData = {
      nazwa: newClass.value, 
      uczniowie_id: [],
      wychowawca_id: "",  
    };

    const docRef = await addDoc(collection(db, 'klasy'), documentData);

    authData.classes.push(documentData);
    // Resetowanie pól po dodaniu oceny
    newClass.value="";
    setTimeout(() => {
      if(authData.ifAlert)  alert("Klasa dodana!");
    }, 400);

 
  } catch (e) {
    console.error("Błąd podczas dodawania klasy: ", e);
  }  
  
};


</script>

  



<template>  
    <form action="" v-on:submit.prevent="handleRegister()">
        <h2>Rejestracja</h2> 
        <input v-model="newEmail" class="in" placeholder="E-mail" type="email"> 
        <input v-model="newPassword" class="in"  placeholder="Nowe hasło" type="password"> 
        <input v-model="name" class="in" placeholder="Imię" type="text"> 
        <input v-model="lastname" class="in" placeholder="Nazwisko" type="text"> 
        <label><input v-model="newRule" class="cb" type="checkbox"   > Nauczyciel</label>
        <div v-if="!newRule" class="user-data">
            <span>Klasa: </span>
            <select class="in class-select" id="wybor" name="wybor" v-model="selectedClass">
                <option v-for="c in authData.classes" :value="c.id">  {{ c.nazwa }}</option>
            </select>
            <input class="newClassInput in" type="text" name="" id="" placeholder="Klasa" v-model="newClass">
            <button class="newClassButton" type="button" @click="AddNewClass">+</button>
        </div>
        <div v-else> 
            <label class="choose-sub-lab" for="subjects">Wybierz przedmioty:</label> 
            <div class="subjects-grid" >
            <div 
                v-for="subject in authData.subjects" :key="subject.id"  class="subject-item"  > 
                <input class="in"  type="checkbox"  :value="subject.id" v-model="selectedSubjectIds" />
                <label>{{ subject.nazwa }}</label>
            </div>
            </div>

       
             
            
        </div>
        <button>Rejestruj</button>

    </form>

</template>








<style scoped>

.newClassInput::placeholder{
  color: #2e93d652;
  font-size: 12px;  
}

.user-data{
  margin-top: -20px;
}


/* Siatka dla przedmiotów - 3 kolumny */
.subjects-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* 3 kolumny */
  gap: 10px;
  margin-top: 5px;
  font-size: small;
}

.subjects-grid input[type="checkbox"]{
  width: auto;
  height: auto;
}

.choose-sub-lab{
  margin-bottom: 0px;
}

/* Styl dla pojedynczego elementu z checkboxem */
.subject-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* Styl checkboxa */
input[type="checkbox"] {
  width: 20px;
  height: 20px;
}

/* Styl etykiety przedmiotu */
 






.cb{
    padding: 10px 20px 10px 20px;
    width: none;
  color: #22b317; 
  background-color: red;
  border: solid 2px #3498db;
  box-shadow: 0 0 4px #3498db, inset 0 0 4px #3498db;
  border-radius: 6px;
  font-weight: 550; 
  margin-bottom: 13px; 
  margin-right: 8px;
}

.in {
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

h2{
    margin-left: auto;
    margin-right: auto;
    color: v-bind('authData.selectedColor');
}


.newClassInput{
  width: 45px;
  padding: 5px 9px 6px 9px;
  margin-left: 15px;
}

.newClassButton{
  padding: 5px 9px 6px 9px;
  width: auto;
  font-size: medium;
  margin-left: 10px;
}
 
.class-select{
  width: 49px;
  height: 30px;
  padding: 3px;
}



 


</style>
