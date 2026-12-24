<template>
  <section class="container-fluid pt-3 edit-profile-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Edit My Profile</h1>
        <p class="page-subtitle">Update your personal and contact information.</p>
        <span v-if="employeeCode" class="edit-profile-code">
          <i class="bi bi-person-badge me-2" aria-hidden="true"></i>
          {{ employeeCode }}
        </span>
      </div>
    </div>

    <section v-if="isLoading" class="card edit-profile-state" role="status" aria-live="polite">
      <div class="edit-profile-state-content">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading your profile</h2>
        <p>Please wait while we retrieve your current information.</p>
      </div>
    </section>

    <section v-else-if="loadError" class="card edit-profile-state" role="alert">
      <div class="edit-profile-state-content">
        <div class="edit-profile-state-icon" aria-hidden="true">
          <i class="bi bi-exclamation-circle"></i>
        </div>
        <h2>Unable to load your profile</h2>
        <p>{{ loadError }}</p>
        <div class="edit-profile-actions">
          <button class="btn edit-primary-button" type="button" @click="loadProfile">
            Try again
          </button>
          <button class="btn edit-secondary-button" type="button" @click="cancel">
            Cancel
          </button>
        </div>
      </div>
    </section>

    <form v-else @submit.prevent="submitProfile">
      <div v-if="submitError" class="alert alert-danger" role="alert">
        {{ submitError }}
      </div>

      <section class="card edit-profile-card">
        <div class="card-header edit-section-header">
          <div class="edit-section-icon" aria-hidden="true">
            <i class="bi bi-person-lines-fill"></i>
          </div>
          <div>
            <h2 class="card-title">Personal Information</h2>
            <p class="edit-section-description">Update parent and personal details.</p>
          </div>
        </div>

        <fieldset :disabled="isSaving" class="row g-3">
          <div class="col-12 col-md-6">
            <label class="form-label" for="father-name">Father Name</label>
            <input
              id="father-name"
              v-model="form.father_name"
              class="form-control edit-form-control"
              :class="{ 'is-invalid': errors.father_name }"
              type="text"
              maxlength="255"
              autocomplete="off"
              :aria-describedby="errors.father_name ? 'father-name-error' : null"
              @input="clearFieldError('father_name')"
            >
            <div v-if="errors.father_name" id="father-name-error" class="invalid-feedback">
              {{ errors.father_name }}
            </div>
          </div>

          <div class="col-12 col-md-6">
            <label class="form-label" for="mother-name">Mother Name</label>
            <input
              id="mother-name"
              v-model="form.mother_name"
              class="form-control edit-form-control"
              :class="{ 'is-invalid': errors.mother_name }"
              type="text"
              maxlength="255"
              autocomplete="off"
              :aria-describedby="errors.mother_name ? 'mother-name-error' : null"
              @input="clearFieldError('mother_name')"
            >
            <div v-if="errors.mother_name" id="mother-name-error" class="invalid-feedback">
              {{ errors.mother_name }}
            </div>
          </div>

          <div class="col-12 col-md-6">
            <label class="form-label" for="marital-status">Marital Status</label>
            <select
              id="marital-status"
              v-model="form.marital_status"
              class="form-select edit-form-control"
              :class="{ 'is-invalid': errors.marital_status }"
              :aria-describedby="errors.marital_status ? 'marital-status-error' : null"
              @change="clearFieldError('marital_status')"
            >
              <option value="">Select marital status</option>
              <option
                v-for="option in maritalStatusOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </option>
            </select>
            <div v-if="errors.marital_status" id="marital-status-error" class="invalid-feedback">
              {{ errors.marital_status }}
            </div>
          </div>

          <div class="col-12 col-md-6">
            <label class="form-label" for="blood-group">Blood Group</label>
            <select
              id="blood-group"
              v-model="form.blood_group"
              class="form-select edit-form-control"
              :class="{ 'is-invalid': errors.blood_group }"
              :aria-describedby="errors.blood_group ? 'blood-group-error' : null"
              @change="clearFieldError('blood_group')"
            >
              <option value="">Select blood group</option>
              <option
                v-for="group in bloodGroupOptions"
                :key="group"
                :value="group"
              >
                {{ group }}
              </option>
            </select>
            <div v-if="errors.blood_group" id="blood-group-error" class="invalid-feedback">
              {{ errors.blood_group }}
            </div>
          </div>
        </fieldset>
      </section>

      <section class="card edit-profile-card">
        <div class="card-header edit-section-header">
          <div class="edit-section-icon" aria-hidden="true">
            <i class="bi bi-geo-alt-fill"></i>
          </div>
          <div>
            <h2 class="card-title">Contact Information</h2>
            <p class="edit-section-description">Keep your address information current.</p>
          </div>
        </div>

        <fieldset :disabled="isSaving" class="row g-3">
          <div class="col-12">
            <label class="form-label" for="present-address">Present Address</label>
            <textarea
              id="present-address"
              v-model="form.present_address"
              class="form-control edit-form-control"
              :class="{ 'is-invalid': errors.present_address }"
              rows="3"
              maxlength="16383"
              :aria-describedby="errors.present_address ? 'present-address-error' : null"
              @input="clearFieldError('present_address')"
            ></textarea>
            <div v-if="errors.present_address" id="present-address-error" class="invalid-feedback">
              {{ errors.present_address }}
            </div>
          </div>

          <div class="col-12">
            <label class="form-label" for="permanent-address">Permanent Address</label>
            <textarea
              id="permanent-address"
              v-model="form.permanent_address"
              class="form-control edit-form-control"
              :class="{ 'is-invalid': errors.permanent_address }"
              rows="3"
              maxlength="16383"
              :aria-describedby="errors.permanent_address ? 'permanent-address-error' : null"
              @input="clearFieldError('permanent_address')"
            ></textarea>
            <div
              v-if="errors.permanent_address"
              id="permanent-address-error"
              class="invalid-feedback"
            >
              {{ errors.permanent_address }}
            </div>
          </div>
        </fieldset>
      </section>

      <div class="edit-profile-actions">
        <button
          class="btn edit-secondary-button"
          type="button"
          :disabled="isSaving"
          @click="cancel"
        >
          Cancel
        </button>
        <button
          class="btn edit-primary-button"
          type="submit"
          :disabled="isSaving"
        >
          <span
            v-if="isSaving"
            class="spinner-border spinner-border-sm me-2"
            aria-hidden="true"
          ></span>
          {{ isSaving ? 'Saving...' : 'Save Changes' }}
        </button>
      </div>
    </form>
  </section>
</template>

<script>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchMyProfile, updateMyProfile } from '../../services/profileService'

const editableFields = [
  'father_name',
  'mother_name',
  'marital_status',
  'blood_group',
  'present_address',
  'permanent_address'
]

export default {
  name: 'EditMyProfileView',
  setup() {
    const router = useRouter()
    const form = reactive({
      father_name: '',
      mother_name: '',
      marital_status: '',
      blood_group: '',
      present_address: '',
      permanent_address: ''
    })
    const maritalStatusOptions = [
      { label: 'Single', value: 'single' },
      { label: 'Married', value: 'married' },
      { label: 'Divorced', value: 'divorced' },
      { label: 'Widowed', value: 'widowed' }
    ]
    const bloodGroupOptions = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
    const employeeCode = ref('')
    const isLoading = ref(true)
    const isSaving = ref(false)
    const loadError = ref('')
    const submitError = ref('')
    const errors = ref({})

    function normalizeText(value) {
      return typeof value === 'string' ? value : ''
    }

    function normalizeOption(value, options) {
      if (typeof value !== 'string') {
        return ''
      }

      const normalized = value.trim().toLowerCase()

      return options.find((option) => option.value.toLowerCase() === normalized)?.value || ''
    }

    async function loadProfile() {
      isLoading.value = true
      loadError.value = ''

      try {
        const profile = await fetchMyProfile()

        if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
          throw new Error('The profile response was invalid.')
        }

        employeeCode.value = normalizeText(profile.employee_code)
        form.father_name = normalizeText(profile.father_name)
        form.mother_name = normalizeText(profile.mother_name)
        form.marital_status = normalizeOption(profile.marital_status, maritalStatusOptions)
        form.blood_group = normalizeOption(
          profile.blood_group,
          bloodGroupOptions.map((value) => ({ value }))
        )
        form.present_address = normalizeText(profile.present_address)
        form.permanent_address = normalizeText(profile.permanent_address)
      } catch (error) {
        loadError.value = error.response?.data?.message
          || 'Unable to load your current profile. Please try again.'
      } finally {
        isLoading.value = false
      }
    }

    function clearFieldError(field) {
      if (errors.value[field]) {
        const remainingErrors = { ...errors.value }
        delete remainingErrors[field]
        errors.value = remainingErrors
      }

      submitError.value = ''
    }

    function buildPayload() {
      return editableFields.reduce((payload, field) => {
        const value = form[field].trim()
        payload[field] = value === '' ? null : value
        return payload
      }, {})
    }

    async function submitProfile() {
      if (isSaving.value || isLoading.value) {
        return
      }

      isSaving.value = true
      submitError.value = ''
      errors.value = {}

      try {
        await updateMyProfile(buildPayload())
      } catch (error) {
        const responseErrors = error.response?.data?.errors

        if (error.response?.status === 422 && responseErrors) {
          errors.value = Object.fromEntries(
            Object.entries(responseErrors).map(([field, messages]) => [
              field,
              Array.isArray(messages) ? messages[0] : String(messages)
            ])
          )
          submitError.value = 'Please review the highlighted fields and try again.'
        } else {
          submitError.value = error.response?.data?.message
            || 'Your profile could not be saved. Please try again.'
        }

        return
      } finally {
        isSaving.value = false
      }

      await router.replace({ name: 'my-profile', query: { updated: '1' } })
    }

    function cancel() {
      if (!isSaving.value) {
        router.push({ name: 'my-profile' })
      }
    }

    onMounted(loadProfile)

    return {
      bloodGroupOptions,
      cancel,
      clearFieldError,
      employeeCode,
      errors,
      form,
      isLoading,
      isSaving,
      loadError,
      loadProfile,
      maritalStatusOptions,
      submitError,
      submitProfile
    }
  }
}
</script>

<style scoped>
.edit-profile-page {
  padding-bottom: 2rem;
}

.edit-profile-code {
  background: var(--brand-lime-translucent);
  border-radius: 50rem;
  color: var(--brand-forest-medium);
  display: inline-block;
  font-size: 0.8rem;
  font-weight: 800;
  margin-top: 0.5rem;
  padding: 0.45rem 0.8rem;
}

.edit-profile-card {
  margin-bottom: 1.5rem;
}

.edit-section-header {
  align-items: center;
  gap: 0.85rem;
  justify-content: flex-start;
}

.edit-section-header .card-title {
  margin-bottom: 0.2rem;
}

.edit-section-description {
  color: var(--text-muted-green);
  font-size: 0.8rem;
  margin: 0;
}

.edit-section-icon,
.edit-profile-state-icon {
  align-items: center;
  background: var(--brand-lime-translucent);
  border-radius: var(--radius-md);
  color: var(--brand-forest-medium);
  display: flex;
  flex: 0 0 42px;
  height: 42px;
  justify-content: center;
  width: 42px;
}

.edit-section-icon i {
  font-size: 1.1rem;
}

.edit-profile-page .form-label {
  color: var(--text-main);
  font-size: 0.85rem;
  font-weight: 700;
}

.edit-form-control {
  border-color: var(--border-light);
  border-radius: var(--radius-md);
  font-size: 0.9rem;
  min-height: 46px;
  padding: 0.7rem 0.85rem;
}

textarea.edit-form-control {
  min-height: 110px;
  resize: vertical;
}

.edit-form-control:focus {
  border-color: var(--brand-forest-medium);
  box-shadow: 0 0 0 0.2rem var(--brand-lime-translucent);
}

.edit-profile-actions {
  align-items: center;
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  margin-bottom: 1.5rem;
}

.edit-primary-button,
.edit-secondary-button {
  border-radius: var(--radius-md);
  font-weight: 700;
  min-height: 44px;
  padding: 0.65rem 1.1rem;
}

.edit-primary-button {
  background: var(--brand-forest-medium);
  border: 1px solid var(--brand-forest-medium);
  color: #fff;
}

.edit-primary-button:hover {
  background: var(--brand-forest-dark);
  border-color: var(--brand-forest-dark);
  color: #fff;
}

.edit-secondary-button {
  background: #fff;
  border: 1px solid var(--border-light);
  color: var(--brand-forest-medium);
}

.edit-secondary-button:hover {
  background: var(--brand-lime-translucent);
  border-color: var(--brand-lime);
  color: var(--brand-forest-dark);
}

.edit-profile-state {
  min-height: 300px;
}

.edit-profile-state-content {
  align-items: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin: auto;
  max-width: 460px;
  min-height: 250px;
  text-align: center;
}

.edit-profile-state-content h2 {
  font-size: 1.2rem;
  margin: 1rem 0 0.5rem;
}

.edit-profile-state-content p {
  color: var(--text-muted-green);
  margin-bottom: 1.25rem;
}

.edit-profile-state-icon {
  border-radius: 50%;
  font-size: 1.5rem;
  height: 58px;
  width: 58px;
}

@media (max-width: 575.98px) {
  .edit-profile-actions {
    flex-direction: column-reverse;
  }

  .edit-profile-actions .btn {
    width: 100%;
  }
}
</style>
