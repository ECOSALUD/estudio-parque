// Configuración pública del sitio. No poner secretos: cualquiera puede leer este archivo.
window.ESTUDIO_PARQUE = {
  version: '0.2.0',
  medicion: {
    // Vacío = medición apagada. Lo entrega infra/analitica/instalar.sh.
    idSitio: '',
    // Si cambia, actualizar también la Content-Security-Policy de cada página (npm test lo controla).
    servidor: 'https://analitica.estudioparque.com.ar',
    dominios: 'estudioparque.com.ar'
  }
};
