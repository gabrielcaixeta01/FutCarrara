'use client';

import { useEffect } from 'react';

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator)) return;

    // Se já havia um SW no comando, uma troca de controlador significa deploy novo:
    // recarrega uma vez pra página passar a rodar o código da versão nova.
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloading = false;
    const onControllerChange = () => {
      if (!hadController || reloading) return;
      reloading = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    // updateViaCache: 'none' impede o browser de servir um sw.js velho do cache HTTP.
    const registration = navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .catch(() => {
        // Sem SW o app segue funcionando online; nada a fazer.
        return null;
      });

    // App instalado fica aberto por dias. Toda volta ao foco procura versão nova.
    const checkForUpdate = () => {
      if (document.visibilityState !== 'visible') return;
      void registration.then((reg) => reg?.update().catch(() => {}));
    };
    document.addEventListener('visibilitychange', checkForUpdate);

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      document.removeEventListener('visibilitychange', checkForUpdate);
    };
  }, []);

  return null;
}
