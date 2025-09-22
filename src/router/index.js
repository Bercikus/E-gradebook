import { createRouter, createWebHistory } from "vue-router";
import AppHome from "@/components/AppHome.vue";
import MarksList from "@/components/MarksList.vue";
import LoginPanel from "@/components/LoginPanel.vue";
import RegisterPanel from "@/components/RegisterPanel.vue";
import UserPanel from "@/components/UserPanel.vue";


const router = createRouter({
    history: createWebHistory(),
    routes: [
       // {path: '/', redirect: '/home'},
        {path: '/', component: AppHome, alias: '/home'},
        {path: '/oceny', component: MarksList, alias: '/marks', props: true}, 
        {path: '/login', component: LoginPanel, alias: '/signin'}, 
        {path: '/register', component: RegisterPanel, alias: '/singup'}, 
        {path: '/userpanel', component: UserPanel, alias: '/user'}, 
    ]
});

export default router;



 
        /* {path: '/Laliga/:param?', component: Table1,
            beforeEnter(to, from, next){
                console.log(to, from);
                next();
            }
        },
        {path: '/Premierleague', component: Table2 },
        { path: '/:notFound(.*)', component: AppHome }*/ 







