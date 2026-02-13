// API Configuration
const API_BASE_URL = '/api';

// DOM Elements
const textInput = document.getElementById('textInput');
const analyzeBtn = document.getElementById('analyzeBtn');
const clearBtn = document.getElementById('clearBtn');
const results = document.getElementById('results');
const sentimentValue = document.getElementById('sentimentValue');
const polarityValue = document.getElementById('polarityValue');
const polarityIndicator = document.getElementById('polarityIndicator');
const subjectivityValue = document.getElementById('subjectivityValue');
const subjectivityLevel = document.getElementById('subjectivityLevel');

const batchInput = document.getElementById('batchInput');
const batchAnalyzeBtn = document.getElementById('batchAnalyzeBtn');
const batchResults = document.getElementById('batchResults');
const batchResultsList = document.getElementById('batchResultsList');

const loadStatsBtn = document.getElementById('loadStatsBtn');
const statistics = document.getElementById('statistics');
const totalAnalyses = document.getElementById('totalAnalyses');
const avgPolarity = document.getElementById('avgPolarity');
const avgSubjectivity = document.getElementById('avgSubjectivity');
const distributionChart = document.getElementById('distributionChart');

const loadHistoryBtn = document.getElementById('loadHistoryBtn');
const history = document.getElementById('history');
const historyList = document.getElementById('historyList');

const loadingSpinner = document.getElementById('loadingSpinner');

// Event Listeners
analyzeBtn.addEventListener('click', analyzeSentiment);
clearBtn.addEventListener('click', clearInput);
batchAnalyzeBtn.addEventListener('click', analyzeBatch);
loadStatsBtn.addEventListener('click', loadStatistics);
loadHistoryBtn.addEventListener('click', loadHistory);

// Allow Enter key to submit (with Shift+Enter for new line)
textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        analyzeSentiment();
    }
});

// Utility Functions
function showLoading() {
    loadingSpinner.classList.remove('hidden');
}

function hideLoading() {
    loadingSpinner.classList.add('hidden');
}

function showError(message) {
    alert(`Error: ${message}`);
}

// Single Text Analysis
async function analyzeSentiment() {
    const text = textInput.value.trim();
    
    if (!text) {
        showError('Please enter some text to analyze');
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/analyze`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text }),
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Analysis failed');
        }
        
        const data = await response.json();
        displayResults(data);
        
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

function displayResults(data) {
    // Show results section
    results.classList.remove('hidden');
    
    // Display sentiment with emoji
    sentimentValue.innerHTML = `${data.emoji} ${data.sentiment}`;
    sentimentValue.style.color = getSentimentColor(data.sentiment);
    
    // Display polarity
    polarityValue.textContent = data.polarity;
    polarityValue.style.color = getSentimentColor(data.sentiment);
    
    // Update polarity indicator position (scale -1 to 1 to 0% to 100%)
    const position = ((data.polarity + 1) / 2) * 100;
    polarityIndicator.style.left = `calc(${position}% - 8px)`;
    
    // Display subjectivity
    subjectivityValue.textContent = data.subjectivity;
    subjectivityLevel.textContent = data.subjectivity_level;
    
    // Scroll to results
    results.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function getSentimentColor(sentiment) {
    switch (sentiment) {
        case 'POSITIVE':
            return '#10b981';
        case 'NEGATIVE':
            return '#ef4444';
        default:
            return '#f59e0b';
    }
}

function clearInput() {
    textInput.value = '';
    results.classList.add('hidden');
    textInput.focus();
}

// Batch Analysis
async function analyzeBatch() {
    const text = batchInput.value.trim();
    
    if (!text) {
        showError('Please enter texts to analyze (one per line)');
        return;
    }
    
    const texts = text.split('\n').filter(line => line.trim());
    
    if (texts.length === 0) {
        showError('Please enter at least one text to analyze');
        return;
    }
    
    if (texts.length > 50) {
        showError('Maximum 50 texts allowed per batch');
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/batch`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ texts }),
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Batch analysis failed');
        }
        
        const data = await response.json();
        displayBatchResults(data.results);
        
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

function displayBatchResults(results) {
    batchResults.classList.remove('hidden');
    batchResultsList.innerHTML = '';
    
    results.forEach((result, index) => {
        const item = document.createElement('div');
        item.className = `batch-results-item ${result.sentiment.toLowerCase()}`;
        
        item.innerHTML = `
            <div class="batch-text">${index + 1}. ${escapeHtml(result.text)}</div>
            <div class="batch-details">
                <span>${result.emoji} ${result.sentiment}</span>
                <span>Polarity: ${result.polarity}</span>
                <span>Subjectivity: ${result.subjectivity}</span>
            </div>
        `;
        
        batchResultsList.appendChild(item);
    });
    
    batchResults.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Statistics
async function loadStatistics() {
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/stats`);
        
        if (!response.ok) {
            throw new Error('Failed to load statistics');
        }
        
        const data = await response.json();
        displayStatistics(data);
        
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

function displayStatistics(data) {
    statistics.classList.remove('hidden');
    
    totalAnalyses.textContent = data.total_analyses;
    avgPolarity.textContent = data.average_polarity;
    avgSubjectivity.textContent = data.average_subjectivity;
    
    // Display distribution chart
    distributionChart.innerHTML = '';
    
    if (data.total_analyses > 0) {
        const dist = data.sentiment_distribution;
        const maxValue = Math.max(dist.POSITIVE, dist.NEGATIVE, dist.NEUTRAL);
        
        ['POSITIVE', 'NEGATIVE', 'NEUTRAL'].forEach(sentiment => {
            const count = dist[sentiment] || 0;
            const percentage = maxValue > 0 ? (count / maxValue) * 100 : 0;
            
            const bar = document.createElement('div');
            bar.className = `chart-bar ${sentiment.toLowerCase()}`;
            bar.style.height = `${percentage}%`;
            bar.innerHTML = `
                <span>${count}</span>
                <div class="chart-label">${sentiment}</div>
            `;
            
            distributionChart.appendChild(bar);
        });
    } else {
        distributionChart.innerHTML = '<p style="color: #6b7280;">No data available yet. Start analyzing some text!</p>';
    }
    
    statistics.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// History
async function loadHistory() {
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/history?limit=20`);
        
        if (!response.ok) {
            throw new Error('Failed to load history');
        }
        
        const data = await response.json();
        displayHistory(data.history);
        
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

function displayHistory(historyData) {
    history.classList.remove('hidden');
    historyList.innerHTML = '';
    
    if (historyData.length === 0) {
        historyList.innerHTML = '<p style="color: #6b7280;">No history available yet.</p>';
        return;
    }
    
    historyData.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = `history-item ${item.sentiment.toLowerCase()}`;
        
        const timestamp = new Date(item.timestamp).toLocaleString();
        
        historyItem.innerHTML = `
            <div class="history-text">${escapeHtml(item.text)}</div>
            <div class="history-meta">
                <span>${item.emoji} ${item.sentiment}</span>
                <span>Polarity: ${item.polarity}</span>
                <span>Subjectivity: ${item.subjectivity}</span>
                <span class="history-time">${timestamp}</span>
            </div>
        `;
        
        historyList.appendChild(historyItem);
    });
    
    history.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Check API health on load
async function checkHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (response.ok) {
            console.log('✅ API is healthy');
        } else {
            console.warn('⚠️ API health check failed');
        }
    } catch (error) {
        console.error('❌ Cannot connect to API:', error);
    }
}

// Initialize
checkHealth();
