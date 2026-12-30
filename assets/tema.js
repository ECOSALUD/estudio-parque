// Modo claro/oscuro. Sin elección guardada, sigue la preferencia del sistema.
(function () {
  var raiz = document.documentElement;
  function t(es, en) { return document.documentElement.lang === 'en' ? en : es; }
  try {
    var guardado = localStorage.getItem('tema');
    if (guardado === 'claro' || guardado === 'oscuro') raiz.dataset.tema = guardado;
  } catch (e) { /* almacenamiento bloqueado: se usa el del sistema */ }

  document.addEventListener('DOMContentLoaded', function () {
    var boton = document.getElementById('tema');
    var sistema = matchMedia('(prefers-color-scheme: dark)');
    function actual() { return raiz.dataset.tema || (sistema.matches ? 'oscuro' : 'claro'); }
    function rotular() { boton.textContent = actual() === 'oscuro' ? t('Modo claro', 'Light mode') : t('Modo oscuro', 'Dark mode'); }
    boton.addEventListener('click', function () {
      raiz.dataset.tema = actual() === 'oscuro' ? 'claro' : 'oscuro';
      try { localStorage.setItem('tema', raiz.dataset.tema); } catch (e) { /* solo dura esta visita */ }
      rotular();
    });
    sistema.addEventListener('change', rotular);
    rotular();
    boton.hidden = false;
  });
})();
