
const App = {
   
    state: {
        gamesData: [],
        tagsData: {},
        filteredData: [],
        defaultTags: {
            "Action": "Apresentando uma jogabilidade acelerada, mecânicas de combate e desafios que testam os reflexos e a coordenação", "Adventure": "Jogos que buscam conduzir o jogador em uma jornada por um mundo incerto e desafiador", "Arcade": "Jogos simples e rápidos, com gráficos coloridos e áudio cativante, que exigem poucas ou nenhuma explicação", "Beat-Em-Up": "Jogos como Double Dragon, Streets of Rage e Final Fight", "Card Game": "Apresentando uma jogabilidade centrada no uso estratégico de cartas, esses jogos geralmente envolvem a construção de baralhos, o gerenciamento de recursos e a execução de decisões táticas", "Clicker": "Jogo de clicar/ocioso (clicker/idling)", "Dating Sim": "Um simulador de encontros", "Dungeon Crawler": "Um RPG muito tradicional onde você avança por um labirinto de masmorras lutando contra inimigos", "Interactive Fiction": "Misturando narrativa com escolhas do jogador, são experiências frequentemente baseadas em texto, onde os leitores moldam a história por meio de suas decisões", "Life Sim": "Um simulador de vida onde você emula o dia a dia de um personagem", "Metroidvania": "Um jogo de plataforma que apresenta um único mapa grande e interconectado, geralmente com salas discretas que exigem backtracking e encontrar chaves para progredir", "Platformer": "Jogo de plataforma clássico como Mario Bros e Sonic", "Puzzle": "Qualquer jogo onde resolver quebra-cabeças é o tema principal", "Rhythm": "Jogos que desafiam o senso de ritmo do jogador", "Roguelike": "Jogos de aventura ou RPG que permitem ao jogador apenas uma vida e sem salvamentos, com a morte sendo final e permanente, forçando um reinício completo", "RPG": "Um Role Playing Game. Um Dungeon Crawler que também pode ser isométrico ou em 3ª pessoa, e as melhorias de equipamento são uma grande parte da jogabilidade", "Simulation": "Simulação aqui é vista como mais fiel à realidade, com mecânicas complexas. Não confundir com um simulador de vida", "Strategy": "Jogos que exigem planejamento cuidadoso e táticas para alcançar a vitória", "Survival": "Um jogo focado em satisfazer as necessidades e desejos do personagem: de comida, água e calor, a autodefesa e até construção de casas", "Visual Novel": "Uma história gráfica. Geralmente há uma quantidade limitada de caminhos na história, muitas vezes menos de cinco ou apenas um"
        }
    },

    
    elements: {},

   
    init() {
        this.cacheDomElements();
        this.bindEvents();
        this.loadData();
        this.refreshAll();
    },

    
    cacheDomElements() {
        this.elements = {
            gameGrid: document.getElementById('gameGrid'),
            statsContainer: document.getElementById('stats'),
            statusFilter: document.getElementById('statusFilter'),
            notaFilter: document.getElementById('notaFilter'),
            searchInput: document.getElementById('searchInput'),
            sortControl: document.getElementById('sortControl'),
            addGameBtn: document.getElementById('addGameBtn'),
            exportJsonBtn: document.getElementById('exportJsonBtn'),
            importJsonBtn: document.getElementById('importJsonBtn'),
            jsonFileInput: document.getElementById('jsonFileInput'),
            clearDataBtn: document.getElementById('clearDataBtn'),
            manageTagsBtn: document.getElementById('manageTagsBtn'),
            gameModal: document.getElementById('gameModal'),
            gameModalTitle: document.getElementById('modalTitle'),
            gameForm: document.getElementById('gameForm'),
            gameIdInput: document.getElementById('gameId'),
            saveGameBtn: document.getElementById('saveGameBtn'),
            deleteGameBtn: document.getElementById('deleteGameBtn'),
            tagModal: document.getElementById('tagModal'),
            tagManagementList: document.getElementById('tag-management-list'),
            addTagForm: document.getElementById('add-tag-form'),
            saveTagsBtn: document.getElementById('saveTagsBtn'),
            gameDetailModal: document.getElementById('game-detail-modal'),
            toastContainer: document.getElementById('toast-container'),
            genreCheckboxContainer: document.getElementById('genre-checkbox-container'),
        };
    },


    bindEvents() {
        
        const filterSortHandler = () => this.applyFiltersAndSort();
        this.elements.statusFilter.addEventListener('change', filterSortHandler);
        this.elements.notaFilter.addEventListener('change', filterSortHandler);
        this.elements.searchInput.addEventListener('keyup', filterSortHandler);
        this.elements.sortControl.addEventListener('change', filterSortHandler);

        
        this.elements.addGameBtn.addEventListener('click', () => this.openModalForAdd());
        this.elements.manageTagsBtn.addEventListener('click', () => this.openTagManagementModal());
        this.elements.exportJsonBtn.addEventListener('click', () => this.exportToJson());
        this.elements.importJsonBtn.addEventListener('click', () => this.elements.jsonFileInput.click());
        this.elements.jsonFileInput.addEventListener('change', () => this.importFromJson());
        this.elements.clearDataBtn.addEventListener('click', () => this.clearAllData());

        
        this.elements.gameGrid.addEventListener('click', e => {
            const editBtn = e.target.closest('.btn-edit');
            if (editBtn) return this.openModalForEdit(parseInt(editBtn.dataset.id));
            
            const deleteBtn = e.target.closest('.btn-delete');
            if (deleteBtn) return this.handleDeleteGame(parseInt(deleteBtn.dataset.id));

            const detailBtn = e.target.closest('.view-detail-btn');
            if (detailBtn) return this.openDetailModal(parseInt(detailBtn.dataset.id));
        });
        
        
        this.elements.gameForm.addEventListener('submit', e => this.handleFormSubmit(e));
        this.elements.deleteGameBtn.addEventListener('click', () => {
             const gameId = parseInt(this.elements.gameIdInput.value);
             if (gameId) this.handleDeleteGame(gameId);
        });
        this.elements.addTagForm.addEventListener('submit', e => this.handleAddTag(e));
        this.elements.saveTagsBtn.addEventListener('click', () => this.saveTagChanges());
        this.elements.tagManagementList.addEventListener('click', e => {
             if (e.target.classList.contains('delete-tag-btn')) {
                this.handleDeleteTag(e.target.dataset.name);
            }
        });

        
        document.querySelectorAll('.modal .close-btn').forEach(btn => {
            btn.addEventListener('click', () => btn.closest('.modal').style.display = 'none');
        });
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', e => {
                if (e.target === modal) modal.style.display = 'none';
            });
        });
        
        
        this.elements.gameDetailModal.addEventListener('click', e => {
            if(e.target.classList.contains('detail-delete-btn')) {
                const gameId = parseInt(e.target.dataset.id);
                if (gameId) this.handleDeleteGame(gameId);
            }
        });
    },
    
    
    sortMasterList: () => App.state.gamesData.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase())),
    saveData: () => {
        localStorage.setItem('myGamesList', JSON.stringify(App.state.gamesData));
        localStorage.setItem('myTagsData', JSON.stringify(App.state.tagsData));
    },
    loadData: () => {
        App.state.gamesData = JSON.parse(localStorage.getItem('myGamesList')) || [];
        App.state.tagsData = JSON.parse(localStorage.getItem('myTagsData')) || App.state.defaultTags;
        if (localStorage.getItem('tagsMigrated_v3') !== 'true') {
            App.migrateOldTags();
            localStorage.setItem('tagsMigrated_v3', 'true');
        }
        App.sortMasterList();
    },
    migrateOldTags: () => { },
    refreshAll: () => {
        App.updateStats();
        App.applyFiltersAndSort();
    },
    
   
    renderGames() {
        this.elements.gameGrid.innerHTML = '';
        if (this.state.filteredData.length === 0) {
            const message = this.state.gamesData.length === 0 
                ? 'Sua lista está vazia. Comece adicionando um jogo ou importando um arquivo JSON.' 
                : 'Nenhum jogo corresponde aos filtros selecionados.';
            this.elements.gameGrid.innerHTML = `<p class="empty-state">${message}</p>`;
            return;
        }
        
        const getInitials = (title) => !title ? '' : title.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 3);
        const fragment = document.createDocumentFragment();

        this.state.filteredData.forEach(game => {
            const card = document.createElement('div');
            card.className = 'game-card';
            
            const coverHTML = game.coverUrl 
                ? `<img src="${game.coverUrl}" alt="${game.name}" loading="lazy" onerror="this.parentElement.innerHTML = '<div class=\\'cover-placeholder\\'>${getInitials(game.name)}</div>'"/>` 
                : `<div class="cover-placeholder">${getInitials(game.name)}</div>`;
            
            const creatorLink = game.linkCriador 
                ? `<a href="${game.linkCriador}" target="_blank" rel="noopener noreferrer">${game.criador || 'N/A'}</a>` 
                : `<span>${game.criador || 'N/A'}</span>`;
            
            const downloadLink = game.linkDownload 
                ? `<a href="${game.linkDownload}" target="_blank" rel="noopener noreferrer">${game.download || 'Download'}</a>` 
                : `<span>${game.download || 'N/A'}</span>`;

            card.innerHTML = `
                <div class="card-cover view-detail-btn" data-id="${game.id}">
                    ${coverHTML}
                    ${game.nota ? `<div class="nota-badge">⭐ ${game.nota}/10</div>` : ''}
                </div>
                <div class="card-content">
                    <h2 class="card-title view-detail-btn" data-id="${game.id}">${game.name}</h2>
                    <ul class="info-list">
                        <li><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg><span>${game.status || 'N/A'}</span></li>
                        <li><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>${creatorLink}</li>
                        <li><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>${downloadLink}</li>
                    </ul>
                    ${game.comentario ? `<div class="comment-box"><p>${game.comentario}</p></div>` : ''}
                    <div class="card-footer">
                        <button class="btn-card btn-edit" data-id="${game.id}"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>Editar</button>
                        <button class="btn-card btn-delete" data-id="${game.id}"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>Excluir</button>
                    </div>
                </div>`;
            fragment.appendChild(card);
        });
        this.elements.gameGrid.appendChild(fragment);
    },
    updateStats() {
        const total = this.state.gamesData.length;
        const completed = this.state.gamesData.filter(g => g.status === 'Completo').length;
        const playing = this.state.gamesData.filter(g => g.status === 'Jogando').length;
        const perfectScore = this.state.gamesData.filter(g => g.nota === '10').length;

        this.elements.statsContainer.innerHTML = `
            <div class="stat-card"><div class="stat-number">${total}</div><div class="stat-label">Total de Jogos</div></div>
            <div class="stat-card"><div class="stat-number">${completed}</div><div class="stat-label">Jogos Completos</div></div>
            <div class="stat-card"><div class="stat-number">${playing}</div><div class="stat-label">Jogando Atualmente</div></div>
            <div class="stat-card"><div class="stat-number">${perfectScore}</div><div class="stat-label">Nota 10 ⭐</div></div>`;
    },
    renderGenreCheckboxes(gameTags = []) {
        const container = this.elements.genreCheckboxContainer;
        container.innerHTML = '';
        const sortedTags = Object.keys(this.state.tagsData).sort();
        const fragment = document.createDocumentFragment();

        sortedTags.forEach(tagName => {
            const isChecked = gameTags.includes(tagName);
            const tagId = `tag-${tagName.replace(/[^a-zA-Z0-9]/g, "-")}`;
            const tagDescription = this.state.tagsData[tagName] || 'Sem descrição';
            const label = document.createElement('label');
            label.htmlFor = tagId;
            label.title = tagDescription;
            label.innerHTML = `<input type="checkbox" id="${tagId}" value="${tagName}" ${isChecked ? "checked" : ""}> ${tagName}`;
            fragment.appendChild(label);
        });
        container.appendChild(fragment);
    },
    renderTagManagement() {
        const list = this.elements.tagManagementList;
        list.innerHTML = '';
        Object.entries(this.state.tagsData).sort().forEach(([name, desc]) => {
            const item = document.createElement('li');
            item.innerHTML = `
                <div class="tag-header">
                    <input type="text" value="${name}" data-original-name="${name}" class="tag-name-input" aria-label="Nome da Tag">
                    <button class="btn btn-danger delete-tag-btn" data-name="${name}" title="Deletar Tag">×</button>
                </div>
                <textarea class="tag-desc-input" aria-label="Descrição da Tag">${desc}</textarea>`;
            list.appendChild(item);
        });
    },

    
    applyFiltersAndSort() {
        const statusVal = this.elements.statusFilter.value;
        const notaVal = this.elements.notaFilter.value;
        const searchVal = this.elements.searchInput.value.toLowerCase();
        const sortVal = this.elements.sortControl.value;

        this.state.filteredData = this.state.gamesData.filter(game => {
            const statusMatch = !statusVal || game.status === statusVal;
            const notaMatch = !notaVal || game.nota === notaVal;
            const searchMatch = !searchVal || `${game.name} ${game.criador} ${game.genero}`.toLowerCase().includes(searchVal);
            return statusMatch && notaMatch && searchMatch;
        });

        switch(sortVal) {
            case 'name_asc': this.state.filteredData.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase())); break;
            case 'name_desc': this.state.filteredData.sort((a, b) => b.name.toLowerCase().localeCompare(a.name.toLowerCase())); break;
            case 'nota_desc': this.state.filteredData.sort((a, b) => (parseInt(b.nota) || 0) - (parseInt(a.nota) || 0)); break;
            case 'nota_asc': this.state.filteredData.sort((a, b) => (parseInt(a.nota) || 0) - (parseInt(b.nota) || 0)); break;
        }

        this.renderGames();
    },
    handleFormSubmit(e) {
        e.preventDefault();
        const form = this.elements.gameForm;
        const gameId = this.elements.gameIdInput.value;
        
        const selectedTags = new Set();
        this.elements.genreCheckboxContainer.querySelectorAll('input:checked').forEach(cb => selectedTags.add(cb.value));

        const game = {
            id: gameId ? parseInt(gameId) : Date.now(),
            name: form.querySelector('#nome').value,
            coverUrl: form.querySelector('#coverUrl').value,
            status: form.querySelector('#status').value,
            nota: form.querySelector('#nota').value,
            genero: Array.from(selectedTags).sort().join(', '),
            comentario: form.querySelector('#comentario').value,
            criador: form.querySelector('#criador').value,
            linkCriador: form.querySelector('#linkCriador').value,
            download: form.querySelector('#download').value,
            linkDownload: form.querySelector('#linkDownload').value
        };

        if (gameId) {
            const index = this.state.gamesData.findIndex(g => g.id === game.id);
            this.state.gamesData[index] = game;
            this.showToast('Jogo atualizado com sucesso!', 'success');
        } else {
            this.state.gamesData.push(game);
            this.showToast('Jogo adicionado com sucesso!', 'success');
        }

        this.sortMasterList();
        this.saveData();
        this.refreshAll();
        this.elements.gameModal.style.display = 'none';
    },
    async handleDeleteGame(gameId) {
        const game = this.state.gamesData.find(g => g.id === gameId);
        if (!game) return;
        
        const confirmation = await this.showConfirmation(`Tem certeza que deseja apagar "${game.name}"? Esta ação não pode ser desfeita.`);
        if (confirmation) {
            this.state.gamesData = this.state.gamesData.filter(g => g.id !== gameId);
            this.saveData();
            this.elements.gameModal.style.display = 'none';
            this.elements.gameDetailModal.style.display = 'none';
            this.refreshAll();
            this.showToast('Jogo apagado com sucesso.', 'success');
        }
    },
    openModalForEdit(id) {
        const game = this.state.gamesData.find(g => g.id === id);
        if (!game) return;

        this.elements.gameModalTitle.textContent = 'Editar Jogo';
        this.elements.saveGameBtn.textContent = 'Salvar Alterações';
        this.elements.gameForm.reset();
        this.elements.gameIdInput.value = game.id;
        
        const form = this.elements.gameForm;
        form.querySelector('#nome').value = game.name;
        form.querySelector('#coverUrl').value = game.coverUrl || '';
        form.querySelector('#status').value = game.status;
        form.querySelector('#nota').value = game.nota;
        form.querySelector('#comentario').value = game.comentario;
        form.querySelector('#criador').value = game.criador;
        form.querySelector('#linkCriador').value = game.linkCriador;
        form.querySelector('#download').value = game.download;
        form.querySelector('#linkDownload').value = game.linkDownload;

        const currentTags = game.genero ? game.genero.split(',').map(t => t.trim()) : [];
        this.renderGenreCheckboxes(currentTags);
        
        this.elements.deleteGameBtn.style.display = 'block';
        this.elements.gameModal.style.display = 'block';
    },
    openModalForAdd() {
        this.elements.gameModalTitle.textContent = 'Adicionar Novo Jogo';
        this.elements.saveGameBtn.textContent = 'Adicionar Jogo';
        this.elements.gameForm.reset();
        this.elements.gameIdInput.value = '';
        this.elements.deleteGameBtn.style.display = 'none';
        this.renderGenreCheckboxes();
        this.elements.gameModal.style.display = 'block';
    },
    openDetailModal(id) {
        const game = this.state.gamesData.find(g => g.id === id); if (!game) return;
        const coverDiv = this.elements.gameDetailModal.querySelector('.detail-cover');
        const infoDiv = this.elements.gameDetailModal.querySelector('.detail-info');
        const getInitials = (title) => !title ? '' : title.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 3);

        coverDiv.innerHTML = game.coverUrl ? `<img src="${game.coverUrl}" alt="${game.name}" onerror="this.parentElement.innerHTML = '<div class=\\'cover-placeholder\\'>${getInitials(game.name)}</div>'"/>` : `<div class="cover-placeholder">${getInitials(game.name)}</div>`;
        const tagsHTML = game.genero ? game.genero.split(', ').map(tag => `<span class="genre-tag" title="${this.state.tagsData[tag] || ''}">${tag}</span>`).join('') : 'Nenhuma tag.';
        const creatorLinkButton = game.linkCriador ? `<a href="${game.linkCriador}" target="_blank" class="btn">Ver Criador</a>` : '';
        const downloadButton = game.linkDownload ? `<a href="${game.linkDownload}" target="_blank" class="btn">${game.download || 'Download'}</a>` : '';
        const deleteButtonHTML = `<button class="btn btn-danger detail-delete-btn" data-id="${game.id}">Apagar Jogo</button>`;
        infoDiv.innerHTML = `<h2>${game.name}</h2><h3>por ${game.criador || 'Desconhecido'}</h3><div class="detail-meta"><span class="status-tag status-${game.status.toLowerCase().replace(' ','-')}">${game.status}</span><span class="nota-detail">${game.nota ? `⭐ ${game.nota}/10` : 'N/A'}</span></div><div class="modal-divider"></div><h4>Tags</h4><div class="detail-tags">${tagsHTML}</div><div class="modal-divider"></div><h4>Comentário</h4><p>${game.comentario || 'Nenhum comentário.'}</p><div class="detail-actions">${creatorLinkButton}${downloadButton}${deleteButtonHTML}</div>`;
        this.elements.gameDetailModal.style.display = 'block';
    },
    openTagManagementModal() {
        this.renderTagManagement();
        this.elements.tagModal.style.display = 'block';
    },
    saveTagChanges() {
        const newTagsData = {};
        let nameChanged = false;
        this.elements.tagManagementList.querySelectorAll('li').forEach(item => {
            const nameInput = item.querySelector('.tag-name-input');
            const descInput = item.querySelector('.tag-desc-input');
            const originalName = nameInput.dataset.originalName;
            const newName = nameInput.value.trim();
            if (newName) {
                newTagsData[newName] = descInput.value.trim();
                if (originalName !== newName) {
                    nameChanged = true;
                    this.state.gamesData.forEach(game => {
                        if (game.genero && game.genero.includes(originalName)) {
                            game.genero = game.genero.split(', ').map(tag => tag === originalName ? newName : tag).sort().join(', ');
                        }
                    });
                }
            }
        });
        this.state.tagsData = newTagsData;
        
        if (nameChanged) {
            this.saveData(); 
        } else {
            localStorage.setItem('myTagsData', JSON.stringify(this.state.tagsData)); 
        }
        
        this.refreshAll();
        this.elements.tagModal.style.display = 'none';
        this.showToast('Tags salvas com sucesso!', 'success');
    },
    handleAddTag(e) {
        e.preventDefault();
        const nameInput = this.elements.addTagForm.querySelector('#new-tag-name');
        const descInput = this.elements.addTagForm.querySelector('#new-tag-desc');
        const newName = nameInput.value.trim();
        const newDesc = descInput.value.trim();

        if (newName && !this.state.tagsData[newName]) {
            this.state.tagsData[newName] = newDesc;
            this.saveData(); 
            this.renderTagManagement(); 
            this.elements.addTagForm.reset();
            this.showToast('Nova tag adicionada!', 'success');
        } else {
            this.showToast('O nome da tag não pode estar vazio ou já existir.', 'error');
        }
    },
    async handleDeleteTag(tagName) {
        const confirmation = await this.showConfirmation(`Tem certeza que deseja deletar a tag "${tagName}"? Isso a removerá de todos os jogos.`);
        if (confirmation) {
            delete this.state.tagsData[tagName];
            this.state.gamesData.forEach(game => {
                if (game.genero) {
                    game.genero = game.genero.split(', ').filter(tag => tag !== tagName).sort().join(', ');
                }
            });
            this.saveData(); 
            this.renderTagManagement();
            this.showToast(`Tag "${tagName}" deletada.`, 'success');
        }
    },
    exportToJson() {
        if(this.state.gamesData.length === 0) {
            this.showToast("Sua lista de jogos está vazia. Não há nada para exportar.", "error");
            return;
        }
        const dataStr = JSON.stringify(this.state.gamesData, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `dummyvault_backup_${new Date().toISOString().slice(0,10)}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        this.showToast("Exportação iniciada!", 'success');
    },
    async importFromJson() {
        const file = this.elements.jsonFileInput.files[0];
        if (!file) {
            this.showToast('Por favor, selecione um arquivo JSON.', 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const jsonData = JSON.parse(e.target.result);
                if (Array.isArray(jsonData)) {
                    const confirmation = await this.showConfirmation('Isso substituirá sua lista atual. Deseja continuar?');
                    if (confirmation) {
                        this.state.gamesData = jsonData;
                        this.migrateOldTags(); 
                        this.sortMasterList();
                        this.saveData();
                        this.refreshAll();
                        this.showToast('Lista importada com sucesso!', 'success');
                    }
                } else {
                    this.showToast('Arquivo JSON inválido. O conteúdo deve ser uma lista (array).', 'error');
                }
            } catch (err) {
                this.showToast('Erro ao ler o arquivo JSON: ' + err.message, 'error');
            }
        };
        reader.readAsText(file);
    },
    async clearAllData() {
        const confirmation = await this.showConfirmation('ATENÇÃO: Isso irá apagar TODOS os seus jogos e tags permanentemente. Esta ação não pode ser desfeita. Deseja continuar?');
        if(confirmation) {
            this.state.gamesData = [];
            this.state.tagsData = this.state.defaultTags;
            localStorage.clear();
            this.refreshAll();
            this.showToast('Todos os dados foram apagados.', 'error');
        }
    },

    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        this.elements.toastContainer.appendChild(toast);
        
        
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        setTimeout(() => {
            toast.classList.remove('show');
            toast.addEventListener('transitionend', () => toast.remove());
        }, duration);
    },
    showConfirmation(message) {
        return new Promise(resolve => {
            
            const result = window.confirm(message);
            resolve(result);
        });
    },
};


document.addEventListener('DOMContentLoaded', () => App.init());