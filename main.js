import { LayoutManager } from './modules/layout/LayoutManager.js';
import { AtendimentoService } from './modules/atendimento/AtendimentoService.js';

// Instância do gerenciador de layout
const layoutManager = new LayoutManager();

/**
 * Inicializa a aplicação quando o DOM estiver carregado
 */
document.addEventListener('DOMContentLoaded', () => {
    // Inicializa o gerenciador de layout
    layoutManager.init();

    // Configura o botão de novo atendimento
    const novoAtendimentoBtn = document.getElementById('btn-novo-atendimento');
    if (novoAtendimentoBtn) {
        novoAtendimentoBtn.addEventListener('click', () => {
            window.location.href = '../pages/atendimento.html';
        });
    }

    // Configura o botão de exportar
    const exportarBtn = document.getElementById('btn-exportar');
    if (exportarBtn) {
        exportarBtn.addEventListener('click', exportarAtendimentos);
    }

    // Configura o botão de pesquisa
    const pesquisarBtn = document.getElementById('btn-pesquisar');
    if (pesquisarBtn) {
        pesquisarBtn.addEventListener('click', () => {
            const filtros = {
                nome: document.getElementById('filtro-nome').value,
                cpf: document.getElementById('filtro-cpf').value,
                status: document.getElementById('filtro-status').value,
                dataInicio: document.getElementById('filtro-data-inicio').value,
                dataFim: document.getElementById('filtro-data-fim').value
            };

            pesquisarAtendimentos(filtros);
        });
    }

    // Configura o botão de limpar
    const limparBtn = document.getElementById('btn-limpar');
    if (limparBtn) {
        limparBtn.addEventListener('click', () => {
            document.getElementById('filtro-nome').value = '';
            document.getElementById('filtro-cpf').value = '';
            document.getElementById('filtro-data-inicio').value = '';
            document.getElementById('filtro-data-fim').value = '';
            document.getElementById('filtro-status').value = '';

            // Recarrega todos os atendimentos
            carregarAtendimentosRecentes();
        });
    }

    // Configura o botão de gerar relatório
    const gerarRelatorioBtn = document.getElementById('btn-gerar-relatorio');
    if (gerarRelatorioBtn) {
        gerarRelatorioBtn.addEventListener('click', gerarRelatorio);
    }

    // Carrega atendimentos recentes
    carregarAtendimentosRecentes();
});

/**
 * Carrega os atendimentos recentes
 */
async function carregarAtendimentosRecentes() {
    try {
        const corpoTabela = document.getElementById('corpo-tabela-atendimentos');
        corpoTabela.innerHTML = '<tr><td colspan="8" class="loading"><i class="fas fa-spinner fa-spin"></i> Carregando atendimentos...</td></tr>';

        const atendimentos = await AtendimentoService.listarRecentes();

        // Atualiza totais
        document.getElementById('total-atendimentos').textContent = atendimentos.length;
        document.getElementById('badge-atendimentos').textContent = atendimentos.length;

        // Renderiza tabela
        renderizarTabela(atendimentos);
    } catch (error) {
        console.error('Erro ao carregar atendimentos recentes:', error);
        const corpoTabela = document.getElementById('corpo-tabela-atendimentos');
        corpoTabela.innerHTML = `<tr><td colspan="8" class="error-message"><i class="fas fa-exclamation-circle"></i> Erro ao carregar atendimentos: ${error.message}</td></tr>`;
    }
}

/**
 * Renderiza a tabela de atendimentos
 * @param {Array} atendimentos - Array de atendimentos
 */
function renderizarTabela(atendimentos) {
    const corpoTabela = document.getElementById('corpo-tabela-atendimentos');

    if (atendimentos.length === 0) {
        corpoTabela.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 20px;">Nenhum atendimento encontrado.</td></tr>';
        return;
    }

    let html = '';

    atendimentos.forEach(atendimento => {
        let classeStatus = '';
        let textoStatus = '';

        switch(atendimento.situacao) {
            case 'pendente':
                classeStatus = 'status-pendente';
                textoStatus = 'Pendente';
                break;
            case 'andamento':
                classeStatus = 'status-andamento';
                textoStatus = 'Em Andamento';
                break;
            case 'concluido':
                classeStatus = 'status-concluido';
                textoStatus = 'Concluído';
                break;
        }

        html += `
            <tr>
                <td>${atendimento.registro}</td>
                <td>${formatarData(atendimento.data)}</td>
                <td>${atendimento.usuario}</td>
                <td>${atendimento.cidadao}</td>
                <td>${atendimento.responsavel || '—'}</td>
                <td>${atendimento.tipoPessoa}</td>
                <td><span class="status ${classeStatus}">${textoStatus}</span></td>
                <td>
                    <button class="btn-action btn-visualizar" data-id="${atendimento.id}">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-action btn-editar" data-id="${atendimento.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-excluir" data-id="${atendimento.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    corpoTabela.innerHTML = html;

    // Adiciona event listeners aos botões de ação
    document.querySelectorAll('.btn-visualizar').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            visualizarAtendimento(id);
        });
    });

    document.querySelectorAll('.btn-editar').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            editarAtendimento(id);
        });
    });

    document.querySelectorAll('.btn-excluir').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            excluirAtendimento(id);
        });
    });
}

/**
 * Formata uma data para o formato brasileiro
 * @param {string} dataString - Data no formato ISO
 * @returns {string} - Data formatada
 */
function formatarData(dataString) {
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR');
}

/**
 * Pesquisa atendimentos com base nos filtros
 * @param {Object} filtros - Objeto com os filtros de pesquisa
 */
async function pesquisarAtendimentos(filtros) {
    try {
        const corpoTabela = document.getElementById('corpo-tabela-atendimentos');
        corpoTabela.innerHTML = '<tr><td colspan="8" class="loading"><i class="fas fa-spinner fa-spin"></i> Pesquisando atendimentos...</td></tr>';

        const resultados = await AtendimentoService.pesquisar(filtros);

        // Atualiza totais
        document.getElementById('total-atendimentos').textContent = resultados.length;

        // Renderiza tabela
        renderizarTabela(resultados);
    } catch (error) {
        console.error('Erro na pesquisa:', error);
        const corpoTabela = document.getElementById('corpo-tabela-atendimentos');
        corpoTabela.innerHTML = `<tr><td colspan="8" class="error-message"><i class="fas fa-exclamation-circle"></i> Erro na pesquisa: ${error.message}</td></tr>`;
    }
}

/**
 * Visualiza os detalhes de um atendimento
 * @param {number} id - ID do atendimento
 */
async function visualizarAtendimento(id) {
    try {
        const atendimento = await AtendimentoService.buscarPorId(id);

        if (atendimento) {
            // Preenche o modal de detalhes
            const detalhesDiv = document.getElementById('detalhes-conteudo');
            detalhesDiv.innerHTML = `
                <div class="detalhes-item">
                    <h3>Registro</h3>
                    <p>${atendimento.registro}</p>
                </div>
                <div class="detalhes-item">
                    <h3>Data</h3>
                    <p>${formatarData(atendimento.data)}</p>
                </div>
                <div class="detalhes-item">
                    <h3>Usuário</h3>
                    <p>${atendimento.usuario}</p>
                </div>
                <div class="detalhes-item">
                    <h3>Cidadão</h3>
                    <p>${atendimento.cidadao}</p>
                </div>
                <div class="detalhes-item">
                    <h3>Responsável/Família</h3>
                    <p>${atendimento.responsavel || '—'}</p>
                </div>
                <div class="detalhes-item">
                    <h3>Tipo de Pessoa</h3>
                    <p>${atendimento.tipoPessoa}</p>
                </div>
                <div class="detalhes-item">
                    <h3>Situação</h3>
                    <p><span class="status status-${atendimento.situacao}">${formatStatus(atendimento.situacao)}</span></p>
                </div>
                <div class="detalhes-item" style="grid-column: 1 / -1; display: flex; gap: 0.5rem;">
                    <button class="btn btn--success">
                        <i class="fas fa-print"></i> Imprimir
                    </button>
                    <button class="btn btn--primary">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                </div>
            `;

            // Abre o modal
            layoutManager.openModal();
        } else {
            layoutManager.showError('Atendimento não encontrado!');
        }
    } catch (error) {
        console.error('Erro ao carregar detalhes do atendimento:', error);
        layoutManager.showError('Ocorreu um erro ao carregar os detalhes do atendimento.');
    }
}

/**
 * Formata o status para exibição
 * @param {string} status - Status do atendimento
 * @returns {string} - Status formatado
 */
function formatStatus(status) {
    const statusMap = {
        'concluido': 'Concluído',
        'pendente': 'Pendente',
        'andamento': 'Em Andamento'
    };
    return statusMap[status] || status;
}

/**
 * Edita um atendimento
 * @param {number} id - ID do atendimento
 */
function editarAtendimento(id) {
    console.log('Editando atendimento:', id);
    // Redireciona para a página de edição
    window.location.href = `editar-atendimento.html?id=${id}`;
}

/**
 * Exclui um atendimento
 * @param {number} id - ID do atendimento
 */
async function excluirAtendimento(id) {
    if (confirm('Tem certeza que deseja excluir este atendimento?')) {
        try {
            await AtendimentoService.excluir(id);
            layoutManager.showError('Atendimento excluído com sucesso!');

            // Recarrega a lista de atendimentos
            carregarAtendimentosRecentes();
        } catch (error) {
            console.error('Erro ao excluir atendimento:', error);
            layoutManager.showError('Não foi possível excluir o atendimento.');
        }
    }
}

/**
 * Exporta os atendimentos
 */
function exportarAtendimentos() {
    console.log('Exportando atendimentos...');
    alert('Funcionalidade de exportação será implementada em breve!');
}

/**
 * Gera um relatório
 */
function gerarRelatorio() {
    console.log('Gerando relatório...');
    alert('Funcionalidade de relatório será implementada em breve!');
}
