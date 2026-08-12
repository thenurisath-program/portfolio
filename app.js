// Wait for DOM
document.addEventListener('DOMContentLoaded', () => {
  const projectsGrid = document.getElementById('projectsGrid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectModal = document.getElementById('projectModal');
  const modalContent = document.getElementById('modalContent');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const searchInput = document.getElementById('searchInput');

  let currentCategory = 'all';
  let searchQuery = '';

  // Render Project Cards
  function renderProjects() {
    projectsGrid.innerHTML = '';

    const filteredProjects = PROJECTS_DATA.filter(project => {
      const matchesCategory = currentCategory === 'all' || project.category === currentCategory;
      const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            project.overview.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            project.tagline.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    if (filteredProjects.length === 0) {
      projectsGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px; color: var(--text-muted);">
          <h3>No projects matching filter</h3>
          <p>Try selecting another category or clearing search query.</p>
        </div>
      `;
      return;
    }

    filteredProjects.forEach(project => {
      const card = document.createElement('div');
      card.className = 'project-card';
      card.innerHTML = `
        <div class="project-thumbnail">
          <img src="${project.coverImage}" alt="${project.title}" loading="lazy" />
          <div class="project-overlay">
            <span class="project-category-tag">${project.categoryLabel}</span>
          </div>
        </div>
        <div class="project-body">
          <h3>${project.title}</h3>
          <p>${project.tagline}</p>
          
          <div style="margin-bottom: 20px;">
            <ul style="padding-left: 18px; color: var(--text-secondary); font-size: 0.88rem; line-height: 1.6;">
              ${project.bullets.slice(0, 2).map(b => `<li>${b}</li>`).join('')}
            </ul>
          </div>

          <div class="project-stats-pills">
            ${project.toolsUsed.map(t => `<span class="stat-pill">${t}</span>`).join('')}
          </div>

          <div class="project-footer">
            ${project.isGitHubProject ? `
              <span class="btn-icon-link" style="color: var(--cyan-accent);">
                💻 GitHub React Project
              </span>
            ` : `
              <div style="display: flex; flex-direction: column; gap: 4px;">
                ${project.figmaLinks.map((link, i) => `
                  <a href="${link.url}" target="_blank" rel="noopener noreferrer" class="btn-icon-link" style="font-size: 0.8rem;" onclick="event.stopPropagation();">
                    ↗ ${link.title}
                  </a>
                `).join('')}
              </div>
            `}
            <button class="btn-primary view-case-study-btn" style="padding: 8px 18px; font-size: 0.85rem;" data-id="${project.id}">
              ${project.isGitHubProject ? 'Front-End Screens & Code' : 'Figma Prototypes & Details'}
            </button>
          </div>
        </div>
      `;

      card.querySelector('.view-case-study-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        openProjectModal(project.id);
      });

      card.addEventListener('click', () => {
        openProjectModal(project.id);
      });

      projectsGrid.appendChild(card);
    });
  }

  // Filter Buttons Click
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.category;
      renderProjects();
    });
  });

  // Search Input Listener
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProjects();
    });
  }

  // Open Project Modal
  function openProjectModal(id) {
    const project = PROJECTS_DATA.find(p => p.id === id);
    if (!project) return;

    let viewerHTML = '';

    if (project.isGitHubProject) {
      // Render Front-End Screens Gallery for MediFind SL
      viewerHTML = `
        <div style="margin-bottom: 30px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
            <h4 style="font-size: 1rem; font-weight: 700; color: var(--cyan-accent);">MediFind SL — Front-End Interface Screens (React + Tailwind CSS)</h4>
            <span class="badge" style="border-color: rgba(0,245,160,0.3); color: #00F5A0; background: rgba(0,245,160,0.1);">
              GitHub Front-End Project
            </span>
          </div>
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
            ${project.frontendScreens.map(screen => `
              <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 12px; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'">
                <img src="${screen.file}" alt="${screen.title}" style="width: 100%; border-radius: 8px; margin-bottom: 8px; border: 1px solid rgba(255,255,255,0.1);" />
                <span style="font-size: 0.82rem; font-weight: 600; color: var(--text-primary); display: block;">${screen.title}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      // Render Figma Live Prototype Embed & Links
      viewerHTML = `
        <div style="margin-bottom: 30px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 10px;">
            <h4 style="font-size: 0.95rem; font-weight: 700; color: var(--figma-violet);">Live Figma Prototype Canvas</h4>
            <div style="display: flex; gap: 12px; flex-wrap: wrap;">
              ${project.figmaLinks.map(link => `
                <a href="${link.url}" target="_blank" rel="noopener noreferrer" class="btn-icon-link" style="font-size: 0.85rem;">
                  ↗ ${link.title}
                </a>
              `).join('')}
            </div>
          </div>
          <div class="figma-embed-container">
            <iframe 
              src="${project.embedUrl}" 
              allowfullscreen 
              title="Figma Live Canvas Embed for ${project.title}">
            </iframe>
          </div>
        </div>
      `;
    }

    modalContent.innerHTML = `
      <div style="margin-bottom: 24px;">
        <span class="badge" style="margin-bottom: 12px;">
          <span class="badge-dot"></span>
          ${project.categoryLabel}
        </span>
        <h2 style="font-size: 2rem; font-weight: 800; line-height: 1.2; margin-bottom: 10px;">${project.title}</h2>
        <p style="color: var(--text-secondary); font-size: 1.05rem;">${project.tagline}</p>
      </div>

      ${viewerHTML}

      <!-- Project Overview & Details -->
      <div style="grid-template-columns: 2fr 1fr; display: grid; gap: 32px; margin-bottom: 36px;">
        <div>
          <h3 style="font-size: 1.25rem; margin-bottom: 12px; font-weight: 700;">Project Overview</h3>
          <p style="color: var(--text-secondary); margin-bottom: 20px; line-height: 1.7;">${project.overview}</p>
          
          <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 18px; margin-bottom: 16px;">
            <h4 style="color: #FF5F56; font-size: 0.9rem; margin-bottom: 6px;">The User Problem</h4>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">${project.problem}</p>
          </div>

          <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 18px;">
            <h4 style="color: var(--figma-green); font-size: 0.9rem; margin-bottom: 6px;">The UI/UX Solution</h4>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">${project.solution}</p>
          </div>
        </div>

        <div>
          <h3 style="font-size: 1.25rem; margin-bottom: 16px; font-weight: 700;">Project Details</h3>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            ${project.stats.map(s => `
              <div style="background: rgba(162, 89, 255, 0.08); border: 1px solid rgba(162, 89, 255, 0.2); padding: 14px; border-radius: var(--radius-sm);">
                <div style="font-size: 1.2rem; font-weight: 800; font-family: var(--font-mono); color: var(--figma-violet);">${s.value}</div>
                <div style="font-size: 0.82rem; color: var(--text-secondary);">${s.label}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Color Palette Tokens -->
      <div style="margin-bottom: 30px;">
        <h3 style="font-size: 1.25rem; margin-bottom: 8px; font-weight: 700;">Color Tokens</h3>
        <p style="color: var(--text-secondary); font-size: 0.88rem; margin-bottom: 16px;">Click any color swatch to copy its HEX value.</p>
        
        <div class="color-palette-grid">
          ${project.colorPalette.map(color => `
            <div class="color-swatch-card" data-hex="${color.hex}">
              <div class="color-box" style="background-color: ${color.hex};"></div>
              <div class="color-info">
                <span class="color-name">${color.name}</span>
                <span class="color-hex">${color.hex}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Add Copy Listener to Swatches
    modalContent.querySelectorAll('.color-swatch-card').forEach(card => {
      card.addEventListener('click', () => {
        const hex = card.dataset.hex;
        navigator.clipboard.writeText(hex).then(() => {
          const hexSpan = card.querySelector('.color-hex');
          const original = hexSpan.textContent;
          hexSpan.textContent = 'Copied!';
          hexSpan.style.color = 'var(--figma-green)';
          setTimeout(() => {
            hexSpan.textContent = original;
            hexSpan.style.color = 'var(--text-secondary)';
          }, 1500);
        });
      });
    });

    projectModal.showModal();
  }

  // Modal Close Events
  modalCloseBtn.addEventListener('click', () => {
    projectModal.close();
  });

  projectModal.addEventListener('click', (e) => {
    if (e.target === projectModal) {
      projectModal.close();
    }
  });

  // Initial Render
  renderProjects();
});
