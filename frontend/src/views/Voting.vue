<template>
  <div class="voting-page">
    <header class="voting-header">
      <h1>Youth Council Goal Voting</h1>
    </header>

    <VotingInterface
      :goals="goals"
      :loading="loading"
      @submitted="handleVoteSubmitted"
    />
  </div>
</template>

<script>
import { goalsAPI } from '../services/api';
import VotingInterface from '../components/VotingInterface.vue';

export default {
  name: 'Voting',
  components: {
    VotingInterface
  },
  data() {
    return {
      goals: [],
      loading: false
    };
  },
  mounted() {
    this.loadGoals();
  },
  methods: {
    async loadGoals() {
      this.loading = true;
      try {
        const response = await goalsAPI.getAll();
        this.goals = response.data;
      } catch (error) {
        console.error('Error loading goals:', error);
        alert('Error loading goals: ' + (error.response?.data?.error || error.message));
      } finally {
        this.loading = false;
      }
    },
    handleVoteSubmitted() {
      // Votes have been successfully submitted
      // Could refresh goals or show additional feedback here if needed
    }
  }
};
</script>

<style scoped>
.voting-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.voting-header {
  background: white;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.voting-header h1 {
  text-align: center;
  color: #333;
}
</style>
