const GITHUB_USERNAME = 'ZeryxMCGG';
const API_BASE = 'https://api.github.com';

// Translation dictionary
const translations = {
    'en': {
        'projects_heading': 'My Projects',
        'loading_message': 'Loading projects...',
        'project_link': 'View Repository',
        'no_projects': 'No public repositories found.',
        'follow_heading': 'Follow Me',
        'follow_text': 'Check out my work on GitHub!',
        'site_footer': '© 2026 Zeryx.'
    },
    'tr': {
        'projects_heading': 'Projelerim',
        'loading_message': 'Projeler yükleniyor...',
        'project_link': 'Depoyu Gör',
        'no_projects': 'Herkese açık depo bulunamadı.',
        'follow_heading': 'Beni Takip Et',
        'follow_text': 'GitHub\'da çalışmalarımı inceleyin!',
        'site_footer': '© 2026 Zeryx.'
    }
};

let currentLang = 'en';

// --- Language Switching Logic ---
function setLanguage(lang) {
    currentLang = lang;
    const dict = translations[lang];

    // Update elements
    document.getElementById('projects-heading').textContent = dict['projects_heading'];
    document.getElementById('loading-message').textContent = dict['loading_message'];
    document.getElementById('profile-heading').textContent = dict['follow_heading'];
    document.getElementById('profile-text').textContent = dict['follow_text'];
    document.querySelector('footer').textContent = dict['site_footer'];

    // Update language button styles (optional, for better UI)
    document.getElementById('lang-en').style.fontWeight = lang === 'en' ? 'bold' : 'normal';
    document.getElementById('lang-tr').style.fontWeight = lang === 'tr' ? 'bold' : 'normal';

    // Re-fetch projects in case the API call was pending or needed a refresh
    fetchProjects();
}

// Attach event listeners for language buttons
document.getElementById('lang-en').addEventListener('click', () => setLanguage('en'));
document.getElementById('lang-tr').addEventListener('click', () => setLanguage('tr'));

// --- GitHub API Logic ---
async function fetchProjects() {
    const projectListDiv = document.getElementById('project-list');
    const loadingMessage = document.getElementById('loading-message');
    
    projectListDiv.innerHTML = '';
    loadingMessage.style.display = 'block';

    try {
        // 1. Fetch all public repositories
        const reposResponse = await fetch(`${API_BASE}/users/${GITHUB_USERNAME}/repos?type=public&sort=updated&per_page=100`);
        const repos = await reposResponse.json();

        if (repos.length === 0) {
            loadingMessage.style.display = 'none';
            projectListDiv.innerHTML = `<p>${translations[currentLang].no_projects}</p>`;
            return;
        }

        // 2. Process and display repositories
        const projectCards = repos.map(repo => {
            // Check if GitHub Pages is configured for this repo
            let pagesUrl = null;
            if (repo.homepage) {
                pagesUrl = repo.homepage; // GitHub Pages often uses homepage
            } else if (repo.has_pages) {
                // More specific check for pages URL if the field is available
                pagesUrl = repo.homepage || `https://pages.github.com/${GITHUB_USERNAME}/${repo.name}`;
            }
            
            const card = document.createElement('div');
            card.classList.add('project-card');
            
            const linkText = translations[currentLang].project_link;
            let linkHtml = `<a href="${repo.html_url}" target="_blank">${repo.name}</a>`;
            
            if (pagesUrl) {
                 // If pages URL exists, we can highlight it or link to it separately
                const pagesLink = pagesUrl.startsWith('http') ? `<a href="${pagesUrl}" target="_blank"> (Live Demo)</a>` : `(Pages setup)`;
                card.innerHTML = `<h3>${repo.name}</h3><p>Description: ${repo.description || 'No description provided.'}</p><p>${linkHtml}${pagesLink}</p>`;
            } else {
                card.innerHTML = `<h3>${repo.name}</h3><p>Description: ${repo.description || 'No description provided.'}</p><p>${linkHtml}</p>`;
            }

            return card;
        });

        projectCards.forEach(card => projectListDiv.appendChild(card));
        loadingMessage.style.display = 'none';

    } catch (error) {
        console.error("Error fetching GitHub data:", error);
        loadingMessage.style.display = 'none';
        projectListDiv.innerHTML = `<p class="error">Error loading projects. Please try again later.</p>`;
    }
}


// Initialize the site
document.addEventListener('DOMContentLoaded', () => {
    // Set initial language to English
    setLanguage('en'); 
    // fetchProjects is called inside setLanguage
});
