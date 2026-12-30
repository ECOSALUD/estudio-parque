// Configuración pública del sitio. No poner secretos: cualquiera puede leer este archivo.
window.ESTUDIO_PARQUE = {
  version: '0.3.0',
  // Vacío = no se muestra. WhatsApp: solo números con código de país y área, por ejemplo 54911XXXXXXXX.
  contacto: { whatsapp: '', correo: '' },
  medicion: {
    // Vacío = medición apagada. Lo entrega infra/analitica/instalar.sh.
    idSitio: '',
    // Si cambia, actualizar también la Content-Security-Policy de cada página (npm test lo controla).
    servidor: 'https://analitica.estudioparque.com.ar',
    dominios: 'estudioparque.com.ar'
  }
};
