<script setup>
import { ref, computed } from 'vue'; 
import { useAuthStore } from '@/stores/authStore'; 
 
const authData = useAuthStore();  
const userType = computed(() => authData.isTeacher ? 'nauczyciela' : 'ucznia');
const isOpenSubjects = ref(null);
const blurFilter = ref('');
const newSubjectName = ref('');
const newSubjectDesc = ref('');
const newSubjectReq = ref('');
const newSubjectRoom = ref(''); 
const selectedTeacherSubject = ref([]);



function updateColor(event) {
  authData.setColor(event.target.value);   // zapis nowy kolor w pinia
}

const togglePanelSubjects = () => {
    isOpenSubjects.value = !isOpenSubjects.value;
    
};

function reset(){
    // Resetowanie pól po dodaniu przedmotu
    newSubjectName.value = "";
    newSubjectDesc.value = "";
    newSubjectRoom.value = "";
    newSubjectReq.value = ""; 
}

// Funkcja zmieniająca efekt rozmycia
function blurEffect() { 
  blurFilter.value = 'blur(0px)'; 
  setTimeout(() => {
    blurFilter.value = 'blur(4px)';
  }, 1);
};
 







</script>








<template>  
    <h2>Panel {{ userType }}</h2>


    <div v-if="isOpenSubjects" class="overlay" :style="{ backdropFilter: blurFilter }">
        <div class="panel">
            <div class="tables-container">
                <!-- pierwsza tabela z polem do dodawania nowych przedmiotów -->
                <div class="table-wrapper">
                <table class="subjects-table">
                    <thead>
                    <tr>
                        <th>Przedmioty</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr v-for="subject in authData.subjects" :key="subject.id">
                        <td > 
                            <div class="checkCont"><input class="checkSub" type="checkbox" :value="subject.id" v-model="selectedTeacherSubject"> {{ subject.nazwa }}  </div>
                        </td>
                    </tr>
                     
                    <!-- Wiersz do dodawania nowego przedmiotu -->
                    <tr>
                        <td>
                            <input class="sub-new" v-model="newSubjectName" type="text" placeholder="Nazwa" /> <br>
                            <input  class="sub-new" v-model="newSubjectDesc" type="text" placeholder="Opis" ></input>
                            <input class="sub-new" v-model="newSubjectReq" type="text" placeholder="Wymagania" />
                            <div class="sala-addbtn">
                                <input class="sub-new sala" v-model="newSubjectRoom" type="text" placeholder="Sala" />
                                <button class="add-btn" @click="authData.addSubject(newSubjectName, newSubjectDesc, newSubjectReq, newSubjectRoom ); reset();">
                                    <span class="material-icons ">add</span>
                                </button>
                            </div>
                        </td>
                    </tr>
                    </tbody>
                </table>
                </div>

                
            </div>
            <button class="closePanelSub" @click="togglePanelSubjects(); authData.updateTeacherSubjects(selectedTeacherSubject)">Zamknij</button>
        </div> 
        
    </div>


    
   
    <!-- Panel użytkownika - wyświetlanie danych -->
    <div class="user-info">
      <img class="user-detail" src="https://static-00.iconduck.com/assets.00/profile-default-icon-512x511-v4sw4m29.png" width="150px" height="150px" alt="">
      <div>
      <div class="user-detail">
        <span class="material-icons">account_circle</span>
        <p class="detail">Imię: {{ authData.user.imie }}</p>
      </div>
      <div class="user-detail">
        <span class="material-icons">account_box</span>
        <p class="detail">Nazwisko: {{ authData.user.nazwisko }}</p>
      </div>
      <div class="user-detail">
        <span class="material-icons">email</span>
        <p class="detail">Email: {{ authData.user.email }}</p>
      </div>
    </div>
      <div v-if="isStudent" class="user-detail">
        <span class="material-icons">class</span>
        <p class="detail">Klasa: {{ authData.user.klasa_id }}</p>
      </div>
      <button v-if="authData.isTeacher" class="addSubBtn" @click=" blurEffect(); togglePanelSubjects();">Edytuj przedmioty</button>
      <div class="designColor">
        <label >Wybierz główny kolor designu </label>
        <input type="color" @input="updateColor" /> 
      </div>
  
      <div>
        <span>Wyświetlanie alertów po udanej akcji  </span>
        <button @click="authData.ifAlert = !authData.ifAlert"  :class="['toggle-button', { active: authData.ifAlert }]" >
          {{ authData.ifAlert ? 'ON' : 'OFF' }}
        </button>
      </div>


      <div class="storage">
        <h4>Zmień zdjęcie profilowe</h4>
        <input type="file" @change="e => uploadImage(e.target.files[0])" />
        
        <div class="images">
          <h3> </h3>
          <div v-for="image in images" :key="image.id" class="image-card">
            <img :src="image.url" :alt="image.name" />
            <p>{{ image.name }}</p>
            <button @click="deleteImage(image.id, image.name)">Usuń</button>
          </div>
        </div>
      </div>

    </div>

    
 
</template>








<style scoped>

.designColor{
  margin-top: 20px;
}

.user-panel {
  padding: 20px;
  background-color: #f4f4f9;
  border-radius: 8px;
  width: 300px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);
}




.user-info {
  display: flex;
  flex-direction: column;
  margin-top: 20px; /* Odstęp od paska nagłówka */
  padding: 0;
  color: white; /* Biały tekst, aby pasował do ciemnego tła */
  margin-bottom: auto;

 
  justify-content: center;
  align-items: center;
}

.user-info .user-detail {
  display: flex;
  align-items: center;
  margin-bottom: 8px; /* Odstęp między danymi */
  font-size: 14px;
}

.material-icons {
  margin-right: 8px; /* Odstęp między ikoną a tekstem */
  color: #00c084; /* Kolor ikon - zielony */
}

.user-info .detail {
  font-weight: 400; /* Subtelny, zwykły tekst */
}







.sala-addbtn {
  display: flex;   
}

.sala{
    width: 60%;
}

.checkSub{
    height: 14px; 
    margin-top: 5px;
    margin-left: 4px;
}
.sub-new{
    height: 32px;
    margin-bottom: 8px;
    padding-left: 7px; 
}
.add-btn{
    /*all: unset;*/
    width: 20px; 
    height: 20px;   
    padding-right: 30px;
    padding-left: 6px;
    padding-bottom: 30px;
    padding-top: 5px;
    margin-top: 0;
    margin-left: 5px;
}

.closePanelSub{
    margin-left: 12px;
    margin-right: 20px;
}

.tables-container {
  display: flex;
  max-width: 200px;
  border-radius: 10px;
}

.table-wrapper {
  width: 45%; 
}

.subjects-table {
  width: 100%;
  border-collapse: collapse;
 
}

.subjects-table th,
.subjects-table td {
  border: 1px solid #00c084;
  padding: 8px;
  text-align: left;
  
}

.subjects-table th {
  background-color: #00c084;
}

.checkCont{
    display: flex;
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
  overflow: auto;  /* Przewijanie całej strony */
}

 

 
.panel {  
    
  position: absolute; 
  margin-right: 550px;
  margin-top: 30px; 
  top: 50px;
  min-width: 100px;
  min-height: 200px; 
  background: rgba(44, 44, 44, 0.63);
  border-radius: 10px;
  padding: 20px;
  z-index: 1;
  backdrop-filter: blur(0px);  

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

 

input {
 
  color: #3498db; 
  background-color: transparent;
  border: solid 2px #3498db;
  box-shadow: 0 0 4px #3498db, inset 0 0 4px #3498db;
  border-radius: 6px;
  font-weight: 550; 
    margin-right: 20px;
}

input::placeholder { 
    color: #3498db67;  
    font-weight: 400;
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

h4{
  margin-left: 30px;
  margin-right: auto; 
  color: v-bind('authData.selectedColor'); 
  margin-top: 10px;
}

.storage input{
  width: 210px;
  margin-left: 18px;
}

h2{
  margin-left: auto;
  margin-right: auto; 
  color: v-bind('authData.selectedColor'); 
  margin-top: 10px; 
 /* color: #00c084; */ 
  

}

 .material-icons{
  color: v-bind('authData.selectedColor'); 
 }


 
 


.toggle-button {
  width: 42px; 
  padding-left: 0px;
  padding-right: 0px;
  font-size: smaller;
  border: 2px solid #ccc;
  border-radius: 5px;
  background-color: #f5f5f5;
  color: #333;
  cursor: pointer;
  transition: background-color 0.3s, color 0.3s;
}

.toggle-button.active {
  background-color: #4caf50;
  color: white;
}

.toggle-button:hover {
  background-color: #ddd;
}
 

</style>
