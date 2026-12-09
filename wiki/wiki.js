// Wiki do CUCA: índice ativo conforme a rolagem, busca no texto das seções, menu no celular e tema.
// Só código local; nenhuma chamada de rede.
(function () {
  'use strict'
  var elos = Array.prototype.slice.call(document.querySelectorAll('nav.indice a[href^="#"]'))
  var alvos = elos.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)) })
  var nav = document.querySelector('nav.indice')

  // índice: marca o item da seção que está no topo da tela
  function marcar () {
    var y = window.scrollY + 110; var atual = 0
    for (var i = 0; i < alvos.length; i++) if (alvos[i] && alvos[i].getBoundingClientRect().top + window.scrollY <= y) atual = i
    elos.forEach(function (a, i) { a.classList.toggle('ativo', i === atual) })
  }
  var pendente = false
  window.addEventListener('scroll', function () { if (!pendente) { pendente = true; requestAnimationFrame(function () { pendente = false; marcar() }) } }, { passive: true })
  marcar()

  // menu lateral no celular
  var abre = document.getElementById('abre-menu')
  if (abre) abre.addEventListener('click', function () { nav.classList.toggle('aberto') })
  elos.forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('aberto') }) })

  // busca: esconde as seções (e os itens do índice) que não contêm todas as palavras
  var campo = document.getElementById('busca'); var vazio = document.getElementById('sem-resultado')
  var secoes = Array.prototype.slice.call(document.querySelectorAll('main > section'))
  var semAcento = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') }
  var textos = secoes.map(function (s) { return semAcento(s.textContent) })
  function buscar () {
    var termos = semAcento(campo.value).split(/\s+/).filter(Boolean); var achou = 0
    secoes.forEach(function (s, i) {
      var ok = termos.every(function (t) { return textos[i].indexOf(t) >= 0 })
      s.hidden = !ok; if (ok) achou++
    })
    elos.forEach(function (a, i) {
      var sec = alvos[i] && (alvos[i].tagName === 'SECTION' ? alvos[i] : alvos[i].closest('section'))
      a.parentElement.hidden = !!(sec && sec.hidden)
    })
    if (vazio) vazio.hidden = achou > 0
  }
  if (campo) {
    campo.addEventListener('input', buscar)
    document.addEventListener('keydown', function (e) { if (e.key === '/' && document.activeElement !== campo) { e.preventDefault(); campo.focus() } })
  }

  // tema claro ou escuro: segue o sistema; o botão alterna e a escolha fica neste navegador
  var raiz = document.documentElement; var botao = document.getElementById('tema')
  try { var salvo = localStorage.getItem('cuca-wiki-tema'); if (salvo === 'light' || salvo === 'dark') raiz.setAttribute('data-theme', salvo) } catch (e) {}
  if (botao) {
    botao.addEventListener('click', function () {
      var escuro = raiz.getAttribute('data-theme') === 'dark' || (!raiz.getAttribute('data-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
      var novo = escuro ? 'light' : 'dark'
      raiz.setAttribute('data-theme', novo)
      try { localStorage.setItem('cuca-wiki-tema', novo) } catch (e) {}
    })
  }
})()
