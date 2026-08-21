import { marked } from 'marked';

document.addEventListener('DOMContentLoaded', () => {
  const searchForm = document.getElementById('searchForm');
  const topicInput = document.getElementById('topicInput');
  const submitBtn = document.getElementById('submitBtn');
  const loadingState = document.getElementById('loadingState');
  const errorState = document.getElementById('errorState');
  const resultsContainer = document.getElementById('resultsContainer');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  // Tab switching logic
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active from all
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      
      // Add active to clicked
      btn.classList.add('active');
      const target = document.getElementById(btn.dataset.tab);
      target.classList.add('active');
    });
  });

  searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const topic = topicInput.value.trim();
    if (!topic) return;

    // UI Updates: Loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Researching...</span>';
    loadingState.classList.remove('hidden');
    resultsContainer.classList.add('hidden');
    errorState.classList.add('hidden');

    try {
      const response = await fetch('http://localhost:8000/api/research', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ topic })
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success && result.data) {
        // Render content using marked
        document.getElementById('report').innerHTML = marked.parse(result.data.report || 'No report generated.');
        
        let sourcesContent = `### Search Results\n\n${result.data.search_results}\n\n`;
        sourcesContent += `### Scraped Content Preview\n\n${result.data.scraped_content.substring(0, 1500)}...`;
        document.getElementById('sources').innerHTML = marked.parse(sourcesContent);
        
        document.getElementById('feedback').innerHTML = marked.parse(result.data.feedback || 'No feedback.');

        // Show results
        loadingState.classList.add('hidden');
        resultsContainer.classList.remove('hidden');
        
        // Ensure first tab is active
        tabBtns[0].click();
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      errorState.textContent = `Error: ${error.message}. Is the FastAPI backend running on port 8000?`;
      errorState.classList.remove('hidden');
      loadingState.classList.add('hidden');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>Research</span>';
    }
  });
});
