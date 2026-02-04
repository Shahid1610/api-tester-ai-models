const form = document.getElementById('testForm');
const resultDiv = document.getElementById('result');
const testButton = document.getElementById('testButton');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const provider = document.getElementById('provider').value;
    const apiKey = document.getElementById('apiKey').value;
    const model = document.getElementById('model').value.trim();

    // Show loading state
    resultDiv.classList.remove('hidden', 'success', 'error');
    resultDiv.classList.add('loading');
    resultDiv.innerHTML = '<strong>⏳ Testing API Key...</strong><p>Please wait while we verify your API key.</p>';
    testButton.disabled = true;

    try {
        // Validate inputs before sending
        if (!provider) {
            resultDiv.classList.remove('loading', 'hidden');
            resultDiv.classList.add('error');
            resultDiv.innerHTML = `
                <strong>❌ Validation Error</strong>
                <p>Please select a provider</p>
            `;
            testButton.disabled = false;
            return;
        }

        if (!apiKey || apiKey.trim() === '') {
            resultDiv.classList.remove('loading', 'hidden');
            resultDiv.classList.add('error');
            resultDiv.innerHTML = `
                <strong>❌ Validation Error</strong>
                <p>Please enter an API key</p>
            `;
            testButton.disabled = false;
            return;
        }

        const requestBody = {
            provider,
            apiKey: apiKey.trim()
        };

        // Only include model if it's provided
        if (model) {
            requestBody.model = model;
        }

        const response = await fetch('/api/test-key', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        // Check if response is ok before parsing JSON
        let data;
        try {
            data = await response.json();
        } catch (parseError) {
            throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }

        // Show result
        resultDiv.classList.remove('loading', 'hidden');

        if (!response.ok && !data.success) {
            // Handle HTTP errors
            resultDiv.classList.add('error');
            resultDiv.innerHTML = `
                <strong>❌ Error (${response.status})</strong>
                <p>${data.error || `Server returned ${response.status} ${response.statusText}`}</p>
            `;
        } else if (data.success) {
            resultDiv.classList.add('success');
            const modelInfo = data.model ? `<p style="margin-top: 5px; font-size: 12px; color: #0c5460;">Model used: <strong>${data.model}</strong></p>` : '';
            resultDiv.innerHTML = `
                <strong>✅ Success!</strong>
                <p>${data.message}</p>
                <p style="margin-top: 10px; font-style: italic;">Response: "${data.response}"</p>
                ${modelInfo}
            `;
        } else {
            resultDiv.classList.add('error');
            resultDiv.innerHTML = `
                <strong>❌ Failed</strong>
                <p>${data.error || 'Unknown error occurred'}</p>
            `;
        }
    } catch (error) {
        resultDiv.classList.remove('loading', 'hidden');
        resultDiv.classList.add('error');
        resultDiv.innerHTML = `
            <strong>❌ Error</strong>
            <p>Failed to connect to server: ${error.message}</p>
        `;
    } finally {
        testButton.disabled = false;
    }
});

function toggleVisibility() {
    const apiKeyInput = document.getElementById('apiKey');
    const toggleButton = document.querySelector('.toggle-visibility');

    if (apiKeyInput.type === 'password') {
        apiKeyInput.type = 'text';
        toggleButton.textContent = '🙈';
    } else {
        apiKeyInput.type = 'password';
        toggleButton.textContent = '👁️';
    }
}
