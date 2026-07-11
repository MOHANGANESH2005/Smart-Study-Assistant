const { GoogleGenerativeAI } = require('@google/generative-ai');

// Check if API key is present
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY') {
  console.warn('WARNING: GEMINI_API_KEY is not set or has the placeholder value in .env file.');
}

const genAI = new GoogleGenerativeAI(apiKey || '');

/**
 * Utility function to clean markdown JSON wrapper from Gemini response
 * @param {string} text 
 * @returns {object} parsed JSON
 */
const parseGeminiJSON = (text) => {
  try {
    let cleanText = text.trim();
    // Remove markdown code block wrappers if present
    if (cleanText.startsWith('```')) {
      cleanText = cleanText.replace(/^```json\s*/i, '');
      cleanText = cleanText.replace(/```$/, '');
    }
    cleanText = cleanText.trim();
    return JSON.parse(cleanText);
  } catch (error) {
    console.error('Failed to parse Gemini response as JSON. Raw response:', text);
    throw new Error('Invalid JSON format returned by AI: ' + error.message);
  }
};

/**
 * Calls Gemini model to generate content
 * @param {string} prompt 
 * @param {boolean} isJson 
 * @returns {Promise<string|object>}
 */
const callGemini = async (prompt, isJson = false) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    // Set response schema configuration if JSON is expected (supported in newer SDKs)
    const options = isJson ? { responseMimeType: 'application/json' } : {};
    
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: options
    });
    
    const responseText = result.response.text();
    if (isJson) {
      return parseGeminiJSON(responseText);
    }
    return responseText;
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw new Error(`Gemini API Error: ${error.message}`);
  }
};

module.exports = {
  genAI,
  callGemini,
  parseGeminiJSON
};
