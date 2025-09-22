<template>
    <div class="grade-table">
      <h3>Oceny ucznia</h3>
      <table>
        <thead>
          <tr>
            <th>Przedmiot</th>
            <th>Oceny cząstkowe (Okres 1)</th>
            <th>Śr I</th>
            <th>Oceny cząstkowe (Okres 2)</th>
            <th>Śr II</th>
            <th>Rok</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="subject in subjectsWithGrades" :key="subject.id">
            <td>{{ subject.nazwa }}</td>
            <td>
              <div v-for="grade in subject.ocenyOkres1" :key="grade.id" :class="getGradeClass(grade.ocena)">
                {{ grade.ocena }}
              </div>
            </td>
            <td>{{ subject.sredniaOkres1 }}</td>
            <td>
              <div v-for="grade in subject.ocenyOkres2" :key="grade.id" :class="getGradeClass(grade.ocena)">
                {{ grade.ocena }}
              </div>
            </td>
            <td>{{ subject.sredniaOkres2 }}</td>
            <td>{{ subject.rocznaOcena }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import { db } from '../firebase';
  import { collection, getDocs, query, where } from 'firebase/firestore';
  
  const props = defineProps(['studentId']);
  const subjectsWithGrades = ref([]);
  
  // Pobiera oceny ucznia, organizując je według przedmiotów i okresów
  const fetchGradesAndSubjects = async () => {
    const subjectsSnapshot = await getDocs(collection(db, 'przedmioty'));
    const subjects = subjectsSnapshot.docs.map(doc => ({
      id: doc.id,
      nazwa: doc.data().fields.nazwa,
      ocenyOkres1: [],
      ocenyOkres2: [],
      sredniaOkres1: null,
      sredniaOkres2: null,
      rocznaOcena: null
    }));
  
    const gradesQuery = query(collection(db, 'oceny'), where('uczen_id', '==', props.studentId));
    const gradesSnapshot = await getDocs(gradesQuery);
    const grades = gradesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data().fields
    }));
  
    // Organizowanie ocen według przedmiotów i okresów
    subjects.forEach(subject => {
      const subjectGrades = grades.filter(grade => grade.przedmiot_id === subject.id);
      subject.ocenyOkres1 = subjectGrades.filter(grade => grade.okres === 1);
      subject.ocenyOkres2 = subjectGrades.filter(grade => grade.okres === 2);
  
      subject.sredniaOkres1 = calculateAverage(subject.ocenyOkres1);
      subject.sredniaOkres2 = calculateAverage(subject.ocenyOkres2);
      subject.rocznaOcena = calculateYearGrade(subject.sredniaOkres1, subject.sredniaOkres2);
    });
  
    subjectsWithGrades.value = subjects;
  };
  
  // Funkcja do obliczania średniej ocen
  const calculateAverage = (grades) => {
    if (grades.length === 0) return null;
    const sum = grades.reduce((acc, grade) => acc + parseInt(grade.ocena), 0);
    return (sum / grades.length).toFixed(2);
  };
  
  // Funkcja do obliczania oceny rocznej
  const calculateYearGrade = (sredniaOkres1, sredniaOkres2) => {
    if (!sredniaOkres1 || !sredniaOkres2) return null;
    return ((parseFloat(sredniaOkres1) + parseFloat(sredniaOkres2)) / 2).toFixed(2);
  };
  
  // Klasy CSS dla różnych ocen (opcjonalnie)
  const getGradeClass = (grade) => {
    if (grade >= 5) return 'high-grade';
    if (grade >= 3) return 'medium-grade';
    return 'low-grade';
  };
  
  onMounted(fetchGradesAndSubjects);
  </script>
  
  <style scoped>
  .grade-table table {
    width: 100%;
    border-collapse: collapse;
  }
  .grade-table th, .grade-table td {
    border: 1px solid #ddd;
    padding: 8px;
    text-align: center;
  }
  .high-grade {
    background-color: #a4de02; /* Zielony */
  }
  .medium-grade {
    background-color: #f7ea00; /* Żółty */
  }
  .low-grade {
    background-color: #f55442; /* Czerwony */
  }
  </style>
  