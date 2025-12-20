// Script para gerar assets básicos do Expo
// Requer: npm install -g sharp (ou usar npx)
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '../assets');

// Criar diretório se não existir
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Para agora, vamos criar um script que usa sharp se disponível
// Ou criar placeholders simples

console.log('📦 Gerando assets básicos...');
console.log('⚠️  Por enquanto, você precisa criar os assets manualmente:');
console.log('');
console.log('Assets necessários:');
console.log('  - icon.png (1024x1024)');
console.log('  - splash.png (2048x2732)');
console.log('  - adaptive-icon.png (1024x1024)');
console.log('  - favicon.png (48x48)');
console.log('');
console.log('💡 Dica: Use ferramentas online como:');
console.log('   - https://www.figma.com');
console.log('   - https://www.canva.com');
console.log('   - Ou gere com: npx @expo/configure-assets');
