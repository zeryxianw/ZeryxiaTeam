const GITHUB_USER_PROJECTS = 'ZeryxMCGG'; // Proje verisi çeken hesap
const GITHUB_USER_MAIN = 'Zeryxianw'; // Ana sosyal hesap
const API_BASE = 'https://api.github.com';

// Translation dictionary
const translations = {
    'en': {
        'site_name': 'ZeryxiaTeam',
        'projects_heading': 'My Projects',
        'loading_message': 'Loading projects...',
        'project_link': 'View Repository',
        'no_projects': 'No public repositories found.',
        'api_error': 'Error loading projects. Please check the console for details or try again later. (Rate Limit/Connection Issue?)',
        'profile_heading': 'Connect With Me',
        'profile_text_mcgg': 'Find all my projects and repositories here:',
        'profile_text_nw': 'Follow my main activities and updates:',
        'site_footer': '© 2026 ZeryxiaTeam.'
    },
    'tr': {
        'site_name': 'ZeryxiaTeam',
        'projects_heading': 'Projelerim',
        'loading_message': 'Projeler yükleniyor...',
        'project_link': 'Depoyu Gör',
        'no_projects': 'Herkese açık depo bulunamadı.',
        'api_error': 'Projeler yüklenirken hata oluştu. Lütfen konsolu kontrol edin veya daha sonra tekrar deneyin. (Hız Limiti/Bağlantı Sorunu?)',
        'profile_heading': 'Benimle İletişime Geçin',
        'profile_text_mcgg': 'Tüm projelerimi ve depolarımı buradan takip edin:',
        'profile_text_nw': 'Ana faaliyetlerimi ve güncellemelerimi takip edin:',
        'site_footer': '© 2026 ZeryxiaTeam.'
    }
};

let currentLang = 'en';

// --- Language Switching Logic ---
function setLanguage(lang) {
    currentLang = lang;
    const dict = translations[lang];

    // Update elements
    document.getElementById('site-title').textContent = dict['site_name'];
    document.getElementById('projects-heading').textContent = dict['projects_heading'];
    document.getElementById('profile-heading').textContent = dict['profile_heading'];
    document.getElementById('site-footer-text').textContent = dict['site_footer'];

    // Update profile texts
    document.getElementById('profile-links').innerHTML = `
        <p class="mcgg-info">${dict['profile_text_mcgg']} <a href="https://github.com/${GITHUB_USER_PROJECTS}" target="_blank">${GITHUB_USER_PROJECTS}</a></p>
        <p class="nw-info">${dict['profile_text_nw']} <a href="https://github.com/${GITHUB_USER_MAIN}" target="_blank">${GITHUB_USER_MAIN}</a></p>
    `;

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
        // Fetch all public repositories for the designated projects user
        const reposResponse = await fetch(`${API_BASE}/users/${GITHUB_USER_PROJECTS}/repos?type=public&sort=updated&per_page=100`);
        
        // Kontrol: API'den hata kodu gelip gelmediğini kontrol et
        if (!reposResponse.ok) {
            throw new Error(`HTTP Error! Status: ${reposResponse.status}. Check API rate limits.`);
        }

        const repos = await reposResponse.json();

        if (repos.length === 0) {
            loadingMessage.style.display = 'none';
            projectListDiv.innerHTML = `<p>${translations[currentLang].no_projects}</p>`;
            return;
        }

        // Process and display repositories
        const projectCards = repos.map(repo => {
            // Check for GitHub Pages
            let pagesUrl = null;
            if (repo.homepage) {
                pagesUrl = repo.homepage;
            } else if (repo.has_pages) {
                pagesUrl = repo.homepage || `https://pages.github.com/${GITHUB_USER_PROJECTS}/${repo.name}`;
            }
            
            const card = document.createElement('div');
            card.classList.add('project-card');
            
            const linkText = translations[currentLang].project_link;
            let linkHtml = `<a href="${repo.html_url}" target="_blank">${repo.name}</a>`;
            
            let extraInfo = '';
            if (pagesUrl) {
                // If pages URL exists, add a live demo link
                extraInfo = `<a href="${pagesUrl}" target="_blank" class="live-link"> (Live Demo)</a>`;
            }
            
            card.innerHTML = `
                <h3>${repo.name}</h3>
                <p>${repo.description || 'No description provided.'}</p>
                <p>${linkHtml}${extraInfo}</p>
            `;

            return card;
        });

        projectCards.forEach(card => projectListDiv.appendChild(card));
        loadingMessage.style.display = 'none';

    } catch (error) {
        console.error("Fetch Error Details:", error);
        loadingMessage.style.display = 'none';
        // Hata mesajını sayfada göster
        projectListDiv.innerHTML = `<p class="error">${translations[currentLang].api_error}</p>`;
    }
}


// Initialize the site
document.addEventListener('DOMContentLoaded', () => {
    // Set initial language to English
    setLanguage('en'); 
});