const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000', // URL do seu front-end/back-end
    supportFile: false, // Desabilitar arquivo de suporte para simplicidade
    specPattern: 'cypress/e2e/**/*.cy.js', // Padrão para arquivos de teste
    viewportWidth: 1280,
    viewportHeight: 720,
    defaultCommandTimeout: 10000, // Timeout para comandos
    video: false, // Desabilitar gravação de vídeo para testes rápidos
    screenshotOnRunFailure: true, // Captura screenshot em falhas
  },
});