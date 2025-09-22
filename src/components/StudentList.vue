<!-- StudentList.vue -->
<template>
    <div>
      <h3>Uczniowie w klasie</h3>
      <ul>
        <li v-for="student in students" :key="student.id">
          <button @click="$emit('selectStudent', student.id)">
            {{ student.imie }} {{ student.nazwisko }}
          </button>
        </li>
      </ul>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted, watch } from 'vue';
  import { db } from '../firebase';
  import { collection, getDocs, query, where } from 'firebase/firestore';
  
  const props = defineProps(['classId']);
  const students = ref([]);
  
  const fetchStudents = async () => {
    if (!props.classId) return;
    const studentsQuery = query(collection(db, 'osoby'), where('klasa_id', '==', props.classId));
    const querySnapshot = await getDocs(studentsQuery);
    students.value = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data().fields
    }));
  };
  
  // Wywołaj ponownie fetchStudents przy zmianie klasy
  watch(() => props.classId, fetchStudents);
  onMounted(fetchStudents);
  </script>
  