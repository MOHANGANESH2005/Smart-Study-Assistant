const fs = require('fs');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Extracts raw text content from PDF, DOCX, or TXT file
 * @param {string} filePath - Absolute path to the file
 * @param {string} fileType - One of 'pdf', 'docx', 'txt'
 * @returns {Promise<string>} - Extracted text
 */
const extractText = async (filePath, fileType) => {
  if (!fs.existsSync(filePath)) {
    throw new Error('File does not exist: ' + filePath);
  }

  try {
    switch (fileType.toLowerCase()) {
      case 'pdf': {
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdf(dataBuffer);
        return data.text || '';
      }
      
      case 'docx': {
        const result = await mammoth.extractRawText({ path: filePath });
        return result.value || '';
      }
      
      case 'txt': {
        return fs.readFileSync(filePath, 'utf-8');
      }
      
      default:
        throw new Error('Unsupported file type: ' + fileType);
    }
  } catch (error) {
    console.error(`Error extracting text from ${fileType}:`, error);
    throw new Error(`Failed to extract text from file: ${error.message}`);
  }
};

module.exports = { extractText };
