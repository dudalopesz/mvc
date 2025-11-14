// Simulação do Model (dados e lógica de negócio)
class ProdutoModel {
    constructor() {
        this.produtos = JSON.parse(localStorage.getItem('produtos')) || [];
    }
    
    salvarProdutos() {
        localStorage.setItem('produtos', JSON.stringify(this.produtos));
    }
    
    adicionarProduto(dados) {
        // Validação básica
        if (!dados.nome || !dados.preco) {
            return { sucesso: false, mensagem: 'Nome e preço são obrigatórios!' };
        }
        
        if (dados.preco <= 0) {
            return { sucesso: false, mensagem: 'O preço deve ser maior que zero!' };
        }
        
        // Criar produto com ID único
        const produto = {
            id: Date.now().toString(),
            nome: dados.nome,
            descricao: dados.descricao || '',
            preco: parseFloat(dados.preco),
            categoria: dados.categoria || '',
            dataCadastro: new Date().toLocaleString('pt-BR')
        };
        
        this.produtos.push(produto);
        this.salvarProdutos();
        
        return { sucesso: true, mensagem: 'Produto cadastrado com sucesso!', produto };
    }
    
    listarProdutos() {
        return this.produtos;
    }
    
    excluirProduto(id) {
        const index = this.produtos.findIndex(p => p.id === id);
        if (index !== -1) {
            this.produtos.splice(index, 1);
            this.salvarProdutos();
            return { sucesso: true, mensagem: 'Produto excluído com sucesso!' };
        }
        return { sucesso: false, mensagem: 'Produto não encontrado!' };
    }
}

// Simulação da View (apresentação dos dados)
class ProdutoView {
    constructor() {
        this.listaProdutos = document.getElementById('listaProdutos');
        this.alertContainer = document.getElementById('alertContainer');
    }
    
    exibirProdutos(produtos) {
        if (produtos.length === 0) {
            this.listaProdutos.innerHTML = '<div class="empty-state">Nenhum produto cadastrado ainda.</div>';
            return;
        }
        
        this.listaProdutos.innerHTML = produtos.map(produto => `
            <div class="produto-card" data-id="${produto.id}">
                <h3>${this.escapeHtml(produto.nome)}</h3>
                <p class="produto-descricao">${this.escapeHtml(produto.descricao) || 'Sem descrição'}</p>
                <div class="produto-info">
                    <span class="produto-preco">R$ ${produto.preco.toFixed(2)}</span>
                    <span class="produto-categoria">${this.escapeHtml(produto.categoria) || 'Sem categoria'}</span>
                </div>
                <div class="produto-actions">
                    <button class="btn btn-danger btn-excluir" data-id="${produto.id}">Excluir</button>
                </div>
                <div class="produto-data">Cadastrado em: ${produto.dataCadastro}</div>
            </div>
        `).join('');
    }
    
    exibirMensagem(tipo, mensagem) {
        const alertClass = tipo === 'sucesso' ? 'alert-success' : 'alert-error';
        this.alertContainer.innerHTML = `<div class="alert ${alertClass}">${this.escapeHtml(mensagem)}</div>`;
        
        // Remover alerta após 5 segundos
        setTimeout(() => {
            this.alertContainer.innerHTML = '';
        }, 5000);
    }
    
    limparFormulario() {
        document.getElementById('formProduto').reset();
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Controller (intermediação entre Model e View)
class ProdutoController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        
        // Carregar produtos ao inicializar
        this.carregarProdutos();
        
        // Configurar eventos
        this.configurarEventos();
    }

    // No final da classe ProdutoController, adicione:
atualizarEstatisticas() {
    const produtos = this.model.listarProdutos();
    const totalProdutos = produtos.length;
    const valorTotal = produtos.reduce((total, produto) => total + produto.preco, 0);
    const categorias = new Set(produtos.map(p => p.categoria)).size;
    
    document.getElementById('totalProdutos').textContent = totalProdutos;
    document.getElementById('valorTotal').textContent = `R$ ${valorTotal.toFixed(2)}`;
    document.getElementById('categorias').textContent = categorias;
}

// Modifique o carregarProdutos para incluir as estatísticas:
carregarProdutos() {
    const produtos = this.model.listarProdutos();
    this.view.exibirProdutos(produtos);
    this.atualizarEstatisticas();
}

// Modifique adicionarProduto e excluirProduto para atualizar estatísticas após as operações
    
    configurarEventos() {
        // Evento de submissão do formulário
        document.getElementById('formProduto').addEventListener('submit', (e) => {
            e.preventDefault();
            this.adicionarProduto();
        });
        
        // Evento de exclusão de produto (delegação de eventos)
        document.getElementById('listaProdutos').addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-excluir')) {
                const id = e.target.getAttribute('data-id');
                this.excluirProduto(id);
            }
        });
    }
    
    adicionarProduto() {
        const formData = new FormData(document.getElementById('formProduto'));
        const dados = {
            nome: formData.get('nome'),
            descricao: formData.get('descricao'),
            preco: formData.get('preco'),
            categoria: formData.get('categoria')
        };
        
        const resultado = this.model.adicionarProduto(dados);
        
        if (resultado.sucesso) {
            this.view.exibirMensagem('sucesso', resultado.mensagem);
            this.view.limparFormulario();
            this.carregarProdutos();
        } else {
            this.view.exibirMensagem('erro', resultado.mensagem);
        }
    }
    
    excluirProduto(id) {
        if (confirm('Tem certeza que deseja excluir este produto?')) {
            const resultado = this.model.excluirProduto(id);
            
            if (resultado.sucesso) {
                this.view.exibirMensagem('sucesso', resultado.mensagem);
                this.carregarProdutos();
            } else {
                this.view.exibirMensagem('erro', resultado.mensagem);
            }
        }
    }
    
    carregarProdutos() {
        const produtos = this.model.listarProdutos();
        this.view.exibirProdutos(produtos);
    }
}

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', () => {
    const model = new ProdutoModel();
    const view = new ProdutoView();
    const controller = new ProdutoController(model, view);
    
    // Expor o controller globalmente para fins de demonstração
    window.appController = controller;
});