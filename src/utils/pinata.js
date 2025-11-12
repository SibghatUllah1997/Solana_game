const PinataSDK = require('@pinata/sdk');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

// Pinata configuration
const PINATA_API_KEY = process.env.PINATA_API_KEY || '343e6a64532fcdec50a1';
const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY || ''; // Add to .env if needed

// Handle PINATA_GATEWAY - can be just domain or full URL
let PINATA_GATEWAY = process.env.PINATA_GATEWAY || 'orange-remarkable-worm-559.mypinata.cloud';
if (!PINATA_GATEWAY.startsWith('http')) {
  // If just domain provided, construct full URL
  PINATA_GATEWAY = `https://${PINATA_GATEWAY}/ipfs/`;
} else if (!PINATA_GATEWAY.endsWith('/ipfs/')) {
  // If full URL but missing /ipfs/ path, add it
  PINATA_GATEWAY = PINATA_GATEWAY.endsWith('/') ? `${PINATA_GATEWAY}ipfs/` : `${PINATA_GATEWAY}/ipfs/`;
}

// Initialize Pinata SDK
// @pinata/sdk v2.0.0+ uses object-based initialization
let pinata;
try {
  if (!PINATA_API_KEY || PINATA_API_KEY.trim() === '') {
    throw new Error('PINATA_API_KEY is required in .env file');
  }

  if (PINATA_SECRET_KEY && PINATA_SECRET_KEY.trim() !== '') {
    // Use API key + secret (recommended for v2.x)
    pinata = new PinataSDK({
      pinataApiKey: PINATA_API_KEY,
      pinataSecretApiKey: PINATA_SECRET_KEY,
    });
    console.log('✅ Pinata SDK initialized successfully with API key and secret');
    console.log('   API Key:', PINATA_API_KEY.substring(0, 8) + '...');
  } else {
    // Use just API key (if secret is not provided)
    pinata = new PinataSDK({
      pinataApiKey: PINATA_API_KEY,
    });
    console.log('✅ Pinata SDK initialized successfully with API key only');
    console.warn('⚠️  PINATA_SECRET_KEY not provided. Some features may not work correctly.');
  }

  // Test credentials asynchronously (don't block startup)
  (async () => {
    try {
      await pinata.testAuthentication();
      console.log('✅ Pinata credentials validated successfully');
    } catch (authError) {
      console.error('❌ Pinata authentication test failed:', authError.message);
      console.error('   Please verify your PINATA_API_KEY and PINATA_SECRET_KEY in .env file');
      console.error('   Error details:', authError.response?.data || authError);
    }
  })();
} catch (error) {
  console.error('❌ Failed to initialize Pinata SDK:', error.message);
  console.error('PINATA_API_KEY:', PINATA_API_KEY ? `Set (${PINATA_API_KEY.substring(0, 8)}...)` : 'Missing');
  console.error('PINATA_SECRET_KEY:', PINATA_SECRET_KEY ? 'Set' : 'Missing');
  throw new Error('Unable to initialize Pinata SDK. Please check your credentials in .env file.');
}

/**
 * Upload a file buffer to Pinata IPFS
 * @param {Buffer} fileBuffer - File buffer to upload
 * @param {string} fileName - Name of the file
 * @param {object} metadata - Optional metadata
 * @returns {Promise<string>} IPFS hash
 */
async function uploadToPinata(fileBuffer, fileName, metadata = {}) {
  try {
    if (!pinata) {
      throw new Error('Pinata SDK not initialized. Check your PINATA_API_KEY and PINATA_SECRET_KEY in .env file.');
    }
    
    const readableStream = require('stream').Readable.from(fileBuffer);
    
    const options = {
      pinataMetadata: {
        name: fileName,
        ...metadata,
      },
      pinataOptions: {
        cidVersion: 0,
      },
    };

    const result = await pinata.pinFileToIPFS(readableStream, options);
    // Returns { IpfsHash: string, PinSize: number, Timestamp: string }
    if (!result || !result.IpfsHash) {
      throw new Error('Pinata upload failed: No IPFS hash returned');
    }
    return result.IpfsHash;
  } catch (error) {
    console.error('Error uploading to Pinata:', error);
    
    // Extract detailed error information
    let errorMessage = error.message || 'Unknown error';
    const errorDetails = error.response?.data || error.response || error;
    
    if (errorDetails?.reason === 'INVALID_API_KEYS') {
      errorMessage = `Invalid Pinata API credentials. Please check your PINATA_API_KEY and PINATA_SECRET_KEY in .env file. Details: ${errorDetails.details || 'API key not found'}`;
    } else if (errorDetails?.reason === 'NO_SCOPES_FOUND') {
      errorMessage = `Pinata API key missing required scopes. Please ensure your API key has 'pinFileToIPFS' and 'pinJSONToIPFS' permissions enabled in your Pinata account settings. Details: ${errorDetails.details || 'Required scopes not found'}`;
    } else if (errorDetails?.reason) {
      errorMessage = `Pinata error: ${errorDetails.reason} - ${errorDetails.details || errorMessage}`;
    }
    
    console.error('Error details:', {
      message: errorMessage,
      reason: errorDetails?.reason,
      details: errorDetails?.details,
      fullError: errorDetails,
    });
    
    throw new Error(errorMessage);
  }
}

/**
 * Upload JSON metadata to Pinata IPFS
 * @param {object} jsonData - JSON object to upload
 * @param {string} name - Name for the metadata
 * @returns {Promise<string>} IPFS hash
 */
async function uploadJSONToPinata(jsonData, name = 'metadata') {
  try {
    if (!pinata) {
      throw new Error('Pinata SDK not initialized. Check your PINATA_API_KEY and PINATA_SECRET_KEY in .env file.');
    }
    
    const options = {
      pinataMetadata: {
        name: `${name}-${Date.now()}`,
      },
      pinataOptions: {
        cidVersion: 0,
      },
    };

    const result = await pinata.pinJSONToIPFS(jsonData, options);
    // Returns { IpfsHash: string, PinSize: number, Timestamp: string }
    if (!result || !result.IpfsHash) {
      throw new Error('Pinata JSON upload failed: No IPFS hash returned');
    }
    return result.IpfsHash;
  } catch (error) {
    console.error('Error uploading JSON to Pinata:', error);
    
    // Extract detailed error information
    let errorMessage = error.message || 'Unknown error';
    const errorDetails = error.response?.data || error.response || error;
    
    if (errorDetails?.reason === 'INVALID_API_KEYS') {
      errorMessage = `Invalid Pinata API credentials. Please check your PINATA_API_KEY and PINATA_SECRET_KEY in .env file. Details: ${errorDetails.details || 'API key not found'}`;
    } else if (errorDetails?.reason === 'NO_SCOPES_FOUND') {
      errorMessage = `Pinata API key missing required scopes. Please ensure your API key has 'pinFileToIPFS' and 'pinJSONToIPFS' permissions enabled in your Pinata account settings. Details: ${errorDetails.details || 'Required scopes not found'}`;
    } else if (errorDetails?.reason) {
      errorMessage = `Pinata error: ${errorDetails.reason} - ${errorDetails.details || errorMessage}`;
    }
    
    console.error('Error details:', {
      message: errorMessage,
      reason: errorDetails?.reason,
      details: errorDetails?.details,
      fullError: errorDetails,
    });
    
    throw new Error(errorMessage);
  }
}

/**
 * Upload a file from path to Pinata IPFS
 * @param {string} filePath - Path to the file
 * @param {object} metadata - Optional metadata
 * @returns {Promise<string>} IPFS hash
 */
async function uploadFileFromPath(filePath, metadata = {}) {
  try {
    const fileBuffer = fs.readFileSync(filePath);
    const fileName = path.basename(filePath);
    return await uploadToPinata(fileBuffer, fileName, metadata);
  } catch (error) {
    console.error('Error uploading file from path:', error);
    throw error;
  }
}

/**
 * Get IPFS URL from hash
 * @param {string} ipfsHash - IPFS hash
 * @returns {string} Full IPFS URL
 */
function getIPFSUrl(ipfsHash) {
  return `${PINATA_GATEWAY}${ipfsHash}`;
}

module.exports = {
  uploadToPinata,
  uploadJSONToPinata,
  uploadFileFromPath,
  getIPFSUrl,
  PINATA_GATEWAY,
};

