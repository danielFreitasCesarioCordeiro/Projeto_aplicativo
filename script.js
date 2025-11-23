// Gerenciamento de Dados
let pagamentos = JSON.parse(localStorage.getItem('pagamentos')) || [];
let aniversarios = JSON.parse(localStorage.getItem('aniversarios')) || [];

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    inicializarTabs();
    atualizarInterface();
    verificarNotificacoes();
});

// Sistema de Tabs
function inicializarTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remover active de todos
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            // Adicionar active no clicado
            this.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

// Funções de Pagamento
function adicionarPagamento() {
    const descricao = document.getElementById('pagamento-descricao').value.trim();
    const dia = parseInt(document.getElementById('pagamento-dia').value);
    const valor = parseFloat(document.getElementById('pagamento-valor').value);
    
    if (!descricao || !dia || dia < 1 || dia > 31) {
        alert('Por favor, preencha a descrição e um dia válido (1-31)');
        return;
    }
    
    const pagamento = {
        id: Date.now(),
        descricao: descricao,
        dia: dia,
        valor: valor || null
    };
    
    pagamentos.push(pagamento);
    salvarPagamentos();
    
    // Limpar campos
    document.getElementById('pagamento-descricao').value = '';
    document.getElementById('pagamento-dia').value = '';
    document.getElementById('pagamento-valor').value = '';
    
    atualizarInterface();
}

function removerPagamento(id) {
    if (confirm('Deseja realmente remover este pagamento?')) {
        pagamentos = pagamentos.filter(p => p.id !== id);
        salvarPagamentos();
        atualizarInterface();
    }
}

function salvarPagamentos() {
    localStorage.setItem('pagamentos', JSON.stringify(pagamentos));
}

// Funções de Aniversário
function adicionarAniversario() {
    const nome = document.getElementById('aniversario-nome').value.trim();
    const data = document.getElementById('aniversario-data').value;
    
    if (!nome || !data) {
        alert('Por favor, preencha o nome e a data');
        return;
    }
    
    const aniversario = {
        id: Date.now(),
        nome: nome,
        data: data
    };
    
    aniversarios.push(aniversario);
    salvarAniversarios();
    
    // Limpar campos
    document.getElementById('aniversario-nome').value = '';
    document.getElementById('aniversario-data').value = '';
    
    atualizarInterface();
}

function removerAniversario(id) {
    if (confirm('Deseja realmente remover este aniversário?')) {
        aniversarios = aniversarios.filter(a => a.id !== id);
        salvarAniversarios();
        atualizarInterface();
    }
}

function salvarAniversarios() {
    localStorage.setItem('aniversarios', JSON.stringify(aniversarios));
}

// Cálculo de Dias
function calcularDiasAtePagamento(dia) {
    const hoje = new Date();
    const diaAtual = hoje.getDate();
    const mesAtual = hoje.getMonth();
    const anoAtual = hoje.getFullYear();
    
    let proximoPagamento = new Date(anoAtual, mesAtual, dia);
    
    if (proximoPagamento < hoje) {
        proximoPagamento = new Date(anoAtual, mesAtual + 1, dia);
    }
    
    const diffTime = proximoPagamento - hoje;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
}

function calcularDiasAteAniversario(dataStr) {
    const hoje = new Date();
    const [ano, mes, dia] = dataStr.split('-').map(Number);
    
    let proximoAniversario = new Date(hoje.getFullYear(), mes - 1, dia);
    
    if (proximoAniversario < hoje) {
        proximoAniversario = new Date(hoje.getFullYear() + 1, mes - 1, dia);
    }
    
    const diffTime = proximoAniversario - hoje;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const idade = hoje.getFullYear() - ano;
    const proximaIdade = proximoAniversario.getFullYear() - ano;
    
    return { dias: diffDays, idade: proximaIdade };
}

function formatarData(dataStr) {
    const [ano, mes, dia] = dataStr.split('-');
    return `${dia}/${mes}`;
}

// Atualização da Interface
function atualizarInterface() {
    atualizarListaPagamentos();
    atualizarListaAniversarios();
    atualizarAlertas();
}

function atualizarListaPagamentos() {
    const lista = document.getElementById('lista-pagamentos');
    
    if (pagamentos.length === 0) {
        lista.innerHTML = '<div class="vazio">Nenhum pagamento cadastrado</div>';
        return;
    }
    
    // Ordenar por dias restantes
    const pagamentosOrdenados = [...pagamentos].sort((a, b) => {
        return calcularDiasAtePagamento(a.dia) - calcularDiasAtePagamento(b.dia);
    });
    
    lista.innerHTML = pagamentosOrdenados.map(p => {
        const dias = calcularDiasAtePagamento(p.dia);
        let classeUrgencia = '';
        let textoDias = '';
        
        if (dias === 0) {
            classeUrgencia = 'urgente';
            textoDias = 'HOJE';
        } else if (dias === 1) {
            classeUrgencia = 'urgente';
            textoDias = 'AMANHÃ';
        } else if (dias <= 3) {
            classeUrgencia = 'urgente';
            textoDias = `${dias} dias`;
        } else if (dias <= 7) {
            classeUrgencia = 'proximo';
            textoDias = `${dias} dias`;
        } else {
            textoDias = `${dias} dias`;
        }
        
        return `
            <div class="item">
                <div class="item-info">
                    <div class="item-titulo">${p.descricao}</div>
                    <div class="item-detalhes">
                        Vencimento: Dia ${p.dia} do mês
                        ${p.valor ? ` • R$ ${p.valor.toFixed(2)}` : ''}
                    </div>
                </div>
                <span class="item-dias ${classeUrgencia}">${textoDias}</span>
                <button class="btn-remover" onclick="removerPagamento(${p.id})">✕</button>
            </div>
        `;
    }).join('');
}

function atualizarListaAniversarios() {
    const lista = document.getElementById('lista-aniversarios');
    
    if (aniversarios.length === 0) {
        lista.innerHTML = '<div class="vazio">Nenhum aniversário cadastrado</div>';
        return;
    }
    
    // Ordenar por dias restantes
    const aniversariosOrdenados = [...aniversarios].sort((a, b) => {
        return calcularDiasAteAniversario(a.data).dias - calcularDiasAteAniversario(b.data).dias;
    });
    
    lista.innerHTML = aniversariosOrdenados.map(a => {
        const info = calcularDiasAteAniversario(a.data);
        const dias = info.dias;
        const idade = info.idade;
        let classeUrgencia = '';
        let textoDias = '';
        
        if (dias === 0) {
            classeUrgencia = 'urgente';
            textoDias = 'HOJE';
        } else if (dias === 1) {
            classeUrgencia = 'urgente';
            textoDias = 'AMANHÃ';
        } else if (dias <= 7) {
            classeUrgencia = 'proximo';
            textoDias = `${dias} dias`;
        } else {
            textoDias = `${dias} dias`;
        }
        
        return `
            <div class="item">
                <div class="item-info">
                    <div class="item-titulo">${a.nome}</div>
                    <div class="item-detalhes">
                        ${formatarData(a.data)} • ${idade} anos
                    </div>
                </div>
                <span class="item-dias ${classeUrgencia}">${textoDias}</span>
                <button class="btn-remover" onclick="removerAniversario(${a.id})">✕</button>
            </div>
        `;
    }).join('');
}

function atualizarAlertas() {
    atualizarAlertasPagamentos();
    atualizarAlertasAniversarios();
}

function atualizarAlertasPagamentos() {
    const alertasDiv = document.getElementById('alertas-pagamentos');
    const alertas = [];
    
    pagamentos.forEach(p => {
        const dias = calcularDiasAtePagamento(p.dia);
        
        if (dias === 0) {
            alertas.push({
                tipo: 'urgente',
                mensagem: `⚠️ Pagamento HOJE: ${p.descricao}${p.valor ? ` - R$ ${p.valor.toFixed(2)}` : ''}`
            });
        } else if (dias === 1) {
            alertas.push({
                tipo: 'urgente',
                mensagem: `⚠️ Pagamento AMANHÃ: ${p.descricao}${p.valor ? ` - R$ ${p.valor.toFixed(2)}` : ''}`
            });
        } else if (dias <= 3) {
            alertas.push({
                tipo: 'proximo',
                mensagem: `⏰ Faltam ${dias} dias: ${p.descricao}`
            });
        }
    });
    
    if (alertas.length === 0) {
        alertasDiv.innerHTML = '';
    } else {
        alertasDiv.innerHTML = alertas.map(a => 
            `<div class="alerta ${a.tipo}">${a.mensagem}</div>`
        ).join('');
    }
}

function atualizarAlertasAniversarios() {
    const alertasDiv = document.getElementById('alertas-aniversarios');
    const alertas = [];
    
    aniversarios.forEach(a => {
        const info = calcularDiasAteAniversario(a.data);
        const dias = info.dias;
        
        if (dias === 0) {
            alertas.push({
                tipo: 'hoje',
                mensagem: `🎉 HOJE é aniversário de ${a.nome}! ${info.idade} anos!`
            });
        } else if (dias === 1) {
            alertas.push({
                tipo: 'urgente',
                mensagem: `🎂 AMANHÃ é aniversário de ${a.nome}!`
            });
        } else if (dias <= 7) {
            alertas.push({
                tipo: 'proximo',
                mensagem: `📅 Faltam ${dias} dias para o aniversário de ${a.nome}`
            });
        }
    });
    
    if (alertas.length === 0) {
        alertasDiv.innerHTML = '';
    } else {
        alertasDiv.innerHTML = alertas.map(a => 
            `<div class="alerta ${a.tipo}">${a.mensagem}</div>`
        ).join('');
    }
}

// Verificação de Notificações
function verificarNotificacoes() {
    // Verificar pagamentos
    pagamentos.forEach(p => {
        const dias = calcularDiasAtePagamento(p.dia);
        if (dias === 0) {
            mostrarNotificacao('Pagamento Hoje', `${p.descricao}${p.valor ? ` - R$ ${p.valor.toFixed(2)}` : ''}`);
        }
    });
    
    // Verificar aniversários
    aniversarios.forEach(a => {
        const info = calcularDiasAteAniversario(a.data);
        if (info.dias === 0) {
            mostrarNotificacao('Aniversário Hoje', `${a.nome} está fazendo ${info.idade} anos! 🎉`);
        }
    });
}

function mostrarNotificacao(titulo, mensagem) {
    // Verificar se o navegador suporta notificações
    if (!("Notification" in window)) {
        return;
    }
    
    // Pedir permissão se necessário
    if (Notification.permission === "granted") {
        new Notification(titulo, { body: mensagem });
    } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                new Notification(titulo, { body: mensagem });
            }
        });
    }
}

// Atualizar a cada minuto
setInterval(atualizarInterface, 60000);
