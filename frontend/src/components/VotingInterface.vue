<template>
  <div class="voting-interface">
    <h2>Select Your Top 3 Goals</h2>
    <p class="instructions">
      Click on goals in order: first click = 3rd choice, second = 2nd choice, third = 1st choice
    </p>
    
    <div v-if="selectedGoals.length > 0" class="selected-goals">
      <div
        v-for="(goal, index) in selectedGoals"
        :key="goal.id"
        class="selected-goal-badge"
        :class="`rank-${3 - index}`"
      >
        <span class="rank-label">Rank {{ 3 - index }}</span>
        <span class="goal-title">{{ goal.title }}</span>
        <button @click="removeGoal(goal.id)" class="remove-btn">×</button>
      </div>
    </div>

    <div v-if="loading" class="loading">Loading goals...</div>
    <div v-else-if="goals.length === 0" class="empty-state">
      <p>No goals available for voting.</p>
    </div>
    <div v-else class="goals-grid">
      <div
        v-for="goal in goals"
        :key="goal.id"
        class="goal-card"
        :class="{ selected: isSelected(goal.id), disabled: isDisabled(goal.id) }"
        @click="selectGoal(goal)"
      >
        <h3>{{ goal.title }}</h3>
        <p v-if="goal.description" class="goal-description">{{ goal.description }}</p>
        <div v-if="isSelected(goal.id)" class="rank-badge" :class="`rank-${getRank(goal.id)}`">
          Rank {{ getRank(goal.id) }}
        </div>
      </div>
    </div>

    <div class="submit-section">
      <button
        @click="submitVotes"
        :disabled="selectedGoals.length !== 3 || submitting"
        class="submit-btn"
      >
        {{ submitting ? 'Submitting...' : 'Submit Votes' }}
      </button>
    </div>

    <div v-if="submitMessage" class="message" :class="submitMessageType">
      {{ submitMessage }}
    </div>
  </div>
</template>

<script>
import { votesAPI } from '../services/api';

export default {
  name: 'VotingInterface',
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
  emits: ['submitted'],
  data() {
    return {
      selectedGoals: [],
      submitting: false,
      submitMessage: '',
      submitMessageType: ''
    };
  },
  methods: {
    selectGoal(goal) {
      if (this.isSelected(goal.id)) {
        this.removeGoal(goal.id);
        return;
      }

      if (this.selectedGoals.length >= 3) {
        return;
      }

      // Add goal to the beginning (first selected = 3rd choice)
      this.selectedGoals.unshift(goal);
    },
    removeGoal(goalId) {
      this.selectedGoals = this.selectedGoals.filter(g => g.id !== goalId);
    },
    isSelected(goalId) {
      return this.selectedGoals.some(g => g.id === goalId);
    },
    isDisabled(goalId) {
      return !this.isSelected(goalId) && this.selectedGoals.length >= 3;
    },
    getRank(goalId) {
      const index = this.selectedGoals.findIndex(g => g.id === goalId);
      if (index === -1) return null;
      // First in array (index 0) = rank 3, last (index 2) = rank 1
      return 3 - index;
    },
    async submitVotes() {
      if (this.selectedGoals.length !== 3) {
        return;
      }

      this.submitting = true;
      this.submitMessage = '';

      // Generate session ID (simple approach using sessionStorage)
      let sessionId = sessionStorage.getItem('voting_session_id');
      if (!sessionId) {
        sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        sessionStorage.setItem('voting_session_id', sessionId);
      }

      // Prepare votes: first selected = rank 3, last = rank 1
      const votes = this.selectedGoals.map((goal, index) => ({
        goalId: goal.id,
        rank: 3 - index
      }));

      try {
        await votesAPI.submit({ sessionId, votes });
        this.submitMessage = 'Votes submitted successfully! Thank you for your input.';
        this.submitMessageType = 'success';
        this.$emit('submitted');
        // Clear selection after successful submission
        setTimeout(() => {
          this.selectedGoals = [];
        }, 2000);
      } catch (error) {
        this.submitMessage = 'Error submitting votes. Please try again.';
        this.submitMessageType = 'error';
      } finally {
        this.submitting = false;
      }
    }
  }
};
</script>

<style scoped>
.voting-interface {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.voting-interface h2 {
  text-align: center;
  color: #333;
  margin-bottom: 10px;
}

.instructions {
  text-align: center;
  color: #666;
  margin-bottom: 20px;
  font-size: 14px;
}

.selected-goals {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  justify-content: center;
}

.selected-goal-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 15px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
}

.selected-goal-badge.rank-1 {
  background-color: #4CAF50;
  color: white;
}

.selected-goal-badge.rank-2 {
  background-color: #8BC34A;
  color: white;
}

.selected-goal-badge.rank-3 {
  background-color: #CDDC39;
  color: #333;
}

.rank-label {
  font-weight: 600;
}

.goal-title {
  flex: 1;
}

.remove-btn {
  background: rgba(255, 255, 255, 0.3);
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading,
.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}

.goals-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.goal-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  border: 2px solid transparent;
}

.goal-card:hover:not(.disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.goal-card.selected {
  border-color: #4CAF50;
  background-color: #f1f8f4;
}

.goal-card.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.goal-card h3 {
  color: #333;
  margin-bottom: 10px;
}

.goal-description {
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.rank-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 5px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.rank-badge.rank-1 {
  background-color: #4CAF50;
  color: white;
}

.rank-badge.rank-2 {
  background-color: #8BC34A;
  color: white;
}

.rank-badge.rank-3 {
  background-color: #CDDC39;
  color: #333;
}

.submit-section {
  text-align: center;
  margin-top: 30px;
}

.submit-btn {
  padding: 15px 40px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background-color: #45a049;
}

.submit-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.message {
  margin-top: 20px;
  padding: 15px;
  border-radius: 8px;
  text-align: center;
  font-weight: 500;
}

.message.success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.message.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}
</style>
