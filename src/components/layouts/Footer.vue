<template>
  <footer class="footer-custom">
    <div class="footer-left">
      <span class="footer-logo">
        <i class="bi bi-asterisk"></i>
        Worker Management
      </span>

      <span class="footer-separator">|</span>

      <span class="footer-copy">
        &copy; {{ currentYear }} Worker Management System.
        All rights reserved.
      </span>
    </div>

    <div class="footer-right">
      <ul class="footer-links">
        <li>
          <router-link to="/" class="footer-link">
            Dashboard
          </router-link>
        </li>

        <li>
          <router-link to="/employee" class="footer-link">
            Workers
          </router-link>
        </li>

        <li>
          <router-link to="/reports" class="footer-link">
            Reports
          </router-link>
        </li>
      </ul>
    </div>
  </footer>
</template>

<script>
export default {
  name: 'AppFooter',
  setup() {
    return {
      currentYear: new Date().getFullYear()
    }
  }
}
</script>
