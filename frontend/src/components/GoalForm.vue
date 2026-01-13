<template>
  <div class="goal-form">
    <h3>{{ editingGoal ? 'Edit Goal' : 'Create New Goal' }}</h3>
    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="title">Title *</label>
        <input
          type="text"
          id="title"
          v-model="formData.title"
          required
          placeholder="Enter goal title"
        />
      </div>
      <div class="form-group">
        <label for="description">Description</label>
        <textarea
          id="description"
          v-model="formData.description"
          rows="4"
          placeholder="Enter goal description"
        ></textarea>
      </div>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary">
          {{ editingGoal ? 'Update' : 'Create' }} Goal
        </button>
        <button
          v-if="editingGoal"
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
  name: 'GoalForm',
  props: {
    editingGoal: {
      type: Object,
      default: null
    }
  },
  emits: ['submit', 'cancel'],
  data() {
    return {
      formData: {
        title: '',
        description: ''
      }
    };
  },
  watch: {
    editingGoal: {
      handler(newVal) {
        if (newVal) {
          this.formData = {
            title: newVal.title || '',
            description: newVal.description || ''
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
      this.$emit('submit', { ...this.formData });
      if (!this.editingGoal) {
        this.resetForm();
      }
    },
    cancelEdit() {
      this.$emit('cancel');
      this.resetForm();
    },
    resetForm() {
      this.formData = {
        title: '',
        description: ''
      };
    }
  }
};
</script>

<style scoped>
.goal-form {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.goal-form h3 {
  margin-bottom: 20px;
  color: #333;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #555;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #4CAF50;
}

.form-actions {
  display: flex;
  gap: 10px;
}

.btn {
  padding: 10px 20px;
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
