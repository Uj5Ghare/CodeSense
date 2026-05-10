// Test Groq configuration without making API calls
require('dotenv').config();

console.log('🔧 Testing Groq Configuration...\n');

// Test environment variables
const provider = process.env.AI_PROVIDER || 'mock';
const groqApiKey = process.env.GROQ_API_KEY;
const model = process.env.MODEL;

console.log(`AI Provider: ${provider}`);
console.log(`Groq API Key: ${groqApiKey ? 'SET' : 'NOT SET'}`);
console.log(`Model: ${model || 'DEFAULT (llama-3.1-70b-versatile)'}\n`);

// Test Groq client initialization
if (provider === 'groq') {
  try {
    const OpenAI = require("openai");
    const client = new OpenAI({ 
      apiKey: groqApiKey || 'test-key',
      baseURL: "https://api.groq.com/openai/v1"
    });
    console.log('✅ Groq client initialized successfully');
    console.log(`Base URL: ${client.baseURL}`);
    console.log('📝 Ready for Groq API calls when API key is provided\n');
  } catch (error) {
    console.error('❌ Error initializing Groq client:', error.message);
  }
} else {
  console.log(`ℹ️  Current provider is ${provider}. Set AI_PROVIDER=groq to test Groq.\n`);
}

console.log('🚀 To use Groq:');
console.log('1. Get API key from https://console.groq.com');
console.log('2. Set AI_PROVIDER=groq in .env');
console.log('3. Set GROQ_API_KEY=your_key in .env');
console.log('4. Run: node agent/index.js your_file.js');
