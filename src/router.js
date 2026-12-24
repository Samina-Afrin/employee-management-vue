import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from './layouts/AppLayout.vue'
import Dashboard from './views/Dashboard.vue'
import MyProfile from './views/employee/MyProfile.vue'
import EditMyProfile from './views/employee/EditMyProfile.vue'
import Login from './views/auth/Login.vue'
import { useAuthStore } from './stores/auth'

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: Login
    },
    {
      path: '/',
      component: AppLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'dashboard',
          component: Dashboard
        },
        {
          path: 'my-profile',
          name: 'my-profile',
          component: MyProfile
        },
        {
          path: 'my-profile/edit',
          name: 'my-profile-edit',
          component: EditMyProfile
        }
      ]
    }
  ]
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

  try {
    const user = await auth.restoreSession()

    if (to.name === 'login' && user) {
      const redirect = to.query.redirect
      return typeof redirect === 'string'
        && redirect.startsWith('/')
        && !redirect.startsWith('//')
        ? redirect
        : { name: 'dashboard' }
    }

    if (requiresAuth && !user) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }

    return true
  } catch {
    if (to.name === 'login') {
      return to.query.apiUnavailable
        ? true
        : { name: 'login', query: { ...to.query, apiUnavailable: '1' } }
    }

    return requiresAuth
      ? {
          name: 'login',
          query: {
            redirect: to.fullPath,
            apiUnavailable: '1'
          }
        }
      : true
  }
})

export default router
