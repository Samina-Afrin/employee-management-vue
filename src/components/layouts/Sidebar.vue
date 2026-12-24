<template>
  <div class="sidebar-wrapper" id="sidebar" :class="{ show: mobileOpen }">
    <router-link to="/" class="sidebar-brand">
      <i class="bi bi-asterisk"></i>
      <span>employee management</span>
    </router-link>

    <div class="flex-grow-1 overflow-y-auto">
      <div class="sidebar-menu-section">
        <div class="sidebar-menu-title">Main Menu</div>

        <ul class="sidebar-menu-list">
          <li class="sidebar-menu-item">
            <router-link
              to="/"
              class="sidebar-menu-link"
              :class="{ active: isPathActive('/') }"
            >
              <i class="bi bi-grid-fill"></i>
              <span>Dashboard</span>
            </router-link>
          </li>
          <li class="sidebar-menu-item">
            <router-link
              to="/my-profile"
              class="sidebar-menu-link"
              :class="{ active: isPathActive('/my-profile') }"
            >
              <i class="bi bi-person-vcard-fill"></i>
              <span>My Profile</span>
            </router-link>
          </li>
        </ul>
      </div>

      <div class="sidebar-menu-section">
        <div class="sidebar-menu-title">HR Management</div>

        <ul class="sidebar-menu-list">
          <li class="sidebar-menu-item">
            <router-link
              to="/employee"
              class="sidebar-menu-link"
              :class="{ active: isPathActive('/employee') }"
            >
              <i class="bi bi-people-fill"></i>
              <span>Employee</span>
            </router-link>
          </li>

          <li class="sidebar-menu-item">
            <router-link
              to="/department"
              class="sidebar-menu-link"
              :class="{ active: isPathActive('/department') }"
            >
              <i class="bi bi-building"></i>
              <span>Department</span>
            </router-link>
          </li>

          <li class="sidebar-menu-item">
            <router-link
              to="/designation"
              class="sidebar-menu-link"
              :class="{ active: isPathActive('/designation') }"
            >
              <i class="bi bi-person-badge-fill"></i>
              <span>Designation</span>
            </router-link>
          </li>

          <li class="sidebar-menu-item">
            <router-link
              to="/attendance"
              class="sidebar-menu-link"
              :class="{ active: isPathActive('/attendance') }"
            >
              <i class="bi bi-calendar-check-fill"></i>
              <span>Attendance</span>
            </router-link>
          </li>

          <li class="sidebar-menu-item">
            <router-link
              to="/leave"
              class="sidebar-menu-link"
              :class="{ active: isPathActive('/leave') }"
            >
              <i class="bi bi-calendar2-minus-fill"></i>
              <span>Leave</span>
            </router-link>
          </li>

          <li class="sidebar-menu-item">
            <router-link
              to="/payroll"
              class="sidebar-menu-link"
              :class="{ active: isPathActive('/payroll') }"
            >
              <i class="bi bi-cash-stack"></i>
              <span>Payroll</span>
            </router-link>
          </li>

        </ul>
      </div>
    </div>

    <div class="sidebar-profile">
      <img
        src="/assets/images/avatar.png"
        :alt="profileName"
        class="sidebar-profile-img"
      >

      <div class="sidebar-profile-info">
        <div class="sidebar-profile-name">{{ profileName }}</div>
        <div class="sidebar-profile-email">{{ profileEmail }}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AppSidebar'
}
</script>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../../stores/auth'

const route = useRoute()
const auth = useAuthStore()
const mobileOpen = ref(false)
const profileName = computed(() => auth.user?.name || 'Employee')
const profileEmail = computed(() => auth.user?.email || '')

const isPathActive = (path) => {
  if (path === '/') {
    return route.path === path
  }

  return route.path === path || route.path.startsWith(`${path}/`)
}

const toggleMobileSidebar = () => {
  mobileOpen.value = !mobileOpen.value
}

const closeMobileSidebar = () => {
  mobileOpen.value = false
}

watch(
  () => route.path,
  closeMobileSidebar
)

// eslint-disable-next-line no-undef
defineExpose({ toggleMobileSidebar, closeMobileSidebar })
</script>
