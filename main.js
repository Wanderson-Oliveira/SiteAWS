// ==========================================================================
// MINHA DESPENSA - SISTEMA DE GERENCIAMENTO DE DESPENSA DOMÉSTICA
// ==========================================================================

// VARIÁVEIS GLOBAIS
// ==========================================================================

// Referência para os dados do usuário e itens da despensa
let userData = {
    name: "João Silva",
    email: "joao@email.com",
    items: [
        { id: 1, name: "Arroz", quantity: 500, unit: "g", units: 1, expiry: "2025-08-25", category: "Grãos" },
        { id: 2, name: "Feijão", quantity: 1000, unit: "g", units: 3, expiry: "2025-09-20", category: "Grãos" },
        { id: 3, name: "Leite", quantity: 1, unit: "L", units: 6, expiry: "2025-09-25", category: "Laticínios" },
        { id: 4, name: "Açúcar", quantity: 1000, unit: "g", units: 2, expiry: "2025-01-10", category: "Mercearia" },
        { id: 5, name: "Café", quantity: 250, unit: "g", units: 4, expiry: "2025-09-05", category: "Mercearia" },
        { id: 6, name: "Óleo de Soja", quantity: 900, unit: "ml", units: 1, expiry: "2025-08-12", category: "Mercearia" },
        { id: 7, name: "Macarrão", quantity: 500, unit: "g", units: 3, expiry: "2025-10-30", category: "Massa" },
        { id: 8, name: "Molho de Tomate", quantity: 2, unit: "unid", units: 5, expiry: "2025-06-05", category: "Enlatados" }
    ]
};

// Controle de remoção de unidades
let currentItemId = null;
let removeUnitCallback = null;

// Contador global de alertas
let totalAlerts = 0;

// INICIALIZAÇÃO DO SISTEMA
// ==========================================================================

/**
 * Inicializa o tema da aplicação com base nas preferências salvas ou do sistema
 */
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme) {
        // Aplica o tema salvo no localStorage
        document.documentElement.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);
    } else {
        // Verifica a preferência de tema do sistema
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.documentElement.setAttribute('data-theme', 'dark');
            updateThemeIcon('dark');
        }
    }
}

/**
 * Atualiza o ícone do botão de alternância de tema
 * @param {string} theme - O tema atual ('dark' ou 'light')
 */
function updateThemeIcon(theme) {
    const themeIcon = document.querySelector('.theme-toggle i');
    
    if (theme === 'dark') {
        themeIcon.className = 'fas fa-sun'; // Mostra sol para indicar possibilidade de mudar para claro
    } else {
        themeIcon.className = 'fas fa-moon'; // Mostra lua para indicar possibilidade de mudar para escuro
    }
}

/**
 * Alterna entre os temas claro e escuro
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    // Aplica o novo tema e salva a preferência
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

// SISTEMA DE AUTENTICAÇÃO
// ==========================================================================

/**
 * Exibe o formulário de cadastro e oculta o de login
 */
function showRegisterForm() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
}

/**
 * Exibe o formulário de login e oculta o de cadastro
 */
function showLoginForm() {
    document.getElementById('registerForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
}

/**
 * Processa o login do usuário (simulado)
 */
function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Simulação de login bem-sucedido
    if (email && password) {
        document.getElementById('authContainer').style.display = 'none';
        document.getElementById('dashboard').style.display = 'block';
        loadUserData();
    } else {
        alert('Por favor, preencha todos os campos.');
    }
}

/**
 * Processa o cadastro de novo usuário (simulado)
 */
function register() {
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    // Valida se as senhas coincidem
    if (password !== confirmPassword) {
        alert('As senhas não coincidem.');
        return;
    }
    
    // Valida se todos os campos foram preenchidos
    if (name && email && password) {
        // Simulação de registro bem-sucedido
        alert('Conta criada com sucesso! Faça login para continuar.');
        showLoginForm();
    } else {
        alert('Por favor, preencha todos os campos.');
    }
}

// GERENCIAMENTO DE DADOS DO USUÁRIO
// ==========================================================================

/**
 * Carrega e exibe os dados do usuário no dashboard
 */
function loadUserData() {
    // Atualiza informações do usuário na interface
    document.querySelector('.welcome-message h2').textContent = `Olá, ${userData.name.split(' ')[0]}!`;
    document.querySelector('.user-avatar').textContent = userData.name.split(' ')[0][0] + userData.name.split(' ')[1][0];
    document.querySelector('.user-menu span').textContent = userData.name;
    
    // Renderiza os itens, alertas e estatísticas
    renderItems();
    renderAlerts();
    updateStats();
    
    // Atualiza a data atual
    const now = new Date();
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('pt-BR', options);
}

/**
 * Renderiza todos os itens da despensa na lista
 */
function renderItems() {
    const itemsList = document.getElementById('itemsList');
    itemsList.innerHTML = '';
    
    // Processa cada item da lista
    userData.items.forEach(item => {
        const expiryDate = new Date(item.expiry);
        const today = new Date();
        const timeDiff = expiryDate.getTime() - today.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        // Determina o status do item com base na validade
        let statusClass = 'ok';
        let suggestion = '';
        
        if (daysDiff < 0) {
            statusClass = 'expired';
            suggestion = '<div class="suggestion-danger">⚠️ Este item está vencido. Sugestão: descarte com segurança.</div>';
        } else if (daysDiff <= 7) {
            statusClass = 'warning';
            suggestion = '<div class="suggestion-warning">⏳ Este item vence em breve. Sugestão: consuma prioritariamente.</div>';
        } else {
            suggestion = '<div class="suggestion-success">✔️ Este item está em estoque.</div>';
        }
        
        // Cria o elemento HTML para o item
        const itemElement = document.createElement('div');
        itemElement.className = `item ${statusClass}`;
        
        itemElement.innerHTML = `
            <div class="item-info">
                <h4>${item.name} <span class="unit-count">${item.units} unid.</span></h4>
                <div class="item-meta">
                    <span>${item.quantity} ${item.unit} por unidade</span>
                    <span>Validade: ${formatDate(item.expiry)} (${daysDiff} dias)</span>
                    <span>${item.category}</span>
                </div>
                ${suggestion}
            </div>
            <div class="item-actions">
                <button class="remove-unit" onclick="removeUnit(${item.id})" title="Remover uma unidade">
                    <i class="fas fa-minus-circle"></i>
                </button>
                <button class="edit" onclick="editItem(${item.id})"><i class="fas fa-edit"></i></button>
                <button class="delete" onclick="deleteItem(${item.id})"><i class="fas fa-trash"></i></button>
            </div>
        `;
        
        itemsList.appendChild(itemElement);
    });
    
    // Esconde o botão de voltar e atualiza estatísticas
    document.getElementById("backToAllBtn").style.display = "none";
    updateStats();
}

/**
 * Renderiza os alertas com base no estado dos itens
 */
function renderAlerts() {
    const today = new Date();

    // Filtra itens por status
    const warningItems = userData.items.filter(item => {
        const expiryDate = new Date(item.expiry);
        const timeDiff = expiryDate.getTime() - today.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        return daysDiff <= 7 && daysDiff > 0;
    });

    const expiredItems = userData.items.filter(item => {
        const expiryDate = new Date(item.expiry);
        return expiryDate < today;
    });

    const criticalItems = userData.items.filter(item => {
        return (item.unit === "g" && item.quantity < 100) ||
               (item.unit === "ml" && item.quantity < 100) ||
               (item.unit === "unid" && item.quantity < 2);
    });

    // Atualiza contador de alertas
    totalAlerts = expiredItems.length + warningItems.length + criticalItems.length;
    document.getElementById("alertCount").textContent = totalAlerts;

    // Mostra ou esconde o botão de alertas
    const alertButton = document.getElementById("alertFloatingBtn");
    alertButton.style.display = totalAlerts > 0 ? "flex" : "none";

    // Renderiza os alertas no modal
    renderAlertsModal(expiredItems, warningItems, criticalItems);
}

// GERENCIAMENTO DE ITENS
// ==========================================================================

/**
 * Abre o modal para adicionar um novo item
 */
function openAddItemModal() {
    document.getElementById('addItemModal').style.display = 'flex';
}

/**
 * Fecha o modal de adicionar item
 */
function closeAddItemModal() {
    document.getElementById('addItemModal').style.display = 'none';
}

/**
 * Adiciona um novo item à despensa
 */
function addItem() {
    // Obtém os valores dos campos do formulário
    const name = document.getElementById('itemName').value;
    const quantity = document.getElementById('itemQuantity').value;
    const unit = document.getElementById('itemUnit').value;
    const units = document.getElementById('itemUnits').value;
    const expiry = document.getElementById('itemExpiry').value;
    const category = document.getElementById('itemCategory').value;
    
    // Valida se todos os campos foram preenchidos
    if (name && quantity && unit && units && expiry && category) {
        // Cria o novo item
        const newItem = {
            id: userData.items.length + 1,
            name,
            quantity: parseInt(quantity),
            unit,
            units: parseInt(units),
            expiry,
            category
        };
        
        // Adiciona o item à lista
        userData.items.push(newItem);
        
        // Fecha o modal, recarrega os dados e limpa o formulário
        closeAddItemModal();
        renderItems();
        renderAlerts();
        
        document.getElementById('itemName').value = '';
        document.getElementById('itemQuantity').value = '';
        document.getElementById('itemUnit').value = '';
        document.getElementById('itemUnits').value = '1';
        document.getElementById('itemExpiry').value = '';
        document.getElementById('itemCategory').value = '';
    } else {
        alert('Por favor, preencha todos os campos.');
    }
}

/**
 * Prepara o modal para edição de um item existente
 * @param {number} id - ID do item a ser editado
 */
function editItem(id) {
    const item = userData.items.find(item => item.id === id);
    
    if (item) {
        // Preenche o formulário com os dados do item
        document.getElementById('itemName').value = item.name;
        document.getElementById('itemQuantity').value = item.quantity;
        document.getElementById('itemUnit').value = item.unit;
        document.getElementById('itemUnits').value = item.units;
        document.getElementById('itemExpiry').value = item.expiry;
        document.getElementById('itemCategory').value = item.category;
        
        // Altera o botão para modo de edição
        const addButton = document.querySelector('#addItemModal .btn');
        addButton.textContent = 'Salvar Alterações';
        addButton.onclick = function() { saveItemEdit(id); };
        
        // Abre o modal
        openAddItemModal();
    }
}

/**
 * Salva as alterações feitas em um item existente
 * @param {number} id - ID do item sendo editado
 */
function saveItemEdit(id) {
    // Obtém os valores dos campos do formulário
    const name = document.getElementById('itemName').value;
    const quantity = document.getElementById('itemQuantity').value;
    const unit = document.getElementById('itemUnit').value;
    const units = document.getElementById('itemUnits').value;
    const expiry = document.getElementById('itemExpiry').value;
    const category = document.getElementById('itemCategory').value;
    
    // Valida se todos os campos foram preenchidos
    if (name && quantity && unit && units && expiry && category) {
        // Encontra o índice do item na lista
        const itemIndex = userData.items.findIndex(item => item.id === id);
        
        if (itemIndex !== -1) {
            // Atualiza o item com os novos valores
            userData.items[itemIndex] = {
                id: id,
                name,
                quantity: parseInt(quantity),
                unit,
                units: parseInt(units),
                expiry,
                category
            };
            
            // Fecha o modal e recarrega os dados
            closeAddItemModal();
            renderItems();
            renderAlerts();
            
            // Restaura o botão para modo de adição
            const addButton = document.querySelector('#addItemModal .btn');
            addButton.textContent = 'Adicionar Item';
            addButton.onclick = addItem;
            
            // Limpa o formulário
            document.getElementById('itemName').value = '';
            document.getElementById('itemQuantity').value = '';
            document.getElementById('itemUnit').value = '';
            document.getElementById('itemUnits').value = '1';
            document.getElementById('itemExpiry').value = '';
            document.getElementById('itemCategory').value = '';
        }
    } else {
        alert('Por favor, preencha todos os campos.');
    }
}

/**
 * Exclui um item da despensa
 * @param {number} id - ID do item a ser excluído
 */
function deleteItem(id) {
    const item = userData.items.find(item => item.id === id);
    if (!item) return;
    
    // Abre o modal de confirmação
    openConfirmModal(id, item.name, function(itemId) {
        const itemIndex = userData.items.findIndex(item => item.id === itemId);
        
        if (itemIndex !== -1) {
            const itemName = userData.items[itemIndex].name;
            
            // Remove o item da lista
            userData.items.splice(itemIndex, 1);
            
            // Exibe notificação e atualiza a interface
            showNotification(`${itemName} foi removido permanentemente.`, 'info');
            renderItems();
            renderAlerts();
            updateStats();
        }
    });
}

/**
 * Remove uma unidade de um item
 * @param {number} id - ID do item do qual remover uma unidade
 */
function removeUnit(id) {
    // Encontra o item
    const item = userData.items.find(item => item.id === id);
    if (!item) return;
    
    // Abre o modal de confirmação
    openConfirmModal(id, item.name, function(itemId) {
        const itemIndex = userData.items.findIndex(item => item.id === itemId);
        
        if (itemIndex !== -1) {
            if (userData.items[itemIndex].units > 1) {
                // Remove uma unidade
                userData.items[itemIndex].units -= 1;
                
                // Exibe notificação
                showNotification(`Uma unidade de ${userData.items[itemIndex].name} foi removida.`, 'success');
            } else {
                // Remove o item completamente se for a última unidade
                const itemName = userData.items[itemIndex].name;
                userData.items.splice(itemIndex, 1);
                
                // Exibe notificação
                showNotification(`${itemName} foi completamente removido da despensa.`, 'info');
            }
            
            // Atualiza a interface
            renderItems();
            renderAlerts();
            updateStats();
        }
    });
}

// GERENCIAMENTO DE ALERTAS
// ==========================================================================

/**
 * Renderiza os alertas no modal de alertas
 * @param {Array} expiredItems - Itens vencidos
 * @param {Array} warningItems - Itens próximos do vencimento
 * @param {Array} criticalItems - Itens com quantidade crítica
 */
function renderAlertsModal(expiredItems, warningItems, criticalItems) {
    const alertsModalBody = document.getElementById('alertsModalBody');
    alertsModalBody.innerHTML = '';
    
    // Processa itens vencidos
    if (expiredItems.length > 0) {
        expiredItems.forEach(item => {
            const alertElement = createAlertElement(item, 'danger', 'Item Vencido!', 
                `Este item está vencido desde ${formatDate(item.expiry)}.`, 
                'Descarte imediatamente para evitar consumo inadequado.');
            alertsModalBody.appendChild(alertElement);
        });
    }
    
    // Processa itens próximos do vencimento
    if (warningItems.length > 0) {
        warningItems.forEach(item => {
            const expiryDate = new Date(item.expiry);
            const today = new Date();
            const timeDiff = expiryDate.getTime() - today.getTime();
            const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
            
            const alertElement = createAlertElement(item, 'warning', 'Item Próximo do Vencimento', 
                `Este item vencerá em ${daysDiff} dias (${formatDate(item.expiry)}).`, 
                'Consuma ou utilize este item prioritariamente para evitar desperdício.');
            alertsModalBody.appendChild(alertElement);
        });
    }
    
    // Processa itens com quantidade crítica
    if (criticalItems.length > 0) {
        criticalItems.forEach(item => {
            const alertElement = createAlertElement(item, 'info', 'Estoque Baixo', 
                `Este item está com quantidade crítica (${item.quantity} ${item.unit}).`, 
                'Adicione este item à sua lista de compras para reabastecer o estoque.');
            alertsModalBody.appendChild(alertElement);
        });
    }
    
    // Mensagem para quando não há alertas
    if (alertsModalBody.children.length === 0) {
        alertsModalBody.innerHTML = `
            <div class="text-center">
                <i class="fas fa-check-circle" style="font-size: 48px; color: var(--success); margin-bottom: 15px;"></i>
                <h4 style="color: var(--text-primary);">Nenhum alerta no momento!</h4>
                <p style="color: var(--text-secondary);">Sua despensa está organizada e sem problemas.</p>
            </div>
        `;
    }
}

/**
 * Cria um elemento de alerta para o modal
 * @param {Object} item - Item que gerou o alerta
 * @param {string} type - Tipo de alerta ('danger', 'warning', 'info')
 * @param {string} title - Título do alerta
 * @param {string} description - Descrição do alerta
 * @param {string} solution - Sugestão de solução
 * @returns {HTMLElement} Elemento HTML do alerta
 */
function createAlertElement(item, type, title, description, solution) {
    const alertElement = document.createElement('div');
    alertElement.className = `alert-modal-item ${type}`;
    
    alertElement.innerHTML = `
        <div class="alert-modal-content">
            <h4>
                <i class="fas ${type === 'danger' ? 'fa-exclamation-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-shopping-cart'}"></i>
                ${title}
            </h4>
            <p><strong>${item.name}</strong> - ${description}</p>
            
            <div class="alert-solution">
                <h5>Sugestão:</h5>
                <p>${solution}</p>
            </div>
            
            <div class="alert-action">
                <button class="alert-action-btn" onclick="editItemFromAlert(${item.id})">
                    <i class="fas fa-edit"></i> Editar Item
                </button>
            </div>
        </div>
    `;
    
    return alertElement;
}

/**
 * Abre o modal de alertas
 */
function openAlertsModal() {
    if (totalAlerts > 0) {
        document.getElementById('alertsModal').style.display = 'flex';
    }
}

/**
 * Fecha o modal de alertas
 */
function closeAlertsModal() {
    document.getElementById('alertsModal').style.display = 'none';
}

/**
 * Abre a edição de um item a partir do alerta
 * @param {number} id - ID do item a ser editado
 */
function editItemFromAlert(id) {
    closeAlertsModal();
    editItem(id);
}

// ESTATÍSTICAS E FILTROS
// ==========================================================================

/**
 * Atualiza as estatísticas exibidas no dashboard
 */
function updateStats() {
    const today = new Date();

    // Calcula itens vencidos (considerando unidades)
    const expiredItems = userData.items.filter(item => new Date(item.expiry) < today);
    const expiredCount = expiredItems.reduce((total, item) => total + item.units, 0);

    // Calcula itens próximos do vencimento
    const warningItems = userData.items.filter(item => {
        const expiryDate = new Date(item.expiry);
        const daysDiff = Math.ceil((expiryDate - today) / (1000 * 3600 * 24));
        return daysDiff <= 7 && daysDiff > 0;
    });
    const warningCount = warningItems.reduce((total, item) => total + item.units, 0);

    // Calcula itens com validade OK
    const okItems = userData.items.filter(item => {
        const expiryDate = new Date(item.expiry);
        const daysDiff = Math.ceil((expiryDate - today) / (1000 * 3600 * 24));
        return daysDiff > 7;
    });
    const okCount = okItems.reduce((total, item) => total + item.units, 0);

    // Calcula total de itens
    const totalCount = userData.items.reduce((total, item) => total + item.units, 0);

    // Atualiza a interface com os valores calculados
    document.getElementById("statExpired").textContent = expiredCount;
    document.getElementById("statWarning").textContent = warningCount;
    document.getElementById("statOk").textContent = okCount;
    document.getElementById("statTotal").textContent = totalCount;
}

/**
 * Filtra e exibe itens com base no tipo selecionado
 * @param {string} type - Tipo de filtro ('expired', 'warning', 'ok', 'all')
 */
function showFilteredItems(type) {
    const today = new Date();
    let filteredItems = [];
    let filterActive = true;

    // Aplica o filtro selecionado
    if (type === 'expired') {
        filteredItems = userData.items.filter(item => new Date(item.expiry) < today);
    } else if (type === 'warning') {
        filteredItems = userData.items.filter(item => {
            const expiryDate = new Date(item.expiry);
            const daysDiff = Math.ceil((expiryDate - today) / (1000 * 3600 * 24));
            return daysDiff <= 7 && daysDiff > 0;
        });
    } else if (type === 'ok') {
        filteredItems = userData.items.filter(item => {
            const expiryDate = new Date(item.expiry);
            const daysDiff = Math.ceil((expiryDate - today) / (1000 * 3600 * 24));
            return daysDiff > 7;
        });
    } else {
        filteredItems = userData.items;
        filterActive = false;
    }

    // Controla a exibição do botão de voltar
    const backButton = document.getElementById("backToAllBtn");
    backButton.style.display = filterActive ? "flex" : "none";

    // Renderiza os itens filtrados
    const itemsList = document.getElementById("itemsList");
    itemsList.innerHTML = "";

    if (filteredItems.length === 0) {
        itemsList.innerHTML = `<p class="no-items">Nenhum item encontrado nesta categoria.</p>`;
        return;
    }

    // Processa cada item filtrado
    filteredItems.forEach(item => {
        const expiryDate = new Date(item.expiry);
        const daysDiff = Math.ceil((expiryDate - today) / (1000 * 3600 * 24));
        
        // Determina o status do item
        let statusClass = 'ok';
        let suggestion = '';
        let statusText = '';
        
        if (new Date(item.expiry) < today) {
            statusClass = 'expired';
            statusText = 'Vencido';
            suggestion = '<div class="suggestion-danger">⚠️ Este item está vencido. Sugestão: descarte com segurança.</div>';
        } else if (daysDiff <= 7) {
            statusClass = 'warning';
            statusText = 'Próximo do vencimento';
            suggestion = '<div class="suggestion-warning">⏳ Este item vence em breve. Sugestão: consuma prioritariamente.</div>';
        } else {
            statusText = 'Em estoque';
            suggestion = '<div class="suggestion-success">✔️ Este item está em estoque.</div>';
        }

        // Cria o elemento HTML para o item
        const itemElement = document.createElement("div");
        itemElement.className = `item ${statusClass}`;
        itemElement.innerHTML = `
            <div class="item-info">
                <h4>${item.name}</h4>
                <div class="item-meta">
                    <span>${item.quantity} ${item.unit}</span>
                    <span>Validade: ${formatDate(item.expiry)} (${daysDiff} dias) - ${statusText}</span>
                    <span>${item.category}</span>
                </div>
                ${suggestion}
            </div>
            <div class="item-actions">
                <button class="edit" onclick="editItem(${item.id})"><i class="fas fa-edit"></i></button>
                <button class="delete" onclick="deleteItem(${item.id})"><i class="fas fa-trash"></i></button>
            </div>
        `;
        itemsList.appendChild(itemElement);
    });
}

/**
 * Volta a exibir todos os itens (remove filtros)
 */
function showAllItems() {
    renderItems();
}

// MODAIS DE CONFIRMAÇÃO
// ==========================================================================

/**
 * Abre o modal de confirmação para remoção de unidade
 * @param {number} itemId - ID do item
 * @param {string} itemName - Nome do item
 * @param {Function} callback - Função a ser executada após confirmação
 */
function openConfirmModal(itemId, itemName, callback) {
    currentItemId = itemId;
    removeUnitCallback = callback;
    
    // Atualiza a mensagem com o nome do item
    document.getElementById('confirmMessage').textContent = 
        `Deseja remover uma unidade de ${itemName}?`;
    
    // Exibe o modal
    document.getElementById('confirmRemoveModal').style.display = 'flex';
}

/**
 * Fecha o modal de confirmação
 */
function closeConfirmModal() {
    document.getElementById('confirmRemoveModal').style.display = 'none';
    currentItemId = null;
    removeUnitCallback = null;
}

/**
 * Confirma a remoção da unidade
 */
function confirmRemoveUnit() {
    if (removeUnitCallback && currentItemId) {
        removeUnitCallback(currentItemId);
    }
    closeConfirmModal();
}

// UTILITÁRIOS
// ==========================================================================

/**
 * Formata uma string de data para o formato brasileiro
 * @param {string} dateString - Data no formato ISO (YYYY-MM-DD)
 * @returns {string} Data formatada (DD/MM/YYYY)
 */
function formatDate(dateString) {
    const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('pt-BR', options);
}

/**
 * Exibe uma notificação temporária na interface
 * @param {string} message - Mensagem a ser exibida
 * @param {string} type - Tipo de notificação ('success', 'error', 'info')
 */
function showNotification(message, type = 'info') {
    // Cria o elemento da notificação
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Adiciona ao documento
    document.body.appendChild(notification);
    
    // Animação de entrada
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Remove automaticamente após 5 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 300);
        }
    }, 5000);
}

// CONFIGURAÇÃO DE EVENTOS
// ==========================================================================

// Configura o evento de clique no botão de alternância de tema
document.getElementById('themeToggle').addEventListener('click', toggleTheme);

// Configura o evento de clique no botão flutuante de alertas
document.addEventListener('DOMContentLoaded', function() {
    const alertButton = document.getElementById('alertFloatingBtn');
    if (alertButton) {
        alertButton.addEventListener('click', openAlertsModal);
    }
    
    // Esconde inicialmente o botão de alertas
    alertButton.style.display = 'none';
});

// Fecha modais ao clicar fora deles
window.onclick = function(event) {
    const modal = document.getElementById('addItemModal');
    if (event.target === modal) {
        closeAddItemModal();
    }
    
    const alertsModal = document.getElementById('alertsModal');
    if (event.target === alertsModal) {
        closeAlertsModal();
    }
    
    const confirmModal = document.getElementById('confirmRemoveModal');
    if (event.target === confirmModal) {
        closeConfirmModal();
    }
}

// INICIALIZAÇÃO DA APLICAÇÃO
// ==========================================================================

// Inicializa o tema quando o documento é carregado
document.addEventListener('DOMContentLoaded', initTheme);