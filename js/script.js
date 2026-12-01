/* =====================================================
   ARQUIVO: script.js

   Finalidade geral:
   Este script funciona nas três páginas do site. Ele encontra
   elementos na página atual com document.getElementById() e
   document.querySelectorAll(), altera textos e propriedades,
   registra eventos de clique e envio e executa ações condicionais.

   Principais responsabilidades:
   1. Colocar o ano atual no rodapé.
   2. Filtrar os produtos da página catálogo.
   3. Formatar o número de WhatsApp digitado no formulário.
   4. Pré-preencher o pedido vindo de um link do catálogo.
   5. Validar os campos obrigatórios.
   6. Montar uma mensagem e abrir o WhatsApp.
   ===================================================== */

/* =====================================================
   BLOCO 1 - DESTINO DO PEDIDO NO WHATSAPP
   ===================================================== */

/* const cria uma constante; o valor não deve ser reatribuído. */
/* WHATSAPP contém DDI 55, DDD 17 e o número 99111-1703. */
const WHATSAPP = "5517991111703";

/* =====================================================
   BLOCO 2 - ANO AUTOMÁTICO NO RODAPÉ
   ===================================================== */

/* document representa a página HTML carregada no navegador. */
/* getElementById procura o elemento cujo id é "ano". */
/* O valor fica em ano ou null quando a página não possui esse id. */
const ano = document.getElementById('ano');

/* if verifica se o elemento existe antes de tentar alterá-lo. */
/* Esta proteção evita erro nas páginas em que o span ano não existe. */
if (ano) {
  /* new Date() cria um objeto com data e hora atuais. */
  /* getFullYear() extrai somente o ano, como 2026. */
  /* textContent altera o texto exibido dentro de <span id="ano">. */
  ano.textContent = new Date().getFullYear();
}

/* =====================================================
   BLOCO 3 - FILTROS DA PÁGINA CATÁLOGO
   ===================================================== */

/* querySelectorAll busca todos os elementos que correspondem ao seletor CSS. */
/* ".filtros button" significa: todo button dentro de um elemento com class=filtros. */
/* A constante botoes recebe uma NodeList, semelhante a uma coleção de elementos. */
const botoes = document.querySelectorAll('.filtros button');

/* ".item" significa todos os elementos que possuem a classe item. */
/* No catálogo, cada constante corresponde a um <article class="item">. */
const itens = document.querySelectorAll('.item');

/* forEach percorre cada botão encontrado na coleção botoes. */
/* A função interna recebe o botão atual como parâmetro b. */
botoes.forEach(function (b) {
  /* classList.contains verifica se b possui a classe CSS "on". */
  /* setAttribute cria ou atualiza o atributo aria-pressed no botão. */
  /* O valor true ou false melhora a indicação de estado para leitores de tela. */
  b.setAttribute('aria-pressed', b.classList.contains('on'));

  /* addEventListener liga uma função ao evento de clique do botão. */
  /* A função só é executada depois que o usuário clicar em b. */
  b.addEventListener('click', function () {
    /* dataset é o acesso aos atributos data-* do elemento. */
    /* data-filtro vira o valor b.dataset.filtro: todos, tradicional ou exclusiva. */
    const alvo = b.dataset.filtro;

    /* Percorre novamente todos os botões para atualizar o estado visual. */
    botoes.forEach(function (x) {
      /* toggle adiciona "on" quando x === b; caso contrário, remove "on". */
      /* Assim, somente o botão clicado permanece destacado. */
      x.classList.toggle('on', x === b);

      /* aria-pressed recebe true no botão ativo e false nos demais. */
      x.setAttribute('aria-pressed', x === b);
    });

    /* Percorre cada card de perfume para decidir se ele será exibido ou ocultado. */
    itens.forEach(function (item) {
      /* item.dataset.cat vem de data-cat="tradicional" ou data-cat="exclusiva". */
      /* Se o filtro é "todos", a expressão é false e nenhum item é ocultado. */
      /* Em outros filtros, o item é ocultado quando sua categoria é diferente do alvo. */
      item.hidden =
        (alvo !== 'todos' && item.dataset.cat !== alvo);
    });
  });
});

/* =====================================================
   BLOCO 4 - LOCALIZAÇÃO DO FORMULÁRIO
   ===================================================== */

/* getElementById procura o formulário pelo id f usado em index.html. */
/* Outras páginas não possuem esse elemento, portanto o resultado será null. */
const f = document.getElementById('f');

/* Toda a lógica seguinte só será executada se o formulário existir. */
/* Isso impede que script.js tente encontrar campos que não existem no catálogo ou história. */
if (f) {
  /* ok representa o bloco de aviso exibido após a abertura do WhatsApp. */
  const ok = document.getElementById('ok');

  /* toast representa o aviso vermelho flutuante usado em erros e bloqueios. */
  const toast = document.getElementById('toast');

  /* Array com nomes usados para limpar os elementos de erro do formulário. */
  /* aroma representa o conjunto de checkboxes, não um campo único. */
  const campos = ['nome', 'tel', 'email', 'qtd', 'aroma', 'ocasiao', 'obs'];

  /* Armazena o identificador do temporizador usado pelo toast. */
  /* let permite alterar a variável depois. */
  let toastTimer;

  /* =====================================================
     FUNÇÃO setErr
     Entrada:
     - id: nome do campo
     - msg: texto da mensagem de erro

     Resultado:
     Escreve uma mensagem dentro de <div id="e-[id]"></div>.
     ===================================================== */
  function setErr(id, msg) {
    /* Monta o id completo, por exemplo: id="nome" vira id="e-nome". */
    /* getElementById encontra essa div específica no HTML. */
    /* textContent define seu texto visível e limpa o conteúdo anterior. */
    document.getElementById('e-' + id).textContent = msg;
  }

  /* =====================================================
     FUNÇÃO mostrarToast
     Entrada:
     - msg: texto que será exibido no alerta.

     Resultado:
     Torna o toast visível por cinco segundos e depois o esconde.
     ===================================================== */
  function mostrarToast(msg) {
    /* Escreve a mensagem recebida dentro do elemento toast. */
    toast.textContent = msg;

    /* Adiciona a classe CSS show, que altera opacidade e posição no estilo. */
    toast.classList.add('show');

    /* Cancela um temporizador antigo caso o toast já estivesse visível. */
    clearTimeout(toastTimer);

    /* setTimeout agenda uma função para executar após 5000 milissegundos. */
    /* remove('show') faz o toast desaparecer ao fim do tempo. */
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 5000);
  }

  /* =====================================================
     BLOCO 5 - MÁSCARA DE TELEFONE
     ===================================================== */

  /* Localiza o campo de entrada cujo id é tel. */
  const tel = document.getElementById('tel');

  /* addEventListener executa a função sempre que o usuário digita ou altera o campo. */
  tel.addEventListener('input', function () {
    /* tel.value obtém o texto atual digitado no campo. */
    /* replace(/\D/g, '') remove tudo que não seja número. */
    /* \D representa qualquer caractere não numérico. */
    /* slice(0, 11) limita o conteúdo a onze dígitos. */
    let d = tel.value.replace(/\D/g, '').slice(0, 11);

    /* Quando há mais de seis dígitos, aplica hífen no formato. */
    if (d.length > 6) {
      /* Celular tem onze dígitos e recebe cinco dígitos após o hífen. */
      /* Telefone antigo tem dez dígitos e recebe quatro dígitos após o hífen. */
      const meio = d.length > 10 ? 5 : 4;

      /* Monta: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX, conforme a quantidade. */
      d = '(' + d.slice(0, 2) + ') ' +
        d.slice(2, 2 + meio) + '-' +
        d.slice(2 + meio);

    /* Entre três e seis dígitos, adiciona parênteses e espaço. */
    } else if (d.length > 2) {
      d = '(' + d.slice(0, 2) + ') ' + d.slice(2);

    /* Com um ou dois dígitos, inicia a abertura dos parênteses. */
    } else if (d.length > 0) {
      d = '(' + d;
    }

    /* Devolve o texto formatado ao campo para o usuário ver. */
    tel.value = d;
  });

  /* =====================================================
     BLOCO 6 - LEITURA DOS PARÂMETROS DO CATÁLOGO
     ===================================================== */

  /* URLSearchParams permite ler os parâmetros após o símbolo ? na URL. */
  /* location representa o endereço atual da página no navegador. */
  /* search contém somente a parte iniciada pelo sinal de interrogação. */
  const params = new URLSearchParams(location.search);

  /* get('produto') recupera o valor enviado como produto=... na URL. */
  const produtoCat = params.get('produto');

  /* get('linha') recupera o valor enviado como linha=... na URL. */
  const linhaCat = params.get('linha');

  /* Se o catálogo informou um produto, grava uma referência no campo observações. */
  if (produtoCat) {
    document.getElementById('obs').value =
      'Tenho interesse em: ' + produtoCat + '.';
  }

  /* Se o catálogo informou uma linha, o JavaScript seleciona a opção correspondente. */
  if (linhaCat) {
    /* A expressão ternária compara tradicional; caso contrário, assume exclusiva. */
    /* value é comparado exatamente ao texto das opções disponíveis no <select>. */
    document.getElementById('linha').value =
      linhaCat === 'tradicional'
        ? 'Linha tradicional'
        : 'Linha exclusiva (sob medida)';
  }

  /* =====================================================
     BLOCO 7 - EVENTO DE ENVIO DO FORMULÁRIO
     ===================================================== */

  /* addEventListener aguarda o evento submit gerado pelo botão tipo submit. */
  f.addEventListener('submit', function (e) {
    /* preventDefault impede o envio padrão do formulário e o recarregamento da página. */
    /* Isso permite que JavaScript valide e abra o WhatsApp manualmente. */
    e.preventDefault();

    /* Esconde temporariamente a confirmação de sucesso. */
    ok.style.display = 'none';

    /* Percorre o array campos e limpa todas as mensagens de erro anteriores. */
    campos.forEach(function (c) {
      setErr(c, '');
    });

    /* =====================================================
       BLOCO 8 - LEITURA DOS VALORES DIGITADOS
       ===================================================== */

    /* value obtém o conteúdo do campo nome. */
    /* trim remove espaços vazios no começo e no final da string. */
    const nome = document.getElementById('nome').value.trim();

    /* telefone usa o campo já localizado pela variável tel. */
    const telefone = tel.value.trim();

    /* value e trim são aplicados ao e-mail. */
    const email = document.getElementById('email').value.trim();

    /* value obtém a alternativa atualmente selecionada em <select id="linha">. */
    const linha = document.getElementById('linha').value;

    /* value obtém o tipo de produto selecionado. */
    const produto = document.getElementById('produto').value;

    /* qtd deve conter uma quantidade e um tamanho. */
    const qtd = document.getElementById('qtd').value.trim();

    /* intens recebe o valor escolhido no seletor de intensidade. */
    const intens = document.getElementById('intens').value;

    /* ocasiao remove espaços externos antes da validação. */
    const ocasiao = document.getElementById('ocasiao').value.trim();

    /* obs contém os detalhes adicionais digitados em textarea. */
    const obs = document.getElementById('obs').value.trim();

    /* querySelectorAll localiza todos os aromas marcados. */
    /* :checked é um seletor que considera apenas os checkboxes selecionados. */
    /* NodeList resultante pode conter vários elementos. */
    const aromasChecked = document.querySelectorAll('input[name=aroma]:checked');

    /* primeiroErro guarda o primeiro campo que falhar na validação. */
    /* null significa que nenhuma falha foi registrada ainda. */
    let primeiroErro = null;

    /* =====================================================
       FUNÇÃO erro
       Entrada:
       - id: identificador usado no sistema de erros
       - msg: explicação que será apresentada ao usuário

       Resultado:
       Exibe o erro e lembra o primeiro campo com problema.
       ===================================================== */
    function erro(id, msg) {
      /* Escreve a mensagem abaixo do campo correspondente. */
      setErr(id, msg);

      /* Só atualiza primeiroErro se ele continua igual a null. */
      /* O primeiro erro encontrado será usado no foco final. */
      if (!primeiroErro) primeiroErro = id;
    }

    /* =====================================================
       BLOCO 9 - VALIDAÇÕES
       ===================================================== */

    /* Verifica se o nome possui pelo menos dois caracteres. */
    if (nome.length < 2) erro('nome', 'Informe seu nome.');

    /* remove todos os não dígitos do telefone antes de contar os caracteres. */
    /* O requisito mínimo é dez dígitos, ou seja, DDD mais oito ou nove números. */
    if (telefone.replace(/\D/g, '').length < 10) {
      erro('tel', 'Informe um WhatsApp com DDD.');
    }

    /* O e-mail é opcional porque a condição só executa quando email não está vazio. */
    /* A expressão regular exige texto, @, texto, ponto e domínio. */
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      erro('email', 'Confira o e-mail digitado.');
    }

    /* qtd não pode ficar vazia após a remoção dos espaços externos. */
    if (!qtd) erro('qtd', 'Informe a quantidade e o tamanho.');

    /* length conta quantos checkboxes aroma estão marcados. */
    /* Pelo menos um aroma deve ser selecionado. */
    if (aromasChecked.length === 0) {
      erro('aroma', 'Selecione pelo menos um aroma.');
    }

    /* O campo ocasião não pode estar vazio. */
    if (!ocasiao) erro('ocasiao', 'Informe a ocasião.');

    /* O campo observações não pode estar vazio. */
    if (!obs) erro('obs', 'Conte mais sobre o que você imagina.');

    /* =====================================================
       BLOCO 10 - BLOQUEIO DA ENVIO COM ERROS
       ===================================================== */

    /* Esta condição é verdadeira quando pelo menos uma função erro foi executada. */
    if (primeiroErro) {
      /* Exibe o aviso geral no topo da página por cinco segundos. */
      mostrarToast('Confira os campos destacados antes de enviar.');

      /* Para aroma, o alvo é o primeiro checkbox do grupo. */
      /* Para os demais campos, o alvo é o elemento cujo id corresponde ao erro. */
      const alvo = primeiroErro === 'aroma'
        ? document.querySelector('input[name=aroma]')
        : document.getElementById(primeiroErro);

      /* focus move o cursor e o foco do teclado ao primeiro campo inválido. */
      alvo.focus();

      /* return encerra o submit antes da montagem da mensagem e do WhatsApp. */
      return;
    }

    /* =====================================================
       BLOCO 11 - CONVERSÃO DOS AROMAS EM TEXTO
       ===================================================== */

    /* Array.prototype.map.call transforma a NodeList em uma sequência processável. */
    /* Para cada checkbox i, .value retorna o texto: Floral, Cítrico etc. */
    /* join(', ') une todos os valores em uma única string separada por vírgula. */
    const aromas =
      Array.prototype.map.call(aromasChecked, function (i) {
        return i.value;
      }).join(', ');

    /* =====================================================
       BLOCO 12 - MONTAGEM DA MENSAGEM DO WHATSAPP
       ===================================================== */

    /* Template não é usado: strings são concatenadas com o operador +. */
    /* \n insere uma quebra de linha dentro da mensagem que será enviada. */
    /* (email ? 'E-mail: ' + email + '\n' : '') adiciona o e-mail apenas se ele existir. */
    const msg =
      'Olá! Gostaria de fazer um pedido.\n\n' +
      'Nome: ' + nome + '\n' +
      'WhatsApp: ' + telefone + '\n' +
      (email ? 'E-mail: ' + email + '\n' : '') +
      'Linha: ' + linha + '\n' +
      'Produto: ' + produto + '\n' +
      'Quantidade/tamanho: ' + qtd + '\n' +
      'Aromas: ' + aromas + '\n' +
      'Intensidade: ' + intens + '\n' +
      'Ocasião: ' + ocasiao + '\n' +
      'Detalhes: ' + obs;

    /* =====================================================
       BLOCO 13 - ABERTURA DO WHATSAPP
       ===================================================== */

    /* window.open abre uma nova guia ou janela. */
    /* wa.me recebe o número definido em WHATSAPP sem sinais ou parênteses. */
    /* ?text= inicia o parâmetro de texto da URL. */
    /* encodeURIComponent converte espaços, acentos e quebras para formato seguro em URL. */
    /* '_blank' solicita que a página abra em nova aba. */
    const janela = window.open(
      'https://wa.me/' + WHATSAPP +
      '?text=' + encodeURIComponent(msg),
      '_blank'
    );

    /* Quando a nova página é aberta, seu objeto janela existe. */
    /* opener = null remove a referência à página original por segurança. */
    /* Isso funciona como uma proteção contra a nova página controlar esta página. */
    if (janela) janela.opener = null;

    /* Se o navegador bloqueou o window.open, janela será null. */
    /* Nenhuma confirmação de sucesso é exibida nesse caso. */
    if (!janela) {
      mostrarToast(
        'O navegador bloqueou a janela. Permita pop-ups e tente de novo.'
      );
      return;
    }

    /* A confirmação aparece somente depois que o WhatsApp foi aberto. */
    ok.style.display = 'block';

    /* reset restaura todos os campos aos valores originais do HTML. */
    /* Checkboxes são desmarcados e selects voltam às opções selecionadas por default. */
    f.reset();
  });
}
