// Sayfa çizilmeden çalışır; yanlış temayla açılıp titremesin.
(() => {
  let tema = null;
  try {
    tema = localStorage.getItem('life-app:tema');
  } catch {
    // Depolama kapalıysa cihazın teması kullanılır.
  }
  if (tema !== 'acik' && tema !== 'koyu')
    tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'koyu' : 'acik';
  document.documentElement.dataset.tema = tema;
})();
