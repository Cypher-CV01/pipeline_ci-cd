/* PampaNode — define o tema antes da primeira pintura (evita piscar).
   Claro é o padrão; o escuro só aparece se a pessoa escolher no botão.
   Carregado no <head>, sem defer, de propósito. */
(function () {
  var t = null;
  try { t = localStorage.getItem('pn-theme'); } catch (e) {}
  if (t !== 'light' && t !== 'dark') t = 'light';
  document.documentElement.setAttribute('data-theme', t);
  document.documentElement.classList.add('js');
})();
