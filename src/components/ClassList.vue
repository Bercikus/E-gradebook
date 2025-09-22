<!-- ClassList.vue -->
<template>
    <div>
      <h2>Klasy</h2>
      <ul>
        <li v-for="classItem in classes" :key="classItem.id">
          <button @click="$emit('selectClass', classItem.id)">
            {{ classItem.nazwa }}
          </button>
        </li>
      </ul>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import { db } from '../firebase';
  import { collection, getDocs } from 'firebase/firestore';
  
  const classes = ref([]);
  
  const fetchClasses = async () => {
    const querySnapshot = await getDocs(collection(db, 'klasy'));
    classes.value = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data().fields
    }));
  };
  
  onMounted(fetchClasses);
  </script>
  