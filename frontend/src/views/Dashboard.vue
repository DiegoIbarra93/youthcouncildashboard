<template>
  <div class="dashboard">
    <header class="dashboard-header">
      <h1>Youth Council Dashboard</h1>
    </header>

    <div class="dashboard-content">
      <div class="main-section">
        <GoalForm
          :editing-goal="editingGoal"
          @submit="handleGoalSubmit"
          @cancel="cancelEdit"
        />

        <GoalList
          :goals="goals"
          :loading="loading"
          @edit-goal="startEdit"
          @delete-goal="handleGoalDelete"
          @refresh="loadGoals"
        />
      </div>

      <aside class="sidebar">
        <QRCodeDisplay />
        
        <div v-if="voteStats.length > 0" class="vote-stats">
          <h3>Voting Statistics</h3>
          <div class="stats-list">
            <div v-for="stat in voteStats" :key="stat.goal_id" class="stat-item">
              <div class="stat-title">{{ stat.goal_title }}</div>
              <div class="stat-ranks">
                <span class="rank-stat rank-1">1st: {{ stat.rank1 }}</span>
                <span class="rank-stat rank-2">2nd: {{ stat.rank2 }}</span>
                <span class="rank-stat rank-3">3rd: {{ stat.rank3 }}</span>
              </div>
              <div class="stat-total">Total: {{ stat.total }}</div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script>
import { goalsAPI, votesAPI } from '../services/api';
import GoalForm from '../components/GoalForm.vue';
import GoalList from '../components/GoalList.vue';
import QRCodeDisplay from '../components/QRCodeDisplay.vue';

export default {
  name: 'Dashboard',
  components: {
    GoalForm,
    GoalList,
    QRCodeDisplay
  },
  data() {
    return {
      goals: [],
      loading: false,
      editingGoal: null,
      voteStats: []
    };
  },
  mounted() {
    this.loadGoals();
    this.loadVoteStats();
    // Refresh vote stats every 5 seconds
    setInterval(() => {
      this.loadVoteStats();
    }, 5000);
  },
  methods: {
    async loadGoals() {
      this.loading = true;
      try {
        const response = await goalsAPI.getAll();
        const goals = response.data;
        
        // Load KPIs for each goal
        const goalsWithKPIs = await Promise.all(
          goals.map(async (goal) => {
            try {
              const kpisResponse = await goalsAPI.getKPIs(goal.id);
              return { ...goal, kpis: kpisResponse.data };
            } catch (error) {
              return { ...goal, kpis: [] };
            }
          })
        );
        
        this.goals = goalsWithKPIs;
      } catch (error) {
        console.error('Error loading goals:', error);
        alert('Error loading goals: ' + (error.response?.data?.error || error.message));
      } finally {
        this.loading = false;
      }
    },
    async loadVoteStats() {
      try {
        const response = await votesAPI.getStats();
        this.voteStats = response.data;
      } catch (error) {
        console.error('Error loading vote stats:', error);
      }
    },
    async handleGoalSubmit(goalData) {
      try {
        if (this.editingGoal) {
          await goalsAPI.update(this.editingGoal.id, goalData);
        } else {
          await goalsAPI.create(goalData);
        }
        this.editingGoal = null;
        this.loadGoals();
      } catch (error) {
        alert('Error saving goal: ' + (error.response?.data?.error || error.message));
      }
    },
    startEdit(goal) {
      this.editingGoal = goal;
    },
    cancelEdit() {
      this.editingGoal = null;
    },
    handleGoalDelete() {
      this.loadGoals();
    }
  }
};
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.dashboard-header {
  background: white;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.dashboard-header h1 {
  color: #333;
  text-align: center;
}

.dashboard-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 20px;
}

.main-section {
  min-width: 0;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.vote-stats {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.vote-stats h3 {
  margin-bottom: 15px;
  color: #333;
  font-size: 18px;
}

.stats-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.stat-item {
  padding: 12px;
  background: #f9f9f9;
  border-radius: 6px;
}

.stat-title {
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  font-size: 14px;
}

.stat-ranks {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 6px;
}

.rank-stat {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
  display: inline-block;
  width: fit-content;
}

.rank-stat.rank-1 {
  background-color: #4CAF50;
  color: white;
}

.rank-stat.rank-2 {
  background-color: #8BC34A;
  color: white;
}

.rank-stat.rank-3 {
  background-color: #CDDC39;
  color: #333;
}

.stat-total {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

@media (max-width: 1024px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .sidebar {
    order: -1;
  }
}
</style>
