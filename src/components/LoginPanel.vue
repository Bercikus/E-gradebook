<script setup>
import { ref, computed } from 'vue'; 
import { useAuthStore } from '@/stores/authStore'; 
 
const authData = useAuthStore(); 
const email = ref("");
const password = ref("");

const handleLogin = function(){  
    authData.login(email.value, password.value); 
}
</script>



<template> 
    <form action="" v-on:submit.prevent="handleLogin()">
        <h2>Logowanie</h2> 
        <input v-model="email" placeholder="E-mail" type="email"> 
        <input v-model="password" placeholder="Hasło" type="password">
        <button>Loguj</button>

    </form> 
 
</template>








<style scoped>

input {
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

 


</style>
