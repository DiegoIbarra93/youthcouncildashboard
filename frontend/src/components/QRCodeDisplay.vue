<template>
  <div class="qr-code-container">
    <h3>Scan to Vote</h3>
    <div class="qr-code-wrapper">
      <img v-if="qrCodeData" :src="qrCodeData" alt="QR Code" class="qr-code" />
      <div v-else class="loading">Generating QR Code...</div>
    </div>
    <p class="qr-url">{{ votingUrl }}</p>
  </div>
</template>

<script>
import QRCode from 'qrcode';

export default {
  name: 'QRCodeDisplay',
  data() {
    return {
      qrCodeData: null
    };
  },
  computed: {
    votingUrl() {
      // Use ngrok URL from env or fallback to current origin
      const ngrokUrl = import.meta.env.VITE_NGROK_URL || window.location.origin;
      return `${ngrokUrl}/voting`;
    }
  },
  mounted() {
    this.generateQRCode();
  },
  methods: {
    async generateQRCode() {
      try {
        const dataUrl = await QRCode.toDataURL(this.votingUrl, {
          width: 300,
          margin: 2
        });
        this.qrCodeData = dataUrl;
      } catch (error) {
        console.error('Error generating QR code:', error);
      }
    }
  }
};
</script>

<style scoped>
.qr-code-container {
  text-align: center;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.qr-code-container h3 {
  margin-bottom: 15px;
  color: #333;
}

.qr-code-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  margin-bottom: 15px;
}

.qr-code {
  max-width: 100%;
  height: auto;
}

.loading {
  color: #666;
}

.qr-url {
  font-size: 12px;
  color: #666;
  word-break: break-all;
  margin-top: 10px;
}
</style>
