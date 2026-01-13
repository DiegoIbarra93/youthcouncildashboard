import { createRouter, createWebHistory } from 'vue-router';
import Dashboard from '../views/Dashboard.vue';
import Voting from '../views/Voting.vue';

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard
  },
  {
    path: '/voting',
    name: 'Voting',
    component: Voting
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
