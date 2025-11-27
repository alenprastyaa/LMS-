import { createRouter, createWebHistory } from 'vue-router';
import Dashboard from '../components/Dashboard.vue';
import Roles from '../components/Roles.vue';
import Users from '../components/Users.vue';
import Classes from '../components/Classes.vue';
import Students from '../components/Students.vue';
import Teachers from '../components/Teachers.vue';
import TeacherClasses from '../components/TeacherClasses.vue';
import LearningMaterials from '../components/LearningMaterials.vue';
import StudentMaterials from '../components/StudentMaterials.vue';
import Profile from '../components/Profile.vue';
import GenerateQr from '../components/GenerateQr.vue';
import Attendance from '../components/Attendance.vue';
import Login from '../views/Login.vue';
import StudentAssignments from '../components/StudentAssignments.vue';
import Discussions from '../components/Discussions.vue';
import TeacherDiscussions from '../components/TeacherDiscussions.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/roles',
    name: 'Roles',
    component: Roles,
    meta: { requiresAuth: true }
  },
  {
    path: '/users',
    name: 'Users',
    component: Users,
    meta: { requiresAuth: true }
  },
  {
    path: '/classes',
    name: 'Classes',
    component: Classes,
    meta: { requiresAuth: true }
  },
  {
    path: '/students',
    name: 'Students',
    component: Students,
    meta: { requiresAuth: true }
  },
  {
    path: '/teachers',
    name: 'Teachers',
    component: Teachers,
    meta: { requiresAuth: true }
  },
  {
    path: '/teacher-classes',
    name: 'TeacherClasses',
    component: TeacherClasses,
    meta: { requiresAuth: true }
  },
  {
    path: '/learning-materials',
    name: 'LearningMaterials',
    component: LearningMaterials,
    meta: { requiresAuth: true }
  },
  {
    path: '/student-materials',
    name: 'StudentMaterials',
    component: StudentMaterials,
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { requiresAuth: true }
  },
  {
    path: '/generate-qr',
    name: 'GenerateQr',
    component: GenerateQr,
    meta: { requiresAuth: true }
  },
  {
    path: '/attendance',
    name: 'Attendance',
    component: Attendance,
    meta: { requiresAuth: true }
  },
  {
    path: '/student-assignment',
    name: 'student-assignment',
    component: StudentAssignments,
    meta: { requiresAuth: true }
  },
  {
    path: '/discussion',
    name: 'discussion',
    component: Discussions,
    meta: { requiresAuth: true }
  },
  {
    path: '/teacher-discussion',
    name: 'teacher-discussion',
    component: TeacherDiscussions,
    meta: { requiresAuth: true }
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const loggedIn = localStorage.getItem('authToken');

  // Check if the route requires authentication
  if (to.meta.requiresAuth) {
    if (loggedIn) {
      next(); // User is logged in, proceed to the route
    } else {
      next('/login'); // User is not logged in, redirect to login page
    }
  }
  // If the route does not require authentication (like the login page)
  else {
    // If user is logged in and tries to access login page, redirect to dashboard
    if (loggedIn && to.name === 'Login') {
      next('/');
    } else {
      next(); // Proceed as normal
    }
  }
});

export default router;
