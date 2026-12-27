import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from './layouts/AppLayout.vue'
import Dashboard from './views/Dashboard.vue'
import MyProfile from './views/employee/MyProfile.vue'
import EditMyProfile from './views/employee/EditMyProfile.vue'
import EmployeeList from './views/employees/EmployeeList.vue'
import Department from './views/department/Department.vue'
import Designation from './views/designation/Designation.vue'
import AttendanceList from './views/attendance/AttendanceList.vue'
import AttendanceForm from './views/attendance/AttendanceForm.vue'
import AttendanceDetails from './views/attendance/AttendanceDetails.vue'
import LeaveList from './views/leave/LeaveList.vue'
import LeaveCreate from './views/leave/LeaveCreate.vue'
import LeaveDetails from './views/leave/LeaveDetails.vue'
import PayrollList from './views/payroll/PayrollList.vue'
import PayrollDetails from './views/payroll/PayrollDetails.vue'
import Payslip from './views/payroll/Payslip.vue'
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
        },
        {
          path: 'employee',
          name: 'employee-profile',
          component: EmployeeList
        },
        {
          path: 'department',
          name: 'department',
          component: Department
        },
        {
          path: 'designation',
          name: 'designation',
          component: Designation
        },
        {
          path: 'attendance',
          name: 'attendance-list',
          component: AttendanceList
        },
        {
          path: 'attendance/create',
          name: 'attendance-create',
          component: AttendanceForm
        },
        {
          path: 'attendance/:id',
          name: 'attendance-details',
          component: AttendanceDetails
        },
        {
          path: 'attendance/:id/edit',
          name: 'attendance-edit',
          component: AttendanceForm
        },
        {
          path: 'leave',
          name: 'leave-list',
          component: LeaveList
        },
        {
          path: 'leave/create',
          name: 'leave-create',
          component: LeaveCreate
        },
        {
          path: 'leave/:id',
          name: 'leave-details',
          component: LeaveDetails
        },
        {
          path: 'payroll',
          name: 'payroll-list',
          component: PayrollList
        },
        {
          path: 'payroll/:id/payslip',
          name: 'payroll-payslip',
          component: Payslip
        },
        {
          path: 'payroll/:id',
          name: 'payroll-details',
          component: PayrollDetails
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
