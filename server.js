const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Test endpoint for AI model API keys
app.post('/api/test-key', async (req, res) => {
  const { provider, apiKey, model } = req.body;

  // Better validation with specific error messages
  if (!provider) {
    return res.status(400).json({
      success: false,
      error: 'Please select a provider'
    });
  }

  if (!apiKey || apiKey.trim() === '') {
    return res.status(400).json({
      success: false,
      error: 'Please enter an API key'
    });
  }

  // Trim and normalize provider name
  const normalizedProvider = provider.trim().toLowerCase();

  try {
    let result;

    switch (normalizedProvider) {
      case 'openai':
        result = await testOpenAI(apiKey, model);
        break;
      case 'anthropic':
        result = await testAnthropic(apiKey, model);
        break;
      case 'google':
        result = await testGoogle(apiKey, model);
        break;
      case 'mistral':
        result = await testMistral(apiKey, model);
        break;
      case 'openrouter':
        result = await testOpenRouter(apiKey, model);
        break;
      default:
        return res.status(400).json({
          success: false,
          error: `Unsupported provider: "${provider}". Supported providers: openai, anthropic, google, mistral, openrouter`
        });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to test API key'
    });
  }
});

// Test OpenAI API key
async function testOpenAI(apiKey, model = 'gpt-3.5-turbo') {
  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: model,
        messages: [{ role: 'user', content: 'Say "API key is working!"' }],
        max_tokens: 10
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    return {
      success: true,
      message: 'API key is valid!',
      response: response.data.choices[0]?.message?.content || 'Success',
      model: response.data.model || model
    };
  } catch (error) {
    if (error.response?.status === 401) {
      return { success: false, error: 'Invalid API key' };
    } else if (error.response?.status === 429) {
      return { success: false, error: 'Rate limit exceeded' };
    } else {
      return { success: false, error: error.response?.data?.error?.message || error.message };
    }
  }
}

// Test Anthropic API key
async function testAnthropic(apiKey, model = 'claude-3-haiku-20240307') {
  try {
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: model,
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Say "API key is working!"' }]
      },
      {
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    return {
      success: true,
      message: 'API key is valid!',
      response: response.data.content[0]?.text || 'Success',
      model: response.data.model || model
    };
  } catch (error) {
    if (error.response?.status === 401) {
      return { success: false, error: 'Invalid API key' };
    } else if (error.response?.status === 429) {
      return { success: false, error: 'Rate limit exceeded' };
    } else {
      return { success: false, error: error.response?.data?.error?.message || error.message };
    }
  }
}

// Test Google Gemini API key
async function testGoogle(apiKey, model = 'gemini-pro') {
  try {
    const modelName = model || 'gemini-pro';
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
      {
        contents: [{
          parts: [{ text: 'Say "API key is working!"' }]
        }]
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    return {
      success: true,
      message: 'API key is valid!',
      response: response.data.candidates[0]?.content?.parts[0]?.text || 'Success',
      model: modelName
    };
  } catch (error) {
    if (error.response?.status === 400 || error.response?.status === 401) {
      return { success: false, error: 'Invalid API key or model name' };
    } else if (error.response?.status === 429) {
      return { success: false, error: 'Rate limit exceeded' };
    } else {
      return { success: false, error: error.response?.data?.error?.message || error.message };
    }
  }
}

// Test OpenRouter API key (unified API for many models)
async function testOpenRouter(apiKey, model = 'openai/gpt-3.5-turbo') {
  try {
    const modelName = model || 'openai/gpt-3.5-turbo';
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: modelName,
        messages: [{ role: 'user', content: 'Say "API key is working!"' }],
        max_tokens: 10
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    return {
      success: true,
      message: 'API key is valid!',
      response: response.data.choices[0]?.message?.content || 'Success',
      model: response.data.model || modelName
    };
  } catch (error) {
    if (error.response?.status === 401) {
      return { success: false, error: 'Invalid API key' };
    } else if (error.response?.status === 429) {
      return { success: false, error: 'Rate limit exceeded' };
    } else {
      return { success: false, error: error.response?.data?.error?.message || error.message };
    }
  }
}

// Test Mistral API key
async function testMistral(apiKey, model = 'mistral-tiny') {
  try {
    const response = await axios.post(
      'https://api.mistral.ai/v1/chat/completions',
      {
        model: model,
        messages: [{ role: 'user', content: 'Say "API key is working!"' }],
        max_tokens: 10
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    return {
      success: true,
      message: 'API key is valid!',
      response: response.data.choices[0]?.message?.content || 'Success',
      model: response.data.model || model
    };
  } catch (error) {
    if (error.response?.status === 401) {
      return { success: false, error: 'Invalid API key' };
    } else if (error.response?.status === 429) {
      return { success: false, error: 'Rate limit exceeded' };
    } else {
      return { success: false, error: error.response?.data?.error?.message || error.message };
    }
  }
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
