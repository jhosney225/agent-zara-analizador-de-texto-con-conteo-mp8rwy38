
```javascript
const Anthropic = require('@anthropic-ai/sdk');
const readline = require('readline');

const client = new Anthropic();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function countWords(text) {
  const words = text.trim().split(/\s+/).filter(word => word.length > 0);
  return words.length;
}

function getWordFrequency(text) {
  const words = text.toLowerCase().split(/\s+/).filter(word => word.length > 0);
  const frequency = {};
  
  for (const word of words) {
    const cleanWord = word.replace(/[^\w]/g, '');
    if (cleanWord.length > 0) {
      frequency[cleanWord] = (frequency[cleanWord] || 0) + 1;
    }
  }
  
  return frequency;
}

function getTopWords(frequency, limit = 10) {
  return Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}

function getTextStatistics(text) {
  const words = text.trim().split(/\s+/).filter(word => word.length > 0);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 0);
  const characters = text.length;
  const charactersWithoutSpaces = text.replace(/\s/g, '').length;
  
  const avgWordsPerSentence = sentences.length > 0 ? (words.length / sentences.length).toFixed(2) : 0;
  const avgCharsPerWord = words.length > 0 ? (charactersWithoutSpaces / words.length).toFixed(2) : 0;
  
  return {
    totalWords: words.length,
    totalSentences: sentences.length,
    totalParagraphs: paragraphs.length,
    totalCharacters: characters,
    charactersWithoutSpaces: charactersWithoutSpaces,
    averageWordsPerSentence: parseFloat(avgWordsPerSentence),
    averageCharactersPerWord: parseFloat(avgCharsPerWord)
  };
}

async function analyzeTextWithClaude(text, statistics) {
  const prompt = `Analiza el siguiente texto y proporciona insights sobre su contenido, tono y características principales.

Texto:
"${text}"

Estadísticas del texto:
- Palabras totales: ${statistics.totalWords}
- Oraciones: ${statistics.totalSentences}
- Párrafos: ${statistics.totalParagraphs}
- Caracteres: ${statistics.totalCharacters}
- Promedio de palabras por oración: ${statistics.averageWordsPerSentence}
- Promedio de caracteres por palabra: ${statistics.averageCharactersPerWord}

Por favor, proporciona:
1. Un análisis del tono y estilo del texto
2. Los temas principales identificados
3. Recomendaciones de mejora (si aplica)
4. Nivel de complejidad del texto

Sé conciso pero informativo.`;

  try {
    const message = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    });
    
    return message.content[0].type === 'text' ? message.content[0].text : '';
  } catch (error) {
    console.error('Error al llamar a Claude:', error.message);
    return 'No se pudo obtener el análisis de Claude en este momento.';
  }
}

function displayStatistics(text) {
  console.log('\n' + '='.repeat(60));
  console.log('ANALIZADOR DE TEXTO - RESULTADOS');
  console.log('='.repeat(60));
  
  const stats = getTextStatistics(text);
  console.log('\n📊 ESTADÍSTICAS GENERALES:');
  console.log(`   - Palabras totales: ${stats.totalWords}`);
  console.log(`   - Oraciones: ${stats.totalSentences}`);
  console.log(`   - Párrafos: ${stats.totalParagraphs}`);
  console.log(`   - Caracteres totales: ${stats.totalCharacters}`);
  console.log(`   - Caracteres (sin espacios): ${stats.charactersWithoutSpaces}`);
  console.log(`   - Promedio palabras/oración: ${stats.averageWordsPerSentence}`);
  console.log(`   - Promedio caracteres/palabra: ${stats.averageCharactersPerWord}`);
  
  const frequency = getWordFrequency(text);
  const topWords = getTopWords(frequency, 10);
  
  console.log('\n🔤 PALABRAS MÁS FRECUENTES:');
  topWords.forEach((item, index) => {
    console.log(`   ${index + 1}. "${item.word}" - ${item.count} veces`);
  });
  
  return stats;
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║     ANALIZADOR DE TEXTO CON IA (Claude 3.5 Sonnet)    ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  
  const sampleTexts = [
    `La inteligencia artificial está revolucionando el mundo. Las máquinas inteligentes pueden analizar grandes volúmenes de