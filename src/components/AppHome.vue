<script setup>
import { ref, computed } from 'vue';
import { useAuthStore } from '@/stores/authStore'; 

const authData = useAuthStore();

</script>

  




<template> 
    <h1>HOME</h1>
    <p>Witajcie w naszym dzienniku elektronicznym! Cieszymy się, że możemy wspólnie śledzić postępy i osiągnięcia naszych uczniów. Mamy nadzieję, że to narzędzie ułatwi komunikację i współpracę między nauczycielami, uczniami i rodzicami. Życzymy wszystkim owocnej nauki i wielu sukcesów!</p>
     
    <img src="https://www.zsa.edu.pl/wp-content/uploads/2022/03/E-DZIENNIK-1.png" width="78%" alt="">
</template>








<style scoped> 
p{
    padding-left: 80px;
    padding-right: 80px;
    text-align: justify;
    margin-bottom: auto;
}

h1{
    color: v-bind('authData.selectedColor'); 
    margin-bottom: 30px;
}
 
img{
    margin-bottom: auto;
}


</style>
