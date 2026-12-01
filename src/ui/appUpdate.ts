import { useEffect, useState } from 'react';

let registration: ServiceWorkerRegistration | undefined;
let reloadOnActivation = false;

export function reloadRandwise() {
  const worker = registration?.waiting;
  if (!worker) {
    window.location.reload();
    return;
  }

  reloadOnActivation = true;
  worker.postMessage('ACTIVATE_UPDATE');
}

export function useAppUpdate() {
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    if (!import.meta.env.PROD || !window.isSecureContext || !('serviceWorker' in navigator)) return;
    const serviceWorker = navigator.serviceWorker;
    let stopped = false;
    let observedRegistration: ServiceWorkerRegistration | undefined;
    let candidate: ServiceWorker | null = null;
    const checkWaiting = () => {
      if (!stopped) setWaiting(Boolean(serviceWorker.controller && observedRegistration?.waiting));
    };
    const handleUpdate = () => {
      candidate?.removeEventListener('statechange', checkWaiting);
      candidate = observedRegistration?.installing ?? null;
      candidate?.addEventListener('statechange', checkWaiting);
      checkWaiting();
    };
    const handleController = () => {
      if (reloadOnActivation) {
        reloadOnActivation = false;
        window.location.reload();
      } else {
        checkWaiting();
      }
    };

    serviceWorker.addEventListener('controllerchange', handleController);
    void serviceWorker.register('/service-worker.js').then(value => {
      if (stopped) return;
      registration = value;
      observedRegistration = value;
      value.addEventListener('updatefound', handleUpdate);
      handleUpdate();
    }).catch(error => console.warn('Randwise offline setup could not start.', error));

    return () => {
      stopped = true;
      observedRegistration?.removeEventListener('updatefound', handleUpdate);
      candidate?.removeEventListener('statechange', checkWaiting);
      serviceWorker.removeEventListener('controllerchange', handleController);
    };
  }, []);

  return waiting;
}
