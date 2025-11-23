// Gerenciamento de Dados
let pagamentos = JSON.parse(localStorage.getItem('pagamentos')) || [];
let aniversarios = JSON.parse(localStorage.getItem('aniversarios')) || [];

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    inicializarTabs();
    atualizarInterface();
    verificarNotificacoes();
    verificarMensagensPendentes();
    criarBotaoEnvioAutomatico();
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
    const telefone = document.getElementById('pagamento-telefone').value.trim();
    const email = document.getElementById('pagamento-email').value.trim();
    
    if (!descricao || !dia || dia < 1 || dia > 31) {
        alert('Por favor, preencha a descrição e um dia válido (1-31)');
        return;
    }
    
    const pagamento = {
        id: Date.now(),
        descricao: descricao,
        dia: dia,
        valor: valor || null,
        telefone: telefone || null,
        email: email || null
    };
    
    pagamentos.push(pagamento);
    salvarPagamentos();
    
    // Limpar campos
    document.getElementById('pagamento-descricao').value = '';
    document.getElementById('pagamento-dia').value = '';
    document.getElementById('pagamento-valor').value = '';
    document.getElementById('pagamento-telefone').value = '';
    document.getElementById('pagamento-email').value = '';
    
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
    const parentesco = document.getElementById('aniversario-parentesco').value;
    const telefone = document.getElementById('aniversario-telefone').value.trim();
    const email = document.getElementById('aniversario-email').value.trim();
    
    if (!nome || !data) {
        alert('Por favor, preencha o nome e a data');
        return;
    }
    
    if (!parentesco) {
        alert('Por favor, selecione o parentesco');
        return;
    }
    
    if (!telefone && !email) {
        alert('Por favor, preencha pelo menos um contato (telefone ou email)');
        return;
    }
    
    const aniversario = {
        id: Date.now(),
        nome: nome,
        data: data,
        parentesco: parentesco,
        telefone: telefone || null,
        email: email || null
    };
    
    aniversarios.push(aniversario);
    salvarAniversarios();
    
    // Limpar campos
    document.getElementById('aniversario-nome').value = '';
    document.getElementById('aniversario-data').value = '';
    document.getElementById('aniversario-parentesco').value = '';
    document.getElementById('aniversario-telefone').value = '';
    document.getElementById('aniversario-email').value = '';
    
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
        
        const parentescoEmoji = obterEmojiParentesco(a.parentesco);
        const parentescoTexto = obterTextoParentesco(a.parentesco);
        
        const botoesContato = `
            <div class="botoes-contato">
                ${a.telefone ? `<button class="btn-whatsapp" onclick="enviarWhatsApp('${a.telefone}', '${a.nome}', 'aniversario', ${dias}, '${a.parentesco}')" title="Enviar mensagem WhatsApp">💬 WhatsApp</button>` : ''}
                ${a.email ? `<button class="btn-email" onclick="enviarEmail('${a.email}', '${a.nome}', 'aniversario', ${dias}, '${a.parentesco}')" title="Enviar email">✉️ Email</button>` : ''}
            </div>
        `;
        
        return `
            <div class="item">
                <div class="item-info">
                    <div class="item-titulo">${parentescoEmoji} ${a.nome}</div>
                    <div class="item-detalhes">
                        ${parentescoTexto} • ${formatarData(a.data)} • ${idade} anos
                    </div>
                    ${(a.telefone || a.email) ? botoesContato : ''}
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

// Funções de Parentesco
function obterEmojiParentesco(parentesco) {
    const emojis = {
        'pai': '👨', 'mae': '👩', 'irmao': '👦', 'irma': '👧',
        'filho': '👶', 'filha': '👶', 'avo': '👴', 'avoa': '👵',
        'tio': '🧔', 'tia': '👱‍♀️', 'primo': '👨‍🦱', 'prima': '👩‍🦱',
        'sobrinho': '👦', 'sobrinha': '👧', 'neto': '👶', 'neta': '👶',
        'marido': '🤵', 'esposa': '👰', 'namorado': '💑', 'namorada': '💑',
        'noivo': '💍', 'noiva': '💍',
        'amigo': '👤', 'amiga': '👤', 'melhor_amigo': '⭐', 'melhor_amiga': '⭐',
        'cunhado': '🧑', 'cunhada': '👩', 'sogro': '👨‍🦳', 'sogra': '👩‍🦳',
        'genro': '🤵', 'nora': '👰',
        'padrinho': '🤵', 'madrinha': '👰', 'afilhado': '👦', 'afilhada': '👧',
        'colega': '👥', 'vizinho': '🏠', 'vizinha': '🏠',
        'cliente': '💼', 'chefe': '👔', 'funcionario': '👨‍💼', 
        'colega_trabalho': '💻', 'parceiro': '🤝',
        'professor': '👨‍🏫', 'aluno': '🎓', 'mentor': '🧑‍🏫',
        'outro': '👤'
    };
    return emojis[parentesco] || '👤';
}

function obterTextoParentesco(parentesco) {
    const textos = {
        'pai': 'Pai', 'mae': 'Mãe', 'irmao': 'Irmão', 'irma': 'Irmã',
        'filho': 'Filho', 'filha': 'Filha', 'avo': 'Avô', 'avoa': 'Avó',
        'tio': 'Tio', 'tia': 'Tia', 'primo': 'Primo', 'prima': 'Prima',
        'sobrinho': 'Sobrinho', 'sobrinha': 'Sobrinha', 'neto': 'Neto', 'neta': 'Neta',
        'marido': 'Marido', 'esposa': 'Esposa', 'namorado': 'Namorado', 'namorada': 'Namorada',
        'noivo': 'Noivo', 'noiva': 'Noiva',
        'amigo': 'Amigo', 'amiga': 'Amiga', 'melhor_amigo': 'Melhor Amigo', 'melhor_amiga': 'Melhor Amiga',
        'cunhado': 'Cunhado', 'cunhada': 'Cunhada', 'sogro': 'Sogro', 'sogra': 'Sogra',
        'genro': 'Genro', 'nora': 'Nora',
        'padrinho': 'Padrinho', 'madrinha': 'Madrinha', 'afilhado': 'Afilhado', 'afilhada': 'Afilhada',
        'colega': 'Colega', 'vizinho': 'Vizinho', 'vizinha': 'Vizinha',
        'cliente': 'Cliente', 'chefe': 'Chefe', 'funcionario': 'Funcionário',
        'colega_trabalho': 'Colega de Trabalho', 'parceiro': 'Parceiro',
        'professor': 'Professor', 'aluno': 'Aluno', 'mentor': 'Mentor',
        'outro': 'Outro'
    };
    return textos[parentesco] || 'Pessoa';
}

function obterTratamento(parentesco) {
    const tratamentos = {
        'pai': 'querido pai', 'mae': 'querida mãe', 'irmao': 'mano', 'irma': 'mana',
        'filho': 'filho querido', 'filha': 'filha querida', 'avo': 'vovô', 'avoa': 'vovó',
        'tio': 'tio', 'tia': 'tia', 'primo': 'primo', 'prima': 'prima',
        'sobrinho': 'sobrinho', 'sobrinha': 'sobrinha', 'neto': 'netinho', 'neta': 'netinha',
        'marido': 'amor', 'esposa': 'amor', 'namorado': 'amor', 'namorada': 'amor',
        'noivo': 'amor', 'noiva': 'amor',
        'amigo': 'amigo', 'amiga': 'amiga', 'melhor_amigo': 'melhor amigo', 'melhor_amiga': 'melhor amiga',
        'cunhado': 'cunhado', 'cunhada': 'cunhada', 'sogro': 'sogro', 'sogra': 'sogra',
        'genro': 'genro', 'nora': 'nora',
        'padrinho': 'padrinho', 'madrinha': 'madrinha', 'afilhado': 'afilhado', 'afilhada': 'afilhada',
        'colega': 'colega', 'vizinho': 'vizinho', 'vizinha': 'vizinha',
        'cliente': 'cliente', 'chefe': 'chefe', 'funcionario': 'funcionário',
        'colega_trabalho': 'colega', 'parceiro': 'parceiro',
        'professor': 'professor', 'aluno': 'aluno', 'mentor': 'mentor',
        'outro': ''
    };
    return tratamentos[parentesco] || '';
}

// Funções de Envio de Mensagens
function enviarWhatsApp(telefone, nome, tipo, dias, parentesco = '') {
    let mensagem = '';
    const tratamento = obterTratamento(parentesco);
    
    if (tipo === 'aniversario') {
        if (dias === 0) {
            if (tratamento) {
                mensagem = `Olá, ${tratamento}! 🎉🎂 Feliz aniversário! Desejo um dia maravilhoso e cheio de felicidades! Você é muito especial! 🎁✨`;
            } else {
                mensagem = `Olá ${nome}! 🎉🎂 Feliz aniversário! Desejo um dia maravilhoso e cheio de felicidades! 🎁✨`;
            }
        } else if (dias === 1) {
            if (tratamento) {
                mensagem = `Olá, ${tratamento}! 🎉 Vim desejar um feliz aniversário antecipado! Amanhã é o seu dia especial! 🎂🎁`;
            } else {
                mensagem = `Olá ${nome}! 🎉 Vim desejar um feliz aniversário antecipado! Amanhã é o seu dia especial! 🎂🎁`;
            }
        } else {
            mensagem = `Olá ${nome}! Seu aniversário está chegando (faltam ${dias} dias)! Já estou na expectativa para comemorar! 🎉`;
        }
    }
    
    // Formatar telefone (remover caracteres especiais)
    const telefoneFormatado = telefone.replace(/\D/g, '');
    
    // Codificar mensagem para URL
    const mensagemCodificada = encodeURIComponent(mensagem);
    
    // Abrir WhatsApp
    window.open(`https://wa.me/55${telefoneFormatado}?text=${mensagemCodificada}`, '_blank');
}

function enviarEmail(email, nome, tipo, dias, parentesco = '') {
    let assunto = '';
    let corpo = '';
    const tratamento = obterTratamento(parentesco);
    
    if (tipo === 'aniversario') {
        if (dias === 0) {
            assunto = `Feliz Aniversário, ${nome}!`;
            if (tratamento) {
                corpo = `Olá, ${tratamento}!\n\n🎉🎂 Feliz aniversário! \n\nDesejo um dia maravilhoso e cheio de felicidades!\nVocê é muito especial e merece todas as coisas boas!\nQue este novo ano de vida seja repleto de conquistas, saúde e momentos especiais!\n\n🎁✨ Com muito carinho!`;
            } else {
                corpo = `Olá ${nome}!\n\n🎉🎂 Feliz aniversário! \n\nDesejo um dia maravilhoso e cheio de felicidades!\nQue este novo ano de vida seja repleto de conquistas, saúde e momentos especiais!\n\n🎁✨ Um grande abraço!`;
            }
        } else if (dias === 1) {
            assunto = `Feliz Aniversário Antecipado, ${nome}!`;
            corpo = `Olá ${nome}!\n\n🎉 Vim desejar um feliz aniversário antecipado!\nAmanhã é o seu dia especial!\n\n🎂🎁 Aproveite muito!`;
        } else {
            assunto = `Seu aniversário está chegando!`;
            corpo = `Olá ${nome}!\n\nSeu aniversário está chegando (faltam ${dias} dias)!\nJá estou na expectativa para comemorar!\n\n🎉 Até lá!`;
        }
    }
    
    // Codificar para URL
    const assuntoCodificado = encodeURIComponent(assunto);
    const corpoCodificado = encodeURIComponent(corpo);
    
    // Abrir cliente de email
    window.location.href = `mailto:${email}?subject=${assuntoCodificado}&body=${corpoCodificado}`;
}

// Sistema de Envio Automático
let mensagensPendentes = [];

function verificarMensagensPendentes() {
    mensagensPendentes = [];
    
    // Verificar aniversários
    aniversarios.forEach(a => {
        if (!a.telefone && !a.email) return;
        
        const info = calcularDiasAteAniversario(a.data);
        const dias = info.dias;
        
        // Verificar se já foi enviado hoje
        const enviadosHoje = JSON.parse(localStorage.getItem('mensagensEnviadas') || '{}');
        const chave = `aniversario_${a.id}_${new Date().toDateString()}`;
        
        if (enviadosHoje[chave]) return;
        
        if (dias === 0 || dias === 1 || dias <= 7) {
            let mensagem = '';
            const tratamento = obterTratamento(a.parentesco || '');
            
            if (dias === 0) {
                if (tratamento) {
                    mensagem = `Olá, ${tratamento}! 🎉🎂 Feliz aniversário! Desejo um dia maravilhoso e cheio de felicidades! Você é muito especial! 🎁✨`;
                } else {
                    mensagem = `Olá ${a.nome}! 🎉🎂 Feliz aniversário! Desejo um dia maravilhoso e cheio de felicidades! 🎁✨`;
                }
            } else if (dias === 1) {
                if (tratamento) {
                    mensagem = `Olá, ${tratamento}! 🎉 Vim desejar um feliz aniversário antecipado! Amanhã é o seu dia especial! 🎂🎁`;
                } else {
                    mensagem = `Olá ${a.nome}! 🎉 Vim desejar um feliz aniversário antecipado! Amanhã é o seu dia especial! 🎂🎁`;
                }
            } else {
                mensagem = `Olá ${a.nome}! Seu aniversário está chegando (faltam ${dias} dias)! Já estou na expectativa para comemorar! 🎉`;
            }
            
            mensagensPendentes.push({
                id: a.id,
                tipo: 'aniversario',
                nome: a.nome,
                telefone: a.telefone,
                email: a.email,
                mensagem: mensagem,
                dias: dias,
                urgencia: dias <= 1 ? 'alta' : 'normal'
            });
        }
    });
    
    atualizarBotaoEnvioAutomatico();
}

function criarBotaoEnvioAutomatico() {
    const botaoExistente = document.getElementById('btn-envio-automatico');
    if (botaoExistente) return;
    
    const botao = document.createElement('button');
    botao.id = 'btn-envio-automatico';
    botao.className = 'btn-envio-auto';
    botao.style.display = 'none';
    botao.innerHTML = '📤 Envio Automático <span class="badge">0</span>';
    botao.onclick = abrirModalEnvio;
    
    document.body.appendChild(botao);
}

function atualizarBotaoEnvioAutomatico() {
    const botao = document.getElementById('btn-envio-automatico');
    if (!botao) return;
    
    const quantidade = mensagensPendentes.length;
    
    if (quantidade > 0) {
        botao.style.display = 'block';
        botao.querySelector('.badge').textContent = quantidade;
    } else {
        botao.style.display = 'none';
    }
}

function abrirModalEnvio() {
    const modal = document.getElementById('modal-envio');
    const modalMensagens = document.getElementById('modal-mensagens');
    
    if (mensagensPendentes.length === 0) {
        alert('Não há mensagens pendentes para envio.');
        return;
    }
    
    modalMensagens.innerHTML = mensagensPendentes.map(m => `
        <div class="mensagem-item">
            <strong>📱 ${m.nome}</strong>
            <div style="font-size: 0.9em; color: #666; margin-top: 5px;">
                ${m.telefone ? `WhatsApp: ${m.telefone}` : ''}
                ${m.email ? ` | Email: ${m.email}` : ''}
            </div>
            <div class="mensagem-preview">${m.mensagem}</div>
        </div>
    `).join('');
    
    modal.classList.add('active');
}

function fecharModal() {
    const modal = document.getElementById('modal-envio');
    modal.classList.remove('active');
}

function confirmarEnvioAutomatico() {
    if (mensagensPendentes.length === 0) {
        fecharModal();
        return;
    }
    
    let enviadas = 0;
    const enviadosHoje = JSON.parse(localStorage.getItem('mensagensEnviadas') || '{}');
    
    mensagensPendentes.forEach(m => {
        // Registrar como enviada
        const chave = `${m.tipo}_${m.id}_${new Date().toDateString()}`;
        enviadosHoje[chave] = {
            data: new Date().toISOString(),
            nome: m.nome,
            mensagem: m.mensagem
        };
        
        // Enviar pelo WhatsApp (abre em nova aba)
        if (m.telefone) {
            const telefoneFormatado = m.telefone.replace(/\D/g, '');
            const mensagemCodificada = encodeURIComponent(m.mensagem);
            
            setTimeout(() => {
                window.open(`https://wa.me/55${telefoneFormatado}?text=${mensagemCodificada}`, '_blank');
            }, enviadas * 1000); // Delay para não abrir todas de uma vez
            
            enviadas++;
        }
        
        // Enviar por email
        if (m.email) {
            const assunto = m.dias === 0 ? `Feliz Aniversário, ${m.nome}!` : `Mensagem de Aniversário`;
            const assuntoCodificado = encodeURIComponent(assunto);
            const corpoCodificado = encodeURIComponent(m.mensagem);
            
            setTimeout(() => {
                window.open(`mailto:${m.email}?subject=${assuntoCodificado}&body=${corpoCodificado}`, '_blank');
            }, enviadas * 1000);
            
            enviadas++;
        }
    });
    
    // Salvar registros de envio
    localStorage.setItem('mensagensEnviadas', JSON.stringify(enviadosHoje));
    
    // Limpar pendentes
    mensagensPendentes = [];
    atualizarBotaoEnvioAutomatico();
    
    fecharModal();
    
    alert(`✅ ${enviadas} mensagem(ns) em processo de envio!\n\nAs abas do WhatsApp e/ou email serão abertas automaticamente.`);
}

// Atualizar a cada minuto
setInterval(() => {
    atualizarInterface();
    verificarMensagensPendentes();
}, 60000);
