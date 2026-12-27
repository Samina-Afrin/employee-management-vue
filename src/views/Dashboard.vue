<template>
  <section class="container-fluid pt-3 self-service-dashboard">
    <header class="dashboard-welcome">
      <div class="dashboard-welcome-copy">
        <span class="dashboard-eyebrow">
          <i class="bi bi-stars me-2" aria-hidden="true"></i>
          Employee self-service
        </span>
        <h1>{{ welcomeTitle }}</h1>
        <p>Your personal overview of work, time off and compensation.</p>
      </div>

      <div class="dashboard-welcome-actions">
        <span class="dashboard-today">
          <i class="bi bi-calendar3 me-2" aria-hidden="true"></i>
          {{ todayLabel }}
        </span>
        <button
          class="btn dashboard-refresh-button"
          type="button"
          :disabled="isRefreshing"
          @click="refreshDashboard"
        >
          <span
            v-if="isRefreshing"
            class="spinner-border spinner-border-sm me-2"
            aria-hidden="true"
          ></span>
          <i v-else class="bi bi-arrow-clockwise me-2" aria-hidden="true"></i>
          Refresh
        </button>
      </div>
    </header>

    <section class="dashboard-identity-grid" aria-label="Employee identity">
      <article class="card dashboard-profile-card">
        <template v-if="sectionStatus.profile === 'loading'">
          <div class="dashboard-card-state" role="status" aria-live="polite">
            <span class="spinner-border text-success" aria-hidden="true"></span>
            <span>Loading your profile…</span>
          </div>
        </template>
        <template v-else-if="sectionStatus.profile !== 'ready'">
          <div class="dashboard-card-state dashboard-card-state-error" role="alert">
            <i class="bi bi-person-exclamation" aria-hidden="true"></i>
            <strong>
              {{ sectionStatus.profile === 'empty' ? 'Profile not available' : 'Profile unavailable' }}
            </strong>
            <span>{{ sectionErrors.profile }}</span>
            <button class="btn btn-sm dashboard-text-button" type="button" @click="retrySection('profile')">
              Try again
            </button>
          </div>
        </template>
        <template v-else>
          <div class="dashboard-profile-content">
            <div
              class="dashboard-avatar"
              role="img"
              :aria-label="`${displayValue(dashboard.profile.name)} profile photo`"
            >
              <img
                v-if="dashboard.profile.photo && !photoUnavailable"
                :src="dashboard.profile.photo"
                :alt="`${displayValue(dashboard.profile.name)} profile photo`"
                @error="photoUnavailable = true"
              >
              <span v-else>{{ employeeInitials }}</span>
            </div>

            <div class="dashboard-profile-copy">
              <span class="dashboard-card-kicker">Your profile</span>
              <h2>{{ displayValue(dashboard.profile.name) }}</h2>
              <span class="dashboard-employee-code">
                <i class="bi bi-person-badge me-1" aria-hidden="true"></i>
                {{ displayValue(dashboard.profile.employee_code) }}
              </span>
            </div>
          </div>

          <div class="dashboard-profile-status">
            <span>Employment status</span>
            <strong :class="`employment-status-${employmentStatusClass}`">
              <i class="bi bi-circle-fill me-2" aria-hidden="true"></i>
              {{ employmentStatusLabel }}
            </strong>
          </div>
        </template>
      </article>

      <article class="card dashboard-identity-card">
        <div class="dashboard-identity-icon department-icon" aria-hidden="true">
          <i class="bi bi-building"></i>
        </div>
        <div v-if="sectionStatus.department === 'loading'" class="dashboard-identity-state" role="status">
          <span class="spinner-border spinner-border-sm text-success" aria-hidden="true"></span>
          <span>Loading department…</span>
        </div>
        <div v-else-if="sectionStatus.department !== 'ready'" class="dashboard-identity-state" role="alert">
          <strong>
            {{ sectionStatus.department === 'empty' ? 'Department unavailable' : 'Could not load department' }}
          </strong>
          <span>{{ sectionErrors.department }}</span>
          <button class="btn btn-sm dashboard-text-button" type="button" @click="retrySection('department')">
            Retry
          </button>
        </div>
        <div v-else class="dashboard-identity-copy">
          <span class="dashboard-card-kicker">Department</span>
          <h2>{{ displayValue(dashboard.department.department_name) }}</h2>
          <span class="dashboard-identity-code">{{ displayValue(dashboard.department.department_code) }}</span>
          <p>{{ displayValue(dashboard.department.description) }}</p>
        </div>
      </article>

      <article class="card dashboard-identity-card">
        <div class="dashboard-identity-icon designation-icon" aria-hidden="true">
          <i class="bi bi-person-workspace"></i>
        </div>
        <div v-if="sectionStatus.designation === 'loading'" class="dashboard-identity-state" role="status">
          <span class="spinner-border spinner-border-sm text-success" aria-hidden="true"></span>
          <span>Loading designation…</span>
        </div>
        <div v-else-if="sectionStatus.designation !== 'ready'" class="dashboard-identity-state" role="alert">
          <strong>
            {{ sectionStatus.designation === 'empty' ? 'Designation unavailable' : 'Could not load designation' }}
          </strong>
          <span>{{ sectionErrors.designation }}</span>
          <button class="btn btn-sm dashboard-text-button" type="button" @click="retrySection('designation')">
            Retry
          </button>
        </div>
        <div v-else class="dashboard-identity-copy">
          <span class="dashboard-card-kicker">Designation</span>
          <h2>{{ displayValue(dashboard.designation.designation_name) }}</h2>
          <span class="dashboard-identity-code">{{ displayValue(dashboard.designation.designation_code) }}</span>
          <p>{{ displayValue(dashboard.designation.description) }}</p>
        </div>
      </article>
    </section>

    <section class="dashboard-section">
      <div class="dashboard-section-heading">
        <div>
          <span class="dashboard-section-overline">Time &amp; attendance</span>
          <h2>Attendance overview</h2>
        </div>
        <span class="dashboard-section-note">All records for your authenticated profile</span>
      </div>

      <div v-if="sectionStatus.attendance === 'loading'" class="card dashboard-loading-panel" role="status">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <span>Loading attendance totals…</span>
      </div>
      <div v-else-if="sectionStatus.attendance !== 'ready'" class="card dashboard-message-panel" role="alert">
        <i class="bi bi-calendar-x" aria-hidden="true"></i>
        <div>
          <strong>
            {{ sectionStatus.attendance === 'empty' ? 'Attendance is not available' : 'Attendance could not be loaded' }}
          </strong>
          <p>{{ sectionErrors.attendance }}</p>
        </div>
        <button class="btn btn-sm dashboard-text-button ms-auto" type="button" @click="retrySection('attendance')">
          Retry
        </button>
      </div>
      <div v-else class="attendance-kpi-grid">
        <article
          v-for="status in attendanceSummary"
          :key="status.value"
          class="card attendance-kpi-card"
          :style="{ '--status-color': status.color, '--status-tint': status.tint }"
        >
          <div class="attendance-kpi-icon" aria-hidden="true">
            <i :class="`bi ${status.icon}`"></i>
          </div>
          <div>
            <span>{{ status.label }}</span>
            <strong>{{ formatCount(status.count) }}</strong>
          </div>
        </article>
      </div>
    </section>

    <div class="dashboard-content-grid">
      <section class="card dashboard-panel attendance-chart-panel">
        <div class="dashboard-panel-heading">
          <div>
            <span class="dashboard-section-overline">Attendance</span>
            <h2>Record distribution</h2>
          </div>
          <i class="bi bi-pie-chart-fill dashboard-heading-icon" aria-hidden="true"></i>
        </div>

        <div v-if="sectionStatus.attendance === 'loading'" class="dashboard-panel-state" role="status">
          <span class="spinner-border spinner-border-sm text-success" aria-hidden="true"></span>
          <span>Loading attendance chart…</span>
        </div>
        <div v-else-if="sectionStatus.attendance !== 'ready'" class="dashboard-panel-state dashboard-muted">
          Attendance data is unavailable.
        </div>
        <div v-else-if="attendanceTotal === 0" class="dashboard-empty-state">
          <i class="bi bi-calendar2-check" aria-hidden="true"></i>
          <span>No attendance records are available yet.</span>
        </div>
        <div v-else class="attendance-chart-layout">
          <div
            class="attendance-donut"
            :style="{ background: attendanceChartBackground }"
            role="img"
            :aria-label="`Attendance record distribution, ${formatCount(attendanceTotal)} total records`"
          >
            <div class="attendance-donut-center">
              <strong>{{ formatCount(attendanceTotal) }}</strong>
              <span>records</span>
            </div>
          </div>
          <ul class="attendance-legend">
            <li v-for="status in attendanceSummary" :key="status.value">
              <span class="attendance-legend-dot" :style="{ background: status.color }"></span>
              <span>{{ status.label }}</span>
              <strong>{{ formatCount(status.count) }}</strong>
            </li>
          </ul>
        </div>
      </section>

      <section class="card dashboard-panel attendance-recent-panel">
        <div class="dashboard-panel-heading">
          <div>
            <span class="dashboard-section-overline">Latest entries</span>
            <h2>Recent attendance</h2>
          </div>
          <i class="bi bi-clock-history dashboard-heading-icon" aria-hidden="true"></i>
        </div>

        <div v-if="sectionStatus.attendance === 'loading'" class="dashboard-panel-state" role="status">
          <span class="spinner-border spinner-border-sm text-success" aria-hidden="true"></span>
          <span>Loading recent attendance…</span>
        </div>
        <div v-else-if="sectionStatus.attendance !== 'ready'" class="dashboard-panel-state dashboard-muted">
          Attendance data is unavailable.
        </div>
        <div v-else-if="dashboard.attendance.recent.length === 0" class="dashboard-empty-state">
          <i class="bi bi-calendar2-plus" aria-hidden="true"></i>
          <span>No recent attendance records.</span>
        </div>
        <div v-else class="table-responsive dashboard-table-wrap">
          <table class="table dashboard-table align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Check-in</th>
                <th scope="col">Check-out</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in dashboard.attendance.recent" :key="record.id">
                <td>{{ displayAttendanceDate(record.attendance_date) }}</td>
                <td>{{ displayAttendanceTime(record.check_in) }}</td>
                <td>{{ displayAttendanceTime(record.check_out) }}</td>
                <td>
                  <span
                    class="dashboard-status-pill"
                    :class="`status-${attendanceStatus(record.status).badgeClass}`"
                  >
                    {{ attendanceStatus(record.status).label }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="dashboard-section dashboard-wide-section leave-section">
        <div class="dashboard-section-heading">
          <div>
            <span class="dashboard-section-overline">Time away</span>
            <h2>Leave &amp; applications</h2>
          </div>
          <span v-if="sectionStatus.leave === 'ready'" class="dashboard-section-note">
            Balance and applications for {{ dashboard.leave.year }}
          </span>
        </div>

        <div v-if="sectionStatus.leave === 'loading'" class="card dashboard-loading-panel" role="status">
          <span class="spinner-border text-success" aria-hidden="true"></span>
          <span>Loading leave balances and applications…</span>
        </div>
        <div v-else-if="sectionStatus.leave !== 'ready'" class="card dashboard-message-panel" role="alert">
          <i class="bi bi-calendar2-minus" aria-hidden="true"></i>
          <div>
            <strong>
              {{ sectionStatus.leave === 'empty' ? 'Leave information is not available' : 'Leave information could not be loaded' }}
            </strong>
            <p>{{ sectionErrors.leave }}</p>
          </div>
          <button class="btn btn-sm dashboard-text-button ms-auto" type="button" @click="retrySection('leave')">
            Retry
          </button>
        </div>
        <div v-else class="dashboard-leave-grid">
          <article class="card dashboard-panel leave-balance-panel">
            <div class="dashboard-panel-heading">
              <div>
                <span class="dashboard-section-overline">Recorded balances</span>
                <h3>Leave balance by type</h3>
              </div>
              <i class="bi bi-hourglass-split dashboard-heading-icon" aria-hidden="true"></i>
            </div>

            <div v-if="dashboard.leave.leaveTypes.length === 0" class="dashboard-empty-state">
              <span>No leave types were returned by the API.</span>
            </div>
            <div v-else class="leave-balance-grid">
              <div
                v-for="leaveType in dashboard.leave.leaveTypes"
                :key="leaveType.value"
                class="leave-balance-item"
              >
                <span class="leave-balance-type">{{ leaveType.label }}</span>
                <strong>
                  {{ leaveType.last_recorded_remaining_days === null
                    ? 'Not recorded'
                    : displayLeaveDays(leaveType.last_recorded_remaining_days) }}
                </strong>
                <small>
                  remaining · {{ displayLeaveDays(leaveType.default_limit_days) }} day yearly limit
                </small>
              </div>
            </div>
            <p class="dashboard-footnote">
              Remaining days are shown only when recorded by the Leave API.
            </p>
          </article>

          <article class="card dashboard-panel leave-application-panel">
            <div class="dashboard-panel-heading">
              <div>
                <span class="dashboard-section-overline">Your requests</span>
                <h3>Application status</h3>
              </div>
              <i class="bi bi-clipboard2-check dashboard-heading-icon" aria-hidden="true"></i>
            </div>

            <div class="leave-status-grid">
              <div
                v-for="status in leaveStatusSummary"
                :key="status.value"
                class="leave-status-card"
              >
                <span class="dashboard-status-pill" :class="`status-${status.badgeClass}`">
                  {{ status.label }}
                </span>
                <strong>{{ formatCount(status.count) }}</strong>
              </div>
            </div>

            <div class="dashboard-subheading">
              <h4>Recent applications</h4>
              <span>{{ formatCount(dashboard.leave.total) }} total</span>
            </div>

            <div v-if="dashboard.leave.recent.length === 0" class="dashboard-empty-state compact-empty">
              <span>No leave applications for this year.</span>
            </div>
            <div v-else class="table-responsive dashboard-table-wrap">
              <table class="table dashboard-table align-middle mb-0">
                <thead>
                  <tr>
                    <th scope="col">Leave type</th>
                    <th scope="col">Dates</th>
                    <th scope="col">Days</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="leave in dashboard.leave.recent" :key="leave.id">
                    <td>{{ leave.leave_type_label }}</td>
                    <td>
                      {{ displayLeaveDate(leave.start_date) }}
                      <span class="table-date-separator">–</span>
                      {{ displayLeaveDate(leave.end_date) }}
                    </td>
                    <td>{{ displayLeaveDays(leave.total_days) }}</td>
                    <td>
                      <span
                        class="dashboard-status-pill"
                        :class="`status-${leaveStatusClass(leave.status)}`"
                      >
                        {{ leave.status_label }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>
        </div>
      </section>

      <section class="dashboard-section dashboard-wide-section payroll-section">
        <div class="dashboard-section-heading">
          <div>
            <span class="dashboard-section-overline">Compensation</span>
            <h2>Payroll &amp; payment history</h2>
          </div>
          <span v-if="sectionStatus.payroll === 'ready'" class="dashboard-section-note">
            {{ formatCount(dashboard.payroll.total) }} payroll records
          </span>
        </div>

        <div v-if="sectionStatus.payroll === 'loading'" class="card dashboard-loading-panel" role="status">
          <span class="spinner-border text-success" aria-hidden="true"></span>
          <span>Loading payroll information…</span>
        </div>
        <div v-else-if="sectionStatus.payroll !== 'ready'" class="card dashboard-message-panel" role="alert">
          <i class="bi bi-cash-stack" aria-hidden="true"></i>
          <div>
            <strong>
              {{ sectionStatus.payroll === 'empty' ? 'Payroll information is not available' : 'Payroll information could not be loaded' }}
            </strong>
            <p>{{ sectionErrors.payroll }}</p>
          </div>
          <button class="btn btn-sm dashboard-text-button ms-auto" type="button" @click="retrySection('payroll')">
            Retry
          </button>
        </div>
        <div v-else class="dashboard-payroll-grid">
          <article class="card dashboard-panel payroll-latest-panel">
            <div class="dashboard-panel-heading">
              <div>
                <span class="dashboard-section-overline">Most recent record</span>
                <h3>Salary breakdown</h3>
              </div>
              <i class="bi bi-wallet2 dashboard-heading-icon" aria-hidden="true"></i>
            </div>

            <div v-if="!latestPayroll" class="dashboard-empty-state">
              <i class="bi bi-receipt" aria-hidden="true"></i>
              <span>No payroll records are available yet.</span>
            </div>
            <template v-else>
              <div class="payroll-period">
                <strong>{{ displayPayrollPeriod(latestPayroll.month, latestPayroll.year) }}</strong>
                <span
                  class="dashboard-status-pill"
                  :class="`status-${payrollStatusClass(latestPayroll.status)}`"
                >
                  {{ payrollStatusLabel(latestPayroll.status) }}
                </span>
              </div>
              <dl class="payroll-breakdown">
                <div>
                  <dt>Basic salary</dt>
                  <dd>{{ displayPayrollAmount(latestPayroll.basic_salary) }}</dd>
                </div>
                <div>
                  <dt>Allowances</dt>
                  <dd>{{ displayPayrollAmount(latestPayroll.total_allowance) }}</dd>
                </div>
                <div>
                  <dt>Deductions</dt>
                  <dd class="payroll-deduction">{{ displayPayrollAmount(latestPayroll.total_deduction) }}</dd>
                </div>
                <div>
                  <dt>Gross salary</dt>
                  <dd>{{ displayPayrollAmount(latestPayroll.gross_salary) }}</dd>
                </div>
                <div class="payroll-net-row">
                  <dt>Net salary</dt>
                  <dd>{{ displayPayrollAmount(latestPayroll.net_salary) }}</dd>
                </div>
              </dl>
            </template>
          </article>

          <article class="card dashboard-panel payroll-chart-panel">
            <div class="dashboard-panel-heading">
              <div>
                <span class="dashboard-section-overline">Recent periods</span>
                <h3>Net payroll trend</h3>
              </div>
              <i class="bi bi-bar-chart-line-fill dashboard-heading-icon" aria-hidden="true"></i>
            </div>

            <div v-if="payrollTrend.length === 0" class="dashboard-empty-state">
              <i class="bi bi-bar-chart" aria-hidden="true"></i>
              <span>No payroll history to chart.</span>
            </div>
            <div v-else class="payroll-chart" role="img" aria-label="Net payroll by pay period">
              <div v-for="period in payrollTrend" :key="period.id" class="payroll-chart-column">
                <span class="payroll-chart-value">{{ displayPayrollAmount(period.net_salary) }}</span>
                <div class="payroll-chart-track">
                  <div
                    class="payroll-chart-bar"
                    :style="{ height: `${period.height}%` }"
                    :title="`${displayPayrollPeriod(period.month, period.year)}: ${displayPayrollAmount(period.net_salary)}`"
                  ></div>
                </div>
                <span class="payroll-chart-label">
                  {{ displayPayrollPeriod(period.month, period.year) }}
                </span>
              </div>
            </div>
          </article>

          <article class="card dashboard-panel payroll-history-panel">
            <div class="dashboard-panel-heading">
              <div>
                <span class="dashboard-section-overline">Recent records</span>
                <h3>Payment history</h3>
              </div>
              <i class="bi bi-list-check dashboard-heading-icon" aria-hidden="true"></i>
            </div>

            <div v-if="dashboard.payroll.records.length === 0" class="dashboard-empty-state compact-empty">
              <span>No payment history is available.</span>
            </div>
            <div v-else class="table-responsive dashboard-table-wrap">
              <table class="table dashboard-table align-middle mb-0">
                <thead>
                  <tr>
                    <th scope="col">Pay period</th>
                    <th scope="col">Net salary</th>
                    <th scope="col">Payment date</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="payroll in dashboard.payroll.records.slice(0, 5)" :key="payroll.id">
                    <td>{{ displayPayrollPeriod(payroll.month, payroll.year) }}</td>
                    <td>{{ displayPayrollAmount(payroll.net_salary) }}</td>
                    <td>{{ displayPayrollDate(payroll.payment_date) }}</td>
                    <td>
                      <span
                        class="dashboard-status-pill"
                        :class="`status-${payrollStatusClass(payroll.status)}`"
                      >
                        {{ payrollStatusLabel(payroll.status) }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>
        </div>
      </section>

      <section class="card dashboard-panel dashboard-wide-section activity-panel">
        <div class="dashboard-panel-heading">
          <div>
            <span class="dashboard-section-overline">Your workspace</span>
            <h2>Recent activity</h2>
          </div>
          <i class="bi bi-activity dashboard-heading-icon" aria-hidden="true"></i>
        </div>

        <div v-if="isActivityLoading" class="dashboard-panel-state" role="status">
          <span class="spinner-border spinner-border-sm text-success" aria-hidden="true"></span>
          <span>Loading recent activity…</span>
        </div>
        <div v-else-if="recentActivity.length === 0" class="dashboard-empty-state">
          <i class="bi bi-inbox" aria-hidden="true"></i>
          <span>No recent attendance or leave activity is available.</span>
        </div>
        <ol v-else class="activity-timeline">
          <li v-for="activity in recentActivity" :key="activity.key" class="activity-item">
            <span class="activity-icon" :class="`activity-${activity.kind}`" aria-hidden="true">
              <i :class="`bi ${activity.icon}`"></i>
            </span>
            <div class="activity-copy">
              <strong>{{ activity.title }}</strong>
              <span>{{ activity.description }}</span>
            </div>
            <time>{{ displayLeaveDate(activity.date) }}</time>
          </li>
        </ol>
      </section>
    </div>
  </section>
</template>

<script>
import { computed, onMounted, reactive, ref } from 'vue'
import {
  attendanceErrorMessage,
  attendanceStatus,
  attendanceStatuses,
  displayAttendanceDate,
  displayAttendanceTime,
  getMyAttendanceList
} from '../services/attendanceService'
import {
  displayLeaveDate,
  displayLeaveDays,
  getMyLeaveList,
  getMyLeaveOptions,
  leaveErrorMessage,
  leaveStatusClass
} from '../services/leaveService'
import {
  displayPayrollAmount,
  displayPayrollDate,
  displayPayrollPeriod,
  getMyPayrollList,
  payrollErrorMessage,
  payrollStatusClass,
  payrollStatusLabel
} from '../services/payrollService'
import { fetchMyProfile } from '../services/profileService'
import { departmentErrorMessage, getMyDepartment } from '../services/departmentService'
import { designationErrorMessage, getMyDesignation } from '../services/designationService'

const ATTENDANCE_STATUS_ORDER = [1, 3, 2, 4, 5]
const ATTENDANCE_PRESENTATION = {
  1: { icon: 'bi-check2-circle', color: '#18845d', tint: '#e6f4ed' },
  2: { icon: 'bi-clock-history', color: '#ba6b12', tint: '#fff4df' },
  3: { icon: 'bi-x-circle', color: '#b54747', tint: '#fff0ee' },
  4: { icon: 'bi-calendar2-minus', color: '#5668b2', tint: '#eef0ff' },
  5: { icon: 'bi-sun', color: '#7b5aa6', tint: '#f4effb' }
}

const DASHBOARD_RESPONSE_ERRORS = {
  profile: 'The profile response was invalid.',
  department: 'The department response was invalid.',
  designation: 'The designation response was invalid.',
  attendance: 'The attendance response was invalid.',
  leave: 'The leave response was invalid.',
  payroll: 'The payroll response was invalid.'
}

export default {
  name: 'DashboardView',
  setup() {
    const dashboard = reactive({
      profile: null,
      department: null,
      designation: null,
      attendance: null,
      leave: null,
      payroll: null
    })
    const sectionStatus = reactive({
      profile: 'loading',
      department: 'loading',
      designation: 'loading',
      attendance: 'loading',
      leave: 'loading',
      payroll: 'loading'
    })
    const sectionErrors = reactive({
      profile: '',
      department: '',
      designation: '',
      attendance: '',
      leave: '',
      payroll: ''
    })
    const isRefreshing = ref(false)
    const photoUnavailable = ref(false)

    const loadAttendance = async () => {
      const [recentResponse, ...statusResponses] = await Promise.all([
        getMyAttendanceList({ per_page: 5, page: 1 }),
        ...ATTENDANCE_STATUS_ORDER.map((status) => getMyAttendanceList({
          status,
          per_page: 1,
          page: 1
        }))
      ])

      ensurePaginatedResponse(recentResponse, DASHBOARD_RESPONSE_ERRORS.attendance)
      statusResponses.forEach((response) => {
        ensurePaginatedResponse(response, DASHBOARD_RESPONSE_ERRORS.attendance)
      })

      return {
        recent: recentResponse.data,
        counts: ATTENDANCE_STATUS_ORDER.reduce((counts, status, index) => {
          counts[status] = Number(statusResponses[index].meta.total)
          return counts
        }, {})
      }
    }

    const loadLeave = async () => {
      const options = await getMyLeaveOptions()

      if (!options || !Array.isArray(options.leave_types) || !Array.isArray(options.statuses)) {
        throw new Error(DASHBOARD_RESPONSE_ERRORS.leave)
      }

      const year = Number(options.leave_year)
      const [recentResponse, ...statusResponses] = await Promise.all([
        getMyLeaveList({ year, per_page: 5, page: 1 }),
        ...options.statuses.map((status) => getMyLeaveList({
          year,
          status: status.value,
          per_page: 1,
          page: 1
        }))
      ])

      ensurePaginatedResponse(recentResponse, DASHBOARD_RESPONSE_ERRORS.leave)
      statusResponses.forEach((response) => {
        ensurePaginatedResponse(response, DASHBOARD_RESPONSE_ERRORS.leave)
      })

      return {
        year,
        leaveTypes: options.leave_types,
        statuses: options.statuses.map((status, index) => ({
          ...status,
          count: Number(statusResponses[index].meta.total),
          badgeClass: leaveStatusClass(status.value)
        })),
        recent: recentResponse.data,
        total: Number(recentResponse.meta.total)
      }
    }

    const loadPayroll = async () => {
      const response = await getMyPayrollList({ per_page: 6, page: 1 })
      ensurePaginatedResponse(response, DASHBOARD_RESPONSE_ERRORS.payroll)

      return {
        records: response.data,
        total: Number(response.meta.total)
      }
    }

    const sectionLoaders = {
      profile: fetchMyProfile,
      department: getMyDepartment,
      designation: getMyDesignation,
      attendance: loadAttendance,
      leave: loadLeave,
      payroll: loadPayroll
    }

    const sectionErrorFormatters = {
      profile: profileErrorMessage,
      department: departmentErrorMessage,
      designation: designationErrorMessage,
      attendance: attendanceErrorMessage,
      leave: leaveErrorMessage,
      payroll: payrollErrorMessage
    }

    const sectionErrorFallbacks = {
      profile: 'Your employee profile could not be loaded.',
      department: 'Your department could not be loaded.',
      designation: 'Your designation could not be loaded.',
      attendance: 'Your attendance records could not be loaded.',
      leave: 'Your leave information could not be loaded.',
      payroll: 'Your payroll information could not be loaded.'
    }

    const employeeInitials = computed(() => {
      const name = dashboard.profile?.name?.trim()

      return name
        ? name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('')
        : 'E'
    })

    const welcomeTitle = computed(() => dashboard.profile?.name
      ? `Welcome back, ${dashboard.profile.name}`
      : 'Your employee dashboard')

    const todayLabel = new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(new Date())

    const employmentStatusLabel = computed(() => {
      const value = dashboard.profile?.employment_status

      if (value === 1 || value === '1') {
        return 'Active'
      }

      if (value === 2 || value === '2') {
        return 'Inactive'
      }

      return displayValue(value)
    })

    const employmentStatusClass = computed(() => (
      employmentStatusLabel.value === 'Active' ? 'active' : 'inactive'
    ))

    const attendanceSummary = computed(() => ATTENDANCE_STATUS_ORDER.map((value) => {
      const status = attendanceStatuses.find((item) => item.value === value)

      return {
        ...status,
        ...ATTENDANCE_PRESENTATION[value],
        count: Number(dashboard.attendance?.counts?.[value] || 0)
      }
    }))

    const attendanceTotal = computed(() => attendanceSummary.value
      .reduce((total, status) => total + status.count, 0))

    const attendanceChartBackground = computed(() => {
      if (attendanceTotal.value === 0) {
        return 'conic-gradient(#e5ebe7 0deg 360deg)'
      }

      let angle = 0
      const segments = attendanceSummary.value.map((status) => {
        const start = angle
        angle += (status.count / attendanceTotal.value) * 360

        return `${status.color} ${start}deg ${angle}deg`
      })

      return `conic-gradient(${segments.join(', ')})`
    })

    const leaveStatusSummary = computed(() => dashboard.leave?.statuses || [])

    const latestPayroll = computed(() => dashboard.payroll?.records?.[0] || null)

    const payrollTrend = computed(() => {
      const records = (dashboard.payroll?.records || []).slice(0, 6).reverse()
      const maximum = Math.max(0, ...records.map((record) => Number(record.net_salary) || 0))

      return records.map((record) => ({
        ...record,
        height: maximum > 0 ? (Number(record.net_salary) / maximum) * 100 : 0
      }))
    })

    const recentActivity = computed(() => {
      const items = []

      for (const record of dashboard.attendance?.recent || []) {
        const status = attendanceStatus(record.status)
        const checkIn = displayAttendanceTime(record.check_in)
        const checkOut = displayAttendanceTime(record.check_out)

        items.push({
          key: `attendance-${record.id}`,
          kind: 'attendance',
          icon: 'bi-calendar2-check',
          title: `${status.label} attendance`,
          description: `Check-in ${checkIn} · Check-out ${checkOut}`,
          date: record.attendance_date
        })
      }

      for (const leave of dashboard.leave?.recent || []) {
        items.push({
          key: `leave-${leave.id}`,
          kind: 'leave',
          icon: 'bi-calendar2-minus',
          title: `${leave.leave_type_label || 'Leave'} application`,
          description: `${leave.status_label || 'Status unavailable'} · ${displayLeaveDays(leave.total_days)} days`,
          date: leave.application_date || leave.created_at
        })
      }

      return items
        .sort((first, second) => activityTimestamp(second.date) - activityTimestamp(first.date))
        .slice(0, 6)
    })

    const isActivityLoading = computed(() => (
      sectionStatus.attendance === 'loading' || sectionStatus.leave === 'loading'
    ))

    function displayValue(value) {
      if (value === null || value === undefined) {
        return 'Not provided'
      }

      if (typeof value === 'string' && value.trim() === '') {
        return 'Not provided'
      }

      return value
    }

    function formatCount(value) {
      return new Intl.NumberFormat().format(Number(value) || 0)
    }

    async function loadSection(name) {
      sectionStatus[name] = 'loading'
      sectionErrors[name] = ''

      if (name === 'profile') {
        photoUnavailable.value = false
      }

      try {
        const result = await sectionLoaders[name]()

        if (!result || typeof result !== 'object' || Array.isArray(result)) {
          throw new Error(DASHBOARD_RESPONSE_ERRORS[name])
        }

        dashboard[name] = result
        sectionStatus[name] = 'ready'
      } catch (error) {
        dashboard[name] = null
        sectionStatus[name] = error.response?.status === 404 ? 'empty' : 'error'
        sectionErrors[name] = !error.response
          && error.message === DASHBOARD_RESPONSE_ERRORS[name]
          ? error.message
          : sectionErrorFormatters[name](error, sectionErrorFallbacks[name])
      }
    }

    async function refreshDashboard() {
      isRefreshing.value = true

      try {
        await Promise.all(Object.keys(sectionLoaders).map((name) => loadSection(name)))
      } finally {
        isRefreshing.value = false
      }
    }

    function retrySection(name) {
      return loadSection(name)
    }

    onMounted(refreshDashboard)

    return {
      attendanceChartBackground,
      attendanceStatus,
      attendanceSummary,
      attendanceTotal,
      dashboard,
      displayAttendanceDate,
      displayAttendanceTime,
      displayLeaveDate,
      displayLeaveDays,
      displayPayrollAmount,
      displayPayrollDate,
      displayPayrollPeriod,
      displayValue,
      employeeInitials,
      employmentStatusClass,
      employmentStatusLabel,
      formatCount,
      isActivityLoading,
      isRefreshing,
      latestPayroll,
      leaveStatusSummary,
      leaveStatusClass,
      payrollStatusClass,
      payrollStatusLabel,
      payrollTrend,
      recentActivity,
      refreshDashboard,
      retrySection,
      sectionErrors,
      sectionStatus,
      todayLabel,
      photoUnavailable,
      welcomeTitle
    }
  }
}

function ensurePaginatedResponse(response, errorMessage) {
  if (
    !response
    || !Array.isArray(response.data)
    || !response.meta
    || !Number.isFinite(Number(response.meta.total))
  ) {
    throw new Error(errorMessage)
  }
}

function activityTimestamp(value) {
  if (!value) {
    return 0
  }

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00Z`)

  return Number.isNaN(date.getTime()) ? 0 : date.getTime()
}

function profileErrorMessage(error, fallback) {
  const status = error.response?.status
  const serverMessage = error.response?.data?.message

  if (status === 401) {
    return 'Your session has expired. Please sign in again.'
  }

  if (status === 403) {
    return 'You do not have permission to access your profile.'
  }

  if (status === 404) {
    return serverMessage || 'No employee profile is linked to this account.'
  }

  if (status === 419) {
    return 'Your session or CSRF token has expired. Refresh the page and try again.'
  }

  if (status === 422) {
    return serverMessage || 'The profile request is invalid.'
  }

  if (status >= 500) {
    return 'The server could not load your profile. Please try again later.'
  }

  if (!error.response) {
    return 'Unable to reach the server. Check your connection and try again.'
  }

  return serverMessage || fallback
}
</script>

<style scoped>
.self-service-dashboard {
  --dashboard-ink: #1b352c;
  --dashboard-muted: #71847a;
  --dashboard-line: #e8eee9;
  --dashboard-surface: #ffffff;
  padding-bottom: 2rem;
}

.dashboard-welcome {
  align-items: center;
  background:
    radial-gradient(circle at 84% 4%, rgba(194, 230, 125, 0.22), transparent 24%),
    linear-gradient(120deg, var(--brand-forest-dark), var(--brand-forest-medium));
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  color: #fff;
  display: flex;
  gap: 1.5rem;
  justify-content: space-between;
  margin-bottom: 1.25rem;
  overflow: hidden;
  padding: clamp(1.4rem, 3vw, 2rem);
  position: relative;
}

.dashboard-welcome::after {
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  content: "";
  height: 250px;
  pointer-events: none;
  position: absolute;
  right: -70px;
  top: -150px;
  width: 250px;
}

.dashboard-welcome-copy,
.dashboard-welcome-actions {
  position: relative;
  z-index: 1;
}

.dashboard-eyebrow,
.dashboard-section-overline,
.dashboard-card-kicker {
  color: var(--text-muted-green);
  display: block;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  margin-bottom: 0.35rem;
  text-transform: uppercase;
}

.dashboard-welcome .dashboard-eyebrow {
  color: var(--brand-lime);
}

.dashboard-welcome h1 {
  color: #fff;
  font-size: clamp(1.55rem, 3vw, 2.15rem);
  font-weight: 750;
  margin: 0;
}

.dashboard-welcome p {
  color: rgba(255, 255, 255, 0.76);
  margin: 0.5rem 0 0;
}

.dashboard-welcome-actions {
  align-items: flex-end;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.dashboard-today {
  color: rgba(255, 255, 255, 0.82);
  font-size: 0.82rem;
  white-space: nowrap;
}

.dashboard-refresh-button {
  background: #fff;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: var(--radius-md);
  color: var(--brand-forest-dark);
  font-weight: 700;
  padding: 0.65rem 0.9rem;
}

.dashboard-refresh-button:hover:not(:disabled) {
  background: var(--brand-lime);
  border-color: var(--brand-lime);
  color: var(--brand-forest-dark);
}

.dashboard-identity-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(260px, 1.1fr) repeat(2, minmax(240px, 1fr));
  margin-bottom: 1.75rem;
}

.dashboard-profile-card,
.dashboard-identity-card,
.dashboard-panel,
.attendance-kpi-card {
  border: 1px solid var(--dashboard-line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.dashboard-profile-card {
  background:
    radial-gradient(circle at 100% 0, var(--brand-lime-translucent), transparent 32%),
    var(--dashboard-surface);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 178px;
  padding: 1.25rem;
}

.dashboard-profile-content {
  align-items: center;
  display: flex;
  gap: 1rem;
  min-width: 0;
}

.dashboard-avatar {
  align-items: center;
  background: var(--brand-lime-translucent);
  border: 3px solid #fff;
  border-radius: 50%;
  box-shadow: var(--shadow-sm);
  color: var(--brand-forest-medium);
  display: flex;
  flex: 0 0 66px;
  font-size: 1.25rem;
  font-weight: 800;
  height: 66px;
  justify-content: center;
  overflow: hidden;
  width: 66px;
}

.dashboard-avatar img {
  height: 100%;
  object-fit: cover;
  width: 100%;
}

.dashboard-profile-copy {
  min-width: 0;
}

.dashboard-profile-copy h2 {
  color: var(--dashboard-ink);
  font-size: 1.15rem;
  font-weight: 750;
  margin: 0.15rem 0 0.45rem;
  overflow-wrap: anywhere;
}

.dashboard-card-kicker {
  color: var(--dashboard-muted);
  font-size: 0.65rem;
  margin: 0;
}

.dashboard-employee-code,
.dashboard-identity-code {
  background: var(--brand-lime-translucent);
  border-radius: 50rem;
  color: var(--brand-forest-medium);
  display: inline-flex;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 0.32rem 0.65rem;
}

.dashboard-profile-status {
  align-items: center;
  border-top: 1px solid var(--dashboard-line);
  color: var(--dashboard-muted);
  display: flex;
  font-size: 0.76rem;
  justify-content: space-between;
  margin-top: 1rem;
  padding-top: 0.85rem;
}

.dashboard-profile-status strong {
  font-size: 0.76rem;
}

.employment-status-active {
  color: #17845d;
}

.employment-status-inactive {
  color: #a15f21;
}

.dashboard-profile-status i {
  font-size: 0.48rem;
  vertical-align: 0.1rem;
}

.dashboard-identity-card {
  align-items: flex-start;
  background: var(--dashboard-surface);
  display: flex;
  gap: 0.85rem;
  min-height: 178px;
  padding: 1.2rem;
}

.dashboard-identity-icon,
.attendance-kpi-icon,
.dashboard-heading-icon {
  align-items: center;
  display: inline-flex;
  flex: 0 0 auto;
  justify-content: center;
}

.dashboard-identity-icon {
  border-radius: var(--radius-md);
  font-size: 1.15rem;
  height: 42px;
  width: 42px;
}

.department-icon {
  background: #eaf3ed;
  color: #217456;
}

.designation-icon {
  background: #f0edfa;
  color: #6e58a7;
}

.dashboard-identity-copy {
  min-width: 0;
}

.dashboard-identity-copy h2 {
  color: var(--dashboard-ink);
  font-size: 1rem;
  font-weight: 750;
  line-height: 1.35;
  margin: 0.2rem 0 0.45rem;
  overflow-wrap: anywhere;
}

.dashboard-identity-code {
  font-size: 0.66rem;
  margin-bottom: 0.45rem;
}

.dashboard-identity-copy p {
  color: var(--dashboard-muted);
  display: -webkit-box;
  font-size: 0.77rem;
  line-height: 1.45;
  margin: 0;
  overflow: hidden;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.dashboard-identity-state,
.dashboard-card-state {
  color: var(--dashboard-muted);
  display: flex;
  flex-direction: column;
  font-size: 0.78rem;
  gap: 0.45rem;
  min-width: 0;
}

.dashboard-card-state {
  align-items: center;
  flex: 1;
  justify-content: center;
  text-align: center;
}

.dashboard-card-state > i {
  color: #a15f21;
  font-size: 1.35rem;
}

.dashboard-card-state strong,
.dashboard-identity-state strong {
  color: var(--dashboard-ink);
}

.dashboard-card-state-error span,
.dashboard-identity-state span {
  overflow-wrap: anywhere;
}

.dashboard-text-button {
  color: var(--brand-forest-medium);
  font-weight: 700;
  padding: 0.1rem 0;
  text-decoration: none;
}

.dashboard-text-button:hover {
  color: var(--brand-forest-dark);
  text-decoration: underline;
}

.dashboard-section {
  margin-bottom: 1.75rem;
}

.dashboard-section-heading,
.dashboard-panel-heading {
  align-items: center;
  display: flex;
  gap: 1rem;
  justify-content: space-between;
}

.dashboard-section-heading {
  margin-bottom: 0.85rem;
}

.dashboard-section-heading h2,
.dashboard-panel-heading h2,
.dashboard-panel-heading h3 {
  color: var(--dashboard-ink);
  font-size: 1.1rem;
  font-weight: 750;
  margin: 0;
}

.dashboard-section-overline {
  font-size: 0.62rem;
  margin-bottom: 0.2rem;
}

.dashboard-section-note {
  color: var(--dashboard-muted);
  font-size: 0.76rem;
}

.attendance-kpi-grid {
  display: grid;
  gap: 0.85rem;
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.attendance-kpi-card {
  align-items: center;
  background: var(--dashboard-surface);
  display: flex;
  gap: 0.8rem;
  min-width: 0;
  padding: 1rem;
}

.attendance-kpi-icon {
  background: var(--status-tint);
  border-radius: 14px;
  color: var(--status-color);
  font-size: 1.05rem;
  height: 42px;
  width: 42px;
}

.attendance-kpi-card > div:last-child {
  display: grid;
  min-width: 0;
}

.attendance-kpi-card span {
  color: var(--dashboard-muted);
  font-size: 0.72rem;
}

.attendance-kpi-card strong {
  color: var(--dashboard-ink);
  font-size: 1.3rem;
  line-height: 1.2;
}

.dashboard-loading-panel,
.dashboard-message-panel,
.dashboard-panel-state,
.dashboard-empty-state {
  align-items: center;
  color: var(--dashboard-muted);
  display: flex;
  gap: 0.8rem;
}

.dashboard-loading-panel,
.dashboard-message-panel {
  border: 1px solid var(--dashboard-line);
  border-radius: var(--radius-lg);
  min-height: 84px;
  padding: 1rem 1.25rem;
}

.dashboard-loading-panel {
  justify-content: center;
}

.dashboard-message-panel > i {
  color: #a15f21;
  font-size: 1.25rem;
}

.dashboard-message-panel > div {
  min-width: 0;
}

.dashboard-message-panel strong {
  color: var(--dashboard-ink);
}

.dashboard-message-panel p {
  font-size: 0.82rem;
  margin: 0.2rem 0 0;
  overflow-wrap: anywhere;
}

.dashboard-content-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(12, minmax(0, 1fr));
}

.dashboard-panel {
  background: var(--dashboard-surface);
  min-width: 0;
  padding: 1.2rem;
}

.attendance-chart-panel {
  grid-column: span 4;
}

.attendance-recent-panel {
  grid-column: span 8;
}

.dashboard-panel-heading {
  margin-bottom: 1.1rem;
}

.dashboard-panel-heading h2 {
  font-size: 1rem;
}

.dashboard-panel-heading h3 {
  font-size: 0.96rem;
}

.dashboard-heading-icon {
  color: #93a69a;
  font-size: 1.1rem;
}

.attendance-chart-layout {
  align-items: center;
  display: flex;
  gap: 1.25rem;
  justify-content: center;
  min-height: 205px;
}

.attendance-donut {
  align-items: center;
  border-radius: 50%;
  display: flex;
  flex: 0 0 168px;
  height: 168px;
  justify-content: center;
  position: relative;
  width: 168px;
}

.attendance-donut::before {
  background: #fff;
  border-radius: 50%;
  content: "";
  height: 118px;
  position: absolute;
  width: 118px;
}

.attendance-donut-center {
  align-items: center;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 1;
}

.attendance-donut-center strong {
  color: var(--dashboard-ink);
  font-size: 1.45rem;
}

.attendance-donut-center span {
  color: var(--dashboard-muted);
  font-size: 0.7rem;
}

.attendance-legend {
  display: grid;
  gap: 0.65rem;
  list-style: none;
  margin: 0;
  padding: 0;
  width: 100%;
}

.attendance-legend li {
  align-items: center;
  color: var(--dashboard-muted);
  display: grid;
  font-size: 0.74rem;
  gap: 0.5rem;
  grid-template-columns: 9px 1fr auto;
}

.attendance-legend strong {
  color: var(--dashboard-ink);
  font-size: 0.76rem;
}

.attendance-legend-dot {
  border-radius: 50%;
  height: 8px;
  width: 8px;
}

.dashboard-table-wrap {
  margin: 0 -0.15rem;
}

.dashboard-table {
  --bs-table-bg: transparent;
  color: var(--dashboard-ink);
  font-size: 0.76rem;
  min-width: 520px;
}

.dashboard-table thead th {
  border-bottom-color: var(--dashboard-line);
  color: var(--dashboard-muted);
  font-size: 0.63rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  padding: 0.55rem 0.65rem;
  text-transform: uppercase;
  white-space: nowrap;
}

.dashboard-table tbody td {
  border-bottom-color: var(--dashboard-line);
  padding: 0.68rem 0.65rem;
  white-space: nowrap;
}

.dashboard-table tbody tr:last-child td {
  border-bottom: 0;
}

.dashboard-status-pill {
  border-radius: 50rem;
  display: inline-flex;
  font-size: 0.64rem;
  font-weight: 800;
  padding: 0.28rem 0.58rem;
  white-space: nowrap;
}

.status-success {
  background: #e7f5ec;
  color: #18734f;
}

.status-pending {
  background: #fff4df;
  color: #9a6417;
}

.status-failed {
  background: #fff0ee;
  color: #a13d3d;
}

.dashboard-wide-section {
  grid-column: 1 / -1;
}

.dashboard-leave-grid,
.dashboard-payroll-grid {
  display: grid;
  gap: 1rem;
}

.dashboard-leave-grid {
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
}

.dashboard-payroll-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.leave-balance-panel,
.leave-application-panel,
.payroll-latest-panel,
.payroll-chart-panel,
.payroll-history-panel {
  min-height: 100%;
}

.leave-balance-grid {
  display: grid;
  gap: 0.6rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.leave-balance-item {
  background: #f7faf8;
  border: 1px solid var(--dashboard-line);
  border-radius: var(--radius-md);
  display: grid;
  gap: 0.22rem;
  min-width: 0;
  padding: 0.7rem;
}

.leave-balance-type {
  color: var(--dashboard-muted);
  font-size: 0.69rem;
  overflow-wrap: anywhere;
}

.leave-balance-item strong {
  color: var(--dashboard-ink);
  font-size: 1rem;
  overflow-wrap: anywhere;
}

.leave-balance-item small {
  color: var(--dashboard-muted);
  font-size: 0.62rem;
}

.dashboard-footnote {
  color: var(--dashboard-muted);
  font-size: 0.66rem;
  margin: 0.85rem 0 0;
}

.leave-status-grid {
  display: grid;
  gap: 0.55rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 1rem;
}

.leave-status-card {
  background: #f7faf8;
  border: 1px solid var(--dashboard-line);
  border-radius: var(--radius-md);
  display: grid;
  gap: 0.45rem;
  justify-items: start;
  padding: 0.7rem;
}

.leave-status-card strong {
  color: var(--dashboard-ink);
  font-size: 1.2rem;
}

.dashboard-subheading {
  align-items: center;
  border-top: 1px solid var(--dashboard-line);
  display: flex;
  justify-content: space-between;
  margin: 0 0 0.4rem;
  padding-top: 0.8rem;
}

.dashboard-subheading h4 {
  color: var(--dashboard-ink);
  font-size: 0.82rem;
  font-weight: 750;
  margin: 0;
}

.dashboard-subheading span {
  color: var(--dashboard-muted);
  font-size: 0.68rem;
}

.table-date-separator {
  color: #a0ada5;
  padding: 0 0.15rem;
}

.payroll-period {
  align-items: center;
  background: #f7faf8;
  border: 1px solid var(--dashboard-line);
  border-radius: var(--radius-md);
  color: var(--dashboard-ink);
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.65rem;
  padding: 0.7rem 0.8rem;
}

.payroll-period strong {
  font-size: 0.84rem;
}

.payroll-breakdown {
  margin: 0;
}

.payroll-breakdown > div {
  align-items: center;
  border-bottom: 1px solid var(--dashboard-line);
  display: flex;
  justify-content: space-between;
  padding: 0.62rem 0.1rem;
}

.payroll-breakdown dt {
  color: var(--dashboard-muted);
  font-size: 0.76rem;
  font-weight: 500;
}

.payroll-breakdown dd {
  color: var(--dashboard-ink);
  font-size: 0.78rem;
  font-weight: 700;
  margin: 0;
}

.payroll-breakdown .payroll-deduction {
  color: #a13d3d;
}

.payroll-breakdown .payroll-net-row {
  border: 0;
  padding-bottom: 0;
}

.payroll-net-row dt,
.payroll-net-row dd {
  color: var(--brand-forest-medium);
  font-size: 0.9rem;
  font-weight: 800;
}

.payroll-chart {
  align-items: flex-end;
  border-bottom: 1px solid var(--dashboard-line);
  display: grid;
  gap: 0.5rem;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  min-height: 224px;
  padding: 0.25rem 0.15rem 0;
}

.payroll-chart-column {
  align-items: center;
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: flex-end;
  min-width: 0;
}

.payroll-chart-value {
  color: var(--dashboard-muted);
  font-size: 0.55rem;
  margin-bottom: 0.3rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

.payroll-chart-track {
  align-items: flex-end;
  display: flex;
  flex: 1;
  justify-content: center;
  min-height: 130px;
  width: 100%;
}

.payroll-chart-bar {
  background: linear-gradient(180deg, #9bd184, var(--brand-forest-medium));
  border-radius: 7px 7px 2px 2px;
  min-height: 0;
  transition: height 0.3s ease;
  width: min(30px, 70%);
}

.payroll-chart-label {
  color: var(--dashboard-muted);
  font-size: 0.58rem;
  line-height: 1.2;
  margin: 0.45rem 0 0.55rem;
  min-height: 1.4em;
  text-align: center;
}

.dashboard-empty-state,
.dashboard-panel-state {
  justify-content: center;
  min-height: 150px;
  padding: 1rem;
  text-align: center;
}

.dashboard-empty-state {
  flex-direction: column;
  font-size: 0.78rem;
}

.dashboard-empty-state > i {
  color: #91a398;
  font-size: 1.35rem;
}

.dashboard-panel-state {
  font-size: 0.78rem;
}

.dashboard-muted {
  color: #899a90;
}

.compact-empty {
  min-height: 85px;
}

.activity-panel {
  margin-bottom: 1rem;
}

.activity-timeline {
  list-style: none;
  margin: 0;
  padding: 0;
}

.activity-item {
  align-items: center;
  border-bottom: 1px solid var(--dashboard-line);
  display: flex;
  gap: 0.85rem;
  padding: 0.7rem 0;
}

.activity-item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.activity-icon {
  align-items: center;
  border-radius: 50%;
  display: flex;
  flex: 0 0 36px;
  height: 36px;
  justify-content: center;
}

.activity-attendance {
  background: #eaf3ed;
  color: #217456;
}

.activity-leave {
  background: #f0edfa;
  color: #6e58a7;
}

.activity-copy {
  display: grid;
  flex: 1;
  gap: 0.15rem;
  min-width: 0;
}

.activity-copy strong {
  color: var(--dashboard-ink);
  font-size: 0.78rem;
}

.activity-copy span,
.activity-item time {
  color: var(--dashboard-muted);
  font-size: 0.68rem;
}

.activity-item time {
  flex: 0 0 auto;
}

@media (max-width: 1199.98px) {
  .dashboard-identity-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard-profile-card {
    grid-column: 1 / -1;
  }

  .attendance-kpi-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .attendance-chart-panel,
  .attendance-recent-panel {
    grid-column: span 6;
  }
}

@media (max-width: 767.98px) {
  .dashboard-welcome {
    align-items: flex-start;
    flex-direction: column;
  }

  .dashboard-welcome-actions {
    align-items: flex-start;
    flex-direction: row;
    flex-wrap: wrap;
  }

  .dashboard-identity-grid,
  .dashboard-leave-grid,
  .dashboard-payroll-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .dashboard-profile-card {
    grid-column: auto;
  }

  .attendance-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .attendance-chart-panel,
  .attendance-recent-panel {
    grid-column: 1 / -1;
  }

  .attendance-chart-layout {
    flex-wrap: wrap;
  }

  .attendance-legend {
    max-width: 300px;
  }

  .dashboard-section-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 0.2rem;
  }
}

@media (max-width: 479.98px) {
  .attendance-kpi-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .attendance-kpi-card {
    padding: 0.8rem;
  }

  .leave-balance-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .dashboard-message-panel {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .dashboard-message-panel .ms-auto {
    margin-left: 2rem !important;
  }

  .activity-item {
    align-items: flex-start;
  }

  .activity-item time {
    font-size: 0.62rem;
  }
}
</style>
