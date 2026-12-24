<template>
  <header class="navbar-custom">
    <div class="navbar-left">
      <button
        class="btn-desktop-toggle d-none d-xl-flex align-items-center justify-content-center me-3"
        id="desktop-sidebar-toggle"
        type="button"
        :aria-label="desktopSidebarMinimized ? 'Expand Sidebar' : 'Minimize Sidebar'"
        @click="toggleDesktopSidebar"
      >
        <i :class="desktopSidebarMinimized ? 'bi bi-chevron-bar-right' : 'bi bi-chevron-bar-left'"></i>
      </button>

      <button
        class="sidebar-toggle-btn me-2"
        id="sidebar-toggle"
        type="button"
        aria-label="Toggle Navigation"
        @click="emit('toggle-mobile-sidebar')"
      >
        <i class="bi bi-list"></i>
      </button>

      <div class="dropdown ms-2">
        <button
          id="quick-actions-dropdown"
          ref="quickActionsToggle"
          class="btn-quick-action dropdown-toggle"
          type="button"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          <i class="bi bi-plus-lg"></i>
          <span>Create</span>
        </button>

        <ul
          class="dropdown-menu dropdown-menu-quick-action"
          aria-labelledby="quick-actions-dropdown"
        >
          <li class="dropdown-header">Quick Actions</li>
          <li>
            <router-link class="dropdown-item" to="/employee/create">
              <i class="bi bi-person-plus"></i>
              Add Employee
            </router-link>
          </li>
          <li>
            <router-link class="dropdown-item" to="/attendance/create">
              <i class="bi bi-calendar-plus"></i>
              Add Attendance
            </router-link>
          </li>
          <li>
            <router-link class="dropdown-item" to="/salary/create">
              <i class="bi bi-cash"></i>
              Add Salary
            </router-link>
          </li>
          <li>
            <router-link class="dropdown-item" to="/department/create">
              <i class="bi bi-building"></i>
              Add Department
            </router-link>
          </li>
          <li>
            <router-link class="dropdown-item" to="/designation/create">
              <i class="bi bi-person-badge-fill"></i>
              Add Designation
            </router-link>
          </li>
          <li>
            <router-link class="dropdown-item" to="/company-assets/create">
              <i class="bi bi-laptop"></i>
              Add Company Asset
            </router-link>
          </li>
          <li>
            <router-link class="dropdown-item" to="/provident-fund/create">
              <i class="bi bi-piggy-bank"></i>
              Open Provident Fund
            </router-link>
          </li>
        </ul>
      </div>
    </div>

    <div class="navbar-search-wrapper">
      <input
        v-model="searchQuery"
        type="text"
        class="navbar-search-input"
        placeholder="Search workers, attendance, salary..."
        id="main-search"
        @keyup.enter="submitSearch"
      >

      <button
        class="navbar-search-btn"
        type="button"
        aria-label="Search"
        @click="submitSearch"
      >
        <i class="bi bi-search"></i>
      </button>
    </div>

    <div class="navbar-actions">
      <button
        class="navbar-action-btn me-1"
        aria-label="Toggle Fullscreen"
        id="btn-fullscreen"
        type="button"
        @click="toggleFullscreen"
      >
        <i :class="isFullscreen ? 'bi bi-fullscreen-exit' : 'bi bi-arrows-fullscreen'"></i>
      </button>

      <div class="dropdown ms-2">
        <button
          id="profile-dropdown"
          ref="profileToggle"
          class="navbar-profile-btn dropdown-toggle"
          type="button"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          <img
            src="/assets/images/avatar.png"
            alt="Profile Image"
            class="navbar-profile-img"
          >

          <span class="navbar-profile-name d-none d-md-inline">
            {{ profileName }}
          </span>

          <i class="bi bi-chevron-down navbar-profile-caret"></i>
        </button>

        <ul
          class="dropdown-menu dropdown-menu-end dropdown-menu-profile"
          aria-labelledby="profile-dropdown"
        >
          <li class="dropdown-header">Welcome {{ profileName }}!</li>
          <li>
            <a class="dropdown-item" href="#" @click.prevent>
              <i class="bi bi-person"></i>
              My Account
            </a>
          </li>
          <li>
            <a class="dropdown-item" href="#" @click.prevent>
              <i class="bi bi-gear"></i>
              Settings
            </a>
          </li>
          <li>
            <hr class="dropdown-divider">
          </li>
          <li>
            <button
              class="dropdown-item text-danger"
              type="button"
              @click="emit('logout')"
            >
              <i class="bi bi-box-arrow-right"></i>
              Logout
            </button>
          </li>
        </ul>
      </div>
    </div>
  </header>
</template>

<script>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Dropdown from 'bootstrap/js/dist/dropdown'
import { useAuthStore } from '../../stores/auth'

export default {
  name: 'AppNavbar',
  emits: ['toggle-desktop-sidebar', 'toggle-mobile-sidebar', 'search', 'logout'],
  setup(props, { emit }) {
    const auth = useAuthStore()
    const quickActionsToggle = ref(null)
    const profileToggle = ref(null)
    const profileName = computed(() => auth.user?.name || 'Employee')
    const searchQuery = ref('')
    const desktopSidebarMinimized = ref(false)
    const isFullscreen = ref(false)
    let quickActionsDropdown
    let profileDropdown

    const syncFullscreenState = () => {
      isFullscreen.value = Boolean(document.fullscreenElement)
    }

    const toggleDesktopSidebar = () => {
      desktopSidebarMinimized.value = !desktopSidebarMinimized.value
      emit('toggle-desktop-sidebar', desktopSidebarMinimized.value)
    }

    const submitSearch = () => {
      emit('search', searchQuery.value)
    }

    const toggleFullscreen = async () => {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen()
        } else {
          await document.documentElement.requestFullscreen()
        }
      } catch (error) {
        console.error('Unable to toggle fullscreen mode:', error)
      }
    }

    onMounted(() => {
      quickActionsDropdown = Dropdown.getOrCreateInstance(quickActionsToggle.value)
      profileDropdown = Dropdown.getOrCreateInstance(profileToggle.value)
      document.addEventListener('fullscreenchange', syncFullscreenState)
      syncFullscreenState()
    })

    onBeforeUnmount(() => {
      quickActionsDropdown?.dispose()
      profileDropdown?.dispose()
      document.removeEventListener('fullscreenchange', syncFullscreenState)
    })

    return {
      desktopSidebarMinimized,
      emit,
      isFullscreen,
      profileToggle,
      profileName,
      quickActionsToggle,
      searchQuery,
      submitSearch,
      toggleDesktopSidebar,
      toggleFullscreen
    }
  }
}
</script>
