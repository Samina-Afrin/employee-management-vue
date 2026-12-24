<template>
  <Sidebar ref="sidebarRef" />

  <div
    v-if="mobileSidebarOpen"
    class="sidebar-overlay show"
    role="presentation"
    @click="closeMobileSidebar"
  ></div>

  <div class="main-wrapper">
    <Navbar
      @toggle-mobile-sidebar="toggleMobileSidebar"
      @toggle-desktop-sidebar="setDesktopSidebarMinimized"
      @logout="handleLogout"
    />

    <div
      v-if="logoutError"
      class="alert alert-danger m-3"
      role="alert"
    >
      {{ logoutError }}
    </div>

    <main class="flex-grow-1">
      <router-view />
    </main>

    <Footer />
  </div>
</template>

<script>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import Sidebar from '../components/layouts/Sidebar.vue'
import Navbar from '../components/layouts/Navbar.vue'
import Footer from '../components/layouts/Footer.vue'

export default {
  name: 'AppLayout',
  components: {
    Sidebar,
    Navbar,
    Footer
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const auth = useAuthStore()
    const sidebarRef = ref(null)
    const mobileSidebarOpen = ref(false)
    const logoutError = ref('')

    const toggleMobileSidebar = () => {
      mobileSidebarOpen.value = !mobileSidebarOpen.value

      if (mobileSidebarOpen.value) {
        sidebarRef.value?.toggleMobileSidebar()
      } else {
        sidebarRef.value?.closeMobileSidebar()
      }
    }

    const closeMobileSidebar = () => {
      mobileSidebarOpen.value = false
      sidebarRef.value?.closeMobileSidebar()
    }

    const setDesktopSidebarMinimized = (minimized) => {
      document.body.classList.toggle('sidebar-minimized', minimized)
    }

    const handleLogout = async () => {
      logoutError.value = ''

      try {
        await auth.logout()
        await router.replace({ name: 'login' })
      } catch (error) {
        logoutError.value = error.response?.data?.message
          || 'Unable to log out. Please try again.'
      }
    }

    watch(
      () => route.path,
      () => closeMobileSidebar()
    )

    onBeforeUnmount(() => {
      closeMobileSidebar()
      document.body.classList.remove('sidebar-minimized')
    })

    return {
      closeMobileSidebar,
      handleLogout,
      logoutError,
      mobileSidebarOpen,
      setDesktopSidebarMinimized,
      sidebarRef,
      toggleMobileSidebar
    }
  }
}
</script>
