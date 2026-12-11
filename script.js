
// ======================================
// RD ACAI - SISTEMA DE PEDIDOS
// Desenvolvido em JavaScript
// ======================================

// PREÇOS DOS PRODUTOS

const precos = {
    300: 12,
    500: 15
};

// TAXAS DE ENTREGA

const taxas = {
    "Betinho": 2,
    "Angelim": 3,
    "Parque Jacinta": 3,
    "Santa Clara": 3,
    "Esplanada": 4,
    "Promorar": 4,
    "Santo Antônio": 4,
    "Parque Piauí": 5,
    "Areias": 5,
    "Redenção": 5,
    "Parque Sul": 5
};

// DADOS DO SISTEMA

let carrinho = [];

let pedidos = JSON.parse(
    localStorage.getItem("rd_acai_pedidos") || "[]"
);

// FORMATAÇÃO DE MOEDA

function moeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// PROTEGER TEXTO EXIBIDO NA TELA

function proteger(texto) {
    return String(texto).replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

// NAVEGAÇÃO

function mostrarAba(nome) {

    document.querySelectorAll(".aba").forEach(aba => {
        aba.classList.remove("ativa");
    });

    document.getElementById(nome).classList.add("ativa");

    atualizarSistema();
}

// CALCULAR ENTREGA

function calcularTaxa() {

    const tipo = document.getElementById("tipoEntrega").value;

    if (tipo === "Retirada") {
        return 0;
    }

    const bairro = document.getElementById("bairro").value;

    return taxas[bairro] || 0;
}

// ATUALIZAR ENTREGA

function atualizarEntrega() {

    const tipo = document.getElementById("tipoEntrega").value;
    const bairro = document.getElementById("bairro");

    bairro.disabled = tipo === "Retirada";

    const endereco = document.getElementById("endereco");

    endereco.disabled = tipo === "Retirada";

    if (tipo === "Retirada") {
        endereco.value = "";
        endereco.placeholder = "Retirada no local";
    } else {
        endereco.placeholder = "Rua, número e referência";
    }

    atualizarCarrinho();
}

// ADICIONAR AÇAÍ AO CARRINHO

function adicionarCarrinho() {

    const tamanho = Number(
        document.getElementById("tamanho").value
    );

    const sabor = document.getElementById("sabor").value;

    const adicional = document.getElementById("adicional").value;

    const produto = {
        id: Date.now() + Math.random(),
        nome: "Açaí " + tamanho + " ml",
        tamanho: tamanho,
        sabor: sabor,
        adicional: adicional,
        preco: precos[tamanho],
        quantidade: 1
    };

    carrinho.push(produto);

    atualizarCarrinho();

    alert("Açaí adicionado ao carrinho!");
}

// MOSTRAR CARRINHO

function atualizarCarrinho() {

    const area = document.getElementById("carrinho");

    area.innerHTML = "";

    if (carrinho.length === 0) {
        area.innerHTML = "<p>Seu carrinho está vazio.</p>";
    }

    carrinho.forEach(item => {

        area.innerHTML += `
            <div class="carrinho-item">

                <strong>${item.nome}</strong>

                <p>Sabor: ${proteger(item.sabor)}</p>

                <p>Adicional: ${proteger(item.adicional)}</p>

                <p>Valor: ${moeda(item.preco * item.quantidade)}</p>

                <button onclick="alterarQuantidade('${item.id}', -1)">
                    -
                </button>

                ${item.quantidade}

                <button onclick="alterarQuantidade('${item.id}', 1)">
                    +
                </button>

                <button onclick="removerItem('${item.id}')">
                    Remover
                </button>

            </div>
        `;
    });

    const subtotal = carrinho.reduce(
        (soma, item) => soma + item.preco * item.quantidade,
        0
    );

    const taxa = calcularTaxa();

    document.getElementById("subtotal").innerText =
        "Subtotal: " + moeda(subtotal);

    document.getElementById("taxa").innerText =
        "Entrega: " + moeda(taxa);

    document.getElementById("valorTotal").innerText =
        "Total: " + moeda(subtotal + taxa);
}

// ALTERAR QUANTIDADE

function alterarQuantidade(id, valor) {

    const item = carrinho.find(
        produto => String(produto.id) === String(id)
    );

    if (!item) return;

    item.quantidade += valor;

    if (item.quantidade <= 0) {
        removerItem(id);
        return;
    }

    atualizarCarrinho();
}

// REMOVER PRODUTO

function removerItem(id) {

    carrinho = carrinho.filter(
        item => String(item.id) !== String(id)
    );

    atualizarCarrinho();
}

// SALVAR PEDIDOS

function salvarDados() {

    localStorage.setItem(
        "rd_acai_pedidos",
        JSON.stringify(pedidos)
    );
}

// FINALIZAR PEDIDO

function finalizarPedido() {

    const cliente = document.getElementById("cliente").value.trim();

    const telefone = document.getElementById("telefone").value.trim();

    const pagamento = document.getElementById("pagamento").value;

    const tipoEntrega = document.getElementById("tipoEntrega").value;

    const bairro = document.getElementById("bairro").value;

    const endereco = document.getElementById("endereco").value.trim();

    if (!cliente) {
        alert("Informe o nome do cliente!");
        return;
    }

    if (carrinho.length === 0) {
        alert("Adicione pelo menos um açaí!");
        return;
    }

    if (tipoEntrega === "Entrega" && !endereco) {
        alert("Informe o endereço de entrega!");
        return;
    }

    const subtotal = carrinho.reduce(
        (soma, item) => soma + item.preco * item.quantidade,
        0
    );

    const taxa = calcularTaxa();

    const pedido = {

        numero: Date.now(),

        cliente: cliente,

        telefone: telefone,

        produtos: carrinho.map(item => ({...item})),

        subtotal: subtotal,

        taxa: taxa,

        total: subtotal + taxa,

        pagamento: pagamento,

        tipoEntrega: tipoEntrega,

        bairro: tipoEntrega === "Entrega" ? bairro : "Retirada",

        endereco: tipoEntrega === "Entrega" ? endereco : "Retirada no local",

        status: "Recebido",

        data: new Date().toLocaleString("pt-BR")

    };

    pedidos.push(pedido);

    salvarDados();

    alert("Pedido registrado com sucesso!");

    carrinho = [];

    document.getElementById("cliente").value = "";
    document.getElementById("telefone").value = "";
    document.getElementById("endereco").value = "";

    atualizarCarrinho();
    atualizarSistema();

    mostrarAba("pedidos");
}

// MOSTRAR PEDIDOS

function mostrarPedidos() {

    const area = document.getElementById("listaPedidos");

    area.innerHTML = "";

    if (pedidos.length === 0) {
        area.innerHTML = "<p>Nenhum pedido registrado.</p>";
        return;
    }

    [...pedidos].reverse().forEach(pedido => {

        const produtos = pedido.produtos.map(item => `
            <p>
                ${proteger(item.nome)} -
                ${proteger(item.sabor)} -
                ${item.quantidade}x
            </p>
        `).join("");

        const proximoStatus = {
            "Recebido": "Em preparo",
            "Em preparo": pedido.tipoEntrega === "Entrega"
                ? "Saiu para entrega"
                : "Pronto para retirada",
            "Saiu para entrega": "Entregue",
            "Pronto para retirada": "Entregue"
        };

        const proximo = proximoStatus[pedido.status];

        area.innerHTML += `
            <div class="pedido">

                <h3>Pedido #${pedido.numero}</h3>

                <p><strong>Cliente:</strong> ${proteger(pedido.cliente)}</p>

                <p><strong>Telefone:</strong> ${proteger(pedido.telefone || "Não informado")}</p>

                <p><strong>Produtos:</strong></p>

                ${produtos}

                <p><strong>Recebimento:</strong> ${proteger(pedido.tipoEntrega)}</p>

                <p><strong>Bairro:</strong> ${proteger(pedido.bairro)}</p>

                <p><strong>Endereço:</strong> ${proteger(pedido.endereco)}</p>

                <p><strong>Pagamento:</strong> ${proteger(pedido.pagamento)}</p>

                <p><strong>Subtotal:</strong> ${moeda(pedido.subtotal)}</p>

                <p><strong>Entrega:</strong> ${moeda(pedido.taxa)}</p>

                <h3>Total: ${moeda(pedido.total)}</h3>

                <p><strong>Data:</strong> ${proteger(pedido.data)}</p>

                <p class="status">
                    Status: ${proteger(pedido.status)}
                </p>

                ${proximo ? `
                    <div class="acoes">
                        <button onclick="avancarStatus(${pedido.numero})">
                            Avançar para: ${proximo}
                        </button>
                    </div>
                ` : "<strong>Pedido concluído!</strong>"}

            </div>
        `;
    });
}

// AVANÇAR STATUS DO PEDIDO

function avancarStatus(numero) {

    const pedido = pedidos.find(
        item => item.numero === numero
    );

    if (!pedido) return;

    const estados = pedido.tipoEntrega === "Entrega"
        ? ["Recebido", "Em preparo", "Saiu para entrega", "Entregue"]
        : ["Recebido", "Em preparo", "Pronto para retirada", "Entregue"];

    const indice = estados.indexOf(pedido.status);

    if (indice < estados.length - 1) {
        pedido.status = estados[indice + 1];
    }

    salvarDados();

    atualizarSistema();
}

// ATUALIZAR PAINEL

function atualizarSistema() {

    mostrarPedidos();

    const totalVendas = pedidos.reduce(
        (soma, pedido) => soma + pedido.total,
        0
    );

    const andamento = pedidos.filter(
        pedido => pedido.status !== "Entregue"
    ).length;

    const entregues = pedidos.filter(
        pedido => pedido.status === "Entregue"
    ).length;

    document.getElementById("totalPedidos").innerText =
        pedidos.length;

    document.getElementById("totalVendas").innerText =
        moeda(totalVendas);

    document.getElementById("emAndamento").innerText =
        andamento;

    document.getElementById("entregues").innerText =
        entregues;

    document.getElementById("faturamento").innerText =
        moeda(totalVendas);

    document.getElementById("quantidadeVendas").innerText =
        pedidos.length;
}

// INICIALIZAÇÃO DO SISTEMA

mostrarAba("inicio");
atualizarCarrinho();
atualizarEntrega();
