<template>
  <div class="goal-list">
    <h2>Goals</h2>
    <div v-if="loading" class="loading">Loading goals...</div>
    <div v-else-if="goals.length === 0" class="empty-state">
      <p>No goals yet. Create your first goal above!</p>
    </div>
    <div v-else class="goals-grid">
      <div v-for="goal in goals" :key="goal.id" class="goal-card">
        <div class="goal-header">
          <h3>{{ goal.title }}</h3>
          <div class="goal-actions">
            <button @click="editGoal(goal)" class="btn-icon" title="Edit">
              Edit
            </button>
            <button @click="deleteGoal(goal.id)" class="btn-icon btn-danger" title="Delete">
              Delete
            </button>
          </div>
        </div>
        <p v-if="goal.description" class="goal-description">{{ goal.description }}</p>
        
        <div class="kpis-section">
          <div class="kpis-header">
            <h4>Key Performance Indicators</h4>
            <button @click="toggleKPIForm(goal.id)" class="btn-small">
              {{ showKPIForm[goal.id] ? 'Cancel' : '+ Add KPI' }}
            </button>
          </div>
          
          <KPIForm
            v-if="showKPIForm[goal.id]"
            :goal-id="goal.id"
            :editing-kpi="editingKPI"
            @submit="handleKPISubmit"
            @cancel="cancelKPIEdit"
          />
          
          <div v-if="goal.kpis && goal.kpis.length > 0" class="kpis-list">
            <div v-for="kpi in goal.kpis" :key="kpi.id" class="kpi-item">
              <div class="kpi-info">
                <span class="kpi-name">{{ kpi.name }}</span>
                <span class="kpi-values">
                  {{ kpi.current_value || 0 }}
                  <span v-if="kpi.target_value">/ {{ kpi.target_value }}</span>
                </span>
              </div>
              <div class="kpi-actions">
                <button @click="editKPI(kpi)" class="btn-icon-small" title="Edit">
                  Edit
                </button>
                <button @click="deleteKPI(kpi.id)" class="btn-icon-small btn-danger" title="Delete">
                  Delete
                </button>
              </div>
            </div>
          </div>
          <div v-else class="no-kpis">No KPIs yet</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { goalsAPI, kpisAPI } from '../services/api';
import KPIForm from './KPIForm.vue';

export default {
  name: 'GoalList',
  components: {
    KPIForm
  },
  props: {
    goals: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  emits: ['edit-goal', 'delete-goal'],
  data() {
    return {
      showKPIForm: {},
      editingKPI: {}
    };
  },
  methods: {
    editGoal(goal) {
      this.$emit('edit-goal', goal);
    },
    async deleteGoal(goalId) {
      if (confirm('Are you sure you want to delete this goal? This will also delete all associated KPIs.')) {
        try {
          await goalsAPI.delete(goalId);
          this.$emit('delete-goal', goalId);
        } catch (error) {
          alert('Error deleting goal: ' + (error.response?.data?.error || error.message));
        }
      }
    },
    toggleKPIForm(goalId) {
      this.showKPIForm = {
        ...this.showKPIForm,
        [goalId]: !this.showKPIForm[goalId]
      };
      if (!this.showKPIForm[goalId]) {
        this.editingKPI = null;
      }
    },
    async handleKPISubmit(kpiData) {
      try {
        if (this.editingKPI) {
          await kpisAPI.update(this.editingKPI.id, kpiData);
        } else {
          await kpisAPI.create(kpiData);
        }
        this.$emit('refresh');
        this.showKPIForm[kpiData.goal_id] = false;
        this.editingKPI = null;
      } catch (error) {
        alert('Error saving KPI: ' + (error.response?.data?.error || error.message));
      }
    },
    editKPI(kpi) {
      this.editingKPI = kpi;
      this.showKPIForm[kpi.goal_id] = true;
    },
    cancelKPIEdit() {
      this.editingKPI = null;
    },
    async deleteKPI(kpiId) {
      if (confirm('Are you sure you want to delete this KPI?')) {
        try {
          await kpisAPI.delete(kpiId);
          this.$emit('refresh');
        } catch (error) {
          alert('Error deleting KPI: ' + (error.response?.data?.error || error.message));
        }
      }
    }
  }
};
</script>

<style scoped>
.goal-list {
  margin-top: 30px;
}

.goal-list h2 {
  margin-bottom: 20px;
  color: #333;
}

.loading,
.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}

.goals-grid {
  display: grid;
  gap: 20px;
}

.goal-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.goal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.goal-header h3 {
  color: #333;
  flex: 1;
  margin-right: 10px;
}

.goal-actions {
  display: flex;
  gap: 5px;
}

.btn-icon,
.btn-icon-small {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  padding: 5px;
  transition: transform 0.2s;
}

.btn-icon:hover,
.btn-icon-small:hover {
  transform: scale(1.1);
}

.btn-icon-small {
  font-size: 14px;
}

.btn-danger:hover {
  filter: brightness(0.8);
}

.goal-description {
  color: #666;
  margin-bottom: 15px;
  line-height: 1.5;
}

.kpis-section {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.kpis-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.kpis-header h4 {
  color: #555;
  font-size: 14px;
  font-weight: 600;
}

.btn-small {
  padding: 5px 10px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
}

.btn-small:hover {
  background-color: #45a049;
}

.kpis-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.kpi-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background: #f9f9f9;
  border-radius: 4px;
}

.kpi-info {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.kpi-name {
  font-weight: 500;
  color: #333;
}

.kpi-values {
  color: #666;
  font-size: 14px;
}

.kpi-actions {
  display: flex;
  gap: 5px;
  margin-left: 10px;
}

.no-kpis {
  color: #999;
  font-size: 14px;
  font-style: italic;
  padding: 10px;
  text-align: center;
}
</style>
