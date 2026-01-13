<template>
  <div class="kpi-form">
    <h4>{{ editingKPI ? 'Edit KPI' : 'Add KPI' }}</h4>
    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="name">Key Performance Indicator Name *</label>
        <input
          type="text"
          id="name"
          v-model="formData.name"
          required
          placeholder="e.g., Attendance Rate"
        />
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="target_value">Target Value</label>
          <input
            type="number"
            id="target_value"
            v-model.number="formData.target_value"
            step="0.01"
            placeholder="Target"
          />
        </div>
        <div class="form-group">
          <label for="current_value">Current Value</label>
          <input
            type="number"
            id="current_value"
            v-model.number="formData.current_value"
            step="0.01"
            placeholder="Current"
          />
        </div>
      </div>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary">
          {{ editingKPI ? 'Update' : 'Add' }} Key Performance Indicator
        </button>
        <button
          v-if="editingKPI"
          type="button"
          class="btn btn-secondary"
          @click="cancelEdit"
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
</template>

<script>
export default {
  name: 'KPIForm',
  props: {
    goalId: {
      type: Number,
      required: true
    },
    editingKPI: {
      type: Object,
      default: null
    }
  },
  emits: ['submit', 'cancel'],
  data() {
    return {
      formData: {
        name: '',
        target_value: null,
        current_value: 0
      }
    };
  },
  watch: {
    editingKPI: {
      handler(newVal) {
        if (newVal) {
          this.formData = {
            name: newVal.name || '',
            target_value: newVal.target_value || null,
            current_value: newVal.current_value || 0
          };
        } else {
          this.resetForm();
        }
      },
      immediate: true
    }
  },
  methods: {
    handleSubmit() {
      const data = {
        goal_id: this.goalId,
        ...this.formData
      };
      this.$emit('submit', data);
      if (!this.editingKPI) {
        this.resetForm();
      }
    },
    cancelEdit() {
      this.$emit('cancel');
      this.resetForm();
    },
    resetForm() {
      this.formData = {
        name: '',
        target_value: null,
        current_value: 0
      };
    }
  }
};
</script>

<style scoped>
.kpi-form {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 6px;
  margin-top: 15px;
}

.kpi-form h4 {
  margin-bottom: 15px;
  color: #333;
  font-size: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #555;
  font-size: 14px;
}

.form-group input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-group input:focus {
  outline: none;
  border-color: #4CAF50;
}

.form-actions {
  display: flex;
  gap: 10px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.btn-primary {
  background-color: #4CAF50;
  color: white;
}

.btn-primary:hover {
  background-color: #45a049;
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #333;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}
</style>
