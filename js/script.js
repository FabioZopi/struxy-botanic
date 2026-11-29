/* =====================================================
   script.js
   Resumo: coloca o ano no rodapé, filtra o catálogo,
   valida o formulário de pedido e abre o WhatsApp
   com a mensagem montada.
   ===================================================== */

// Número do WhatsApp que receberá os pedidos (DDI + DDD + número)
const WHATSAPP = "5517991111703";

// Ano atual no rodapé (existe em todas as páginas)
const ano = document.getElementById('ano');
if (ano) ano.textContent = new Date().getFullYear();

/* ---------- Catálogo: filtros por linha ---------- */
const botoes = document.querySelectorAll('.filtros button');
const itens = document.querySelectorAll('.item');

botoes.forEach(function (b) {
  b.setAttribute('aria-pressed', b.classList.contains('on'));
  b.addEventListener('click', function () {
    const alvo = b.dataset.filtro;
    botoes.forEach(function (x) {
      x.classList.toggle('on', x === b);
      x.setAttribute('aria-pressed', x === b);
    });
    itens.forEach(function (item) {
      item.hidden = (alvo !== 'todos' && item.dataset.cat !== alvo);
    });
  });
});

/* ---------- Formulário de pedido (só existe no index.html) ---------- */
const f = document.getElementById('f');

if (f) {
  const ok = document.getElementById('ok');
  const toast = document.getElementById('toast');
  const campos = ['nome', 'tel', 'email', 'qtd', 'aroma', 'ocasiao', 'obs'];
  let toastTimer;

  // Mostra (ou limpa) a mensagem de erro embaixo de um campo
  function setErr(id, msg) {
    document.getElementById('e-' + id).textContent = msg;
  }

  // Mostra a notificação no topo da tela
  function mostrarToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 5000);
  }

  // Máscara do telefone: (17) 90000-0000
  const tel = document.getElementById('tel');
  tel.addEventListener('input', function () {
    let d = tel.value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 6) {
      const meio = d.length > 10 ? 5 : 4;
      d = '(' + d.slice(0, 2) + ') ' + d.slice(2, 2 + meio) + '-' + d.slice(2 + meio);
    } else if (d.length > 2) {
      d = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    } else if (d.length > 0) {
      d = '(' + d;
    }
    tel.value = d;
  });

  // Pré-preenche o pedido quando vem do catálogo (?produto=...&linha=...)
  const params = new URLSearchParams(location.search);
  const produtoCat = params.get('produto');
  const linhaCat = params.get('linha');
  if (produtoCat) {
    document.getElementById('obs').value = 'Tenho interesse em: ' + produtoCat + '.';
  }
  if (linhaCat) {
    document.getElementById('linha').value =
      linhaCat === 'tradicional' ? 'Linha tradicional' : 'Linha exclusiva (sob medida)';
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault();

    // Esconde o aviso de sucesso e limpa erros anteriores
    ok.style.display = 'none';
    campos.forEach(function (c) { setErr(c, ''); });

    // Lê os valores (trim remove espaços nas pontas)
    const nome = document.getElementById('nome').value.trim();
    const telefone = tel.value.trim();
    const email = document.getElementById('email').value.trim();
    const linha = document.getElementById('linha').value;
    const produto = document.getElementById('produto').value;
    const qtd = document.getElementById('qtd').value.trim();
    const intens = document.getElementById('intens').value;
    const ocasiao = document.getElementById('ocasiao').value.trim();
    const obs = document.getElementById('obs').value.trim();
    const aromasChecked = document.querySelectorAll('input[name=aroma]:checked');

    let primeiroErro = null;
    function erro(id, msg) {
      setErr(id, msg);
      if (!primeiroErro) primeiroErro = id;
    }

    // --- Validações (e-mail é opcional, mas se vier precisa ser válido) ---
    if (nome.length < 2) erro('nome', 'Informe seu nome.');
    if (telefone.replace(/\D/g, '').length < 10) erro('tel', 'Informe um WhatsApp com DDD.');
    if (email && !/^\S+@\S+\.\S+$/.test(email)) erro('email', 'Confira o e-mail digitado.');
    if (!qtd) erro('qtd', 'Informe a quantidade e o tamanho.');
    if (aromasChecked.length === 0) erro('aroma', 'Selecione pelo menos um aroma.');
    if (!ocasiao) erro('ocasiao', 'Informe a ocasião.');
    if (!obs) erro('obs', 'Conte mais sobre o que você imagina.');

    // Se houver erro, avisa, leva o foco ao primeiro campo e NÃO abre o WhatsApp
    if (primeiroErro) {
      mostrarToast('Confira os campos destacados antes de enviar.');
      const alvo = primeiroErro === 'aroma'
        ? document.querySelector('input[name=aroma]')
        : document.getElementById(primeiroErro);
      alvo.focus();
      return;
    }

    // --- Montagem da mensagem ---
    const aromas = Array.prototype.map.call(aromasChecked, function (i) { return i.value; }).join(', ');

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

    // Abre o WhatsApp; se o navegador bloquear o popup, avisa em vez de mostrar sucesso
    const janela = window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank');
    if (janela) janela.opener = null; // segurança (com 'noopener' o retorno seria sempre null)
    if (!janela) {
      mostrarToast('O navegador bloqueou a janela. Permita pop-ups e tente de novo.');
      return;
    }

    ok.style.display = 'block';
    f.reset();
  });
}
