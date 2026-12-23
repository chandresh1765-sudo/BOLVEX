import { useEffect, useState } from 'react';

/**
 * Reads existing camera & microphone permission states WITHOUT requesting access.
 * Never calls navigator.mediaDevices.getUserMedia().
 */
export function useDeviceReadiness() {
  const [status, setStatus] = useState({
    camera: 'checking', // 'granted' | 'denied' | 'prompt' | 'unavailable' | 'unsupported' | 'checking'
    microphone: 'checking',
    hasMediaDevices: true,
  });

  useEffect(() => {
    let active = true;
    const listeners = [];

    const hasMediaDevices =
      typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices);

    async function queryPermission(name) {
      if (!hasMediaDevices) return 'unavailable';
      if (!navigator.permissions?.query) return 'prompt';

      try {
        const result = await navigator.permissions.query({ name });
        if (active && typeof result.addEventListener === 'function') {
          const handleChange = () => {
            if (!active) return;
            setStatus((prev) => ({
              ...prev,
              [name]: result.state,
            }));
          };
          result.addEventListener('change', handleChange);
          listeners.push({ result, handleChange });
        }
        return result.state || 'prompt';
      } catch {
        // Browsers like Safari/Firefox may reject 'camera' / 'microphone' in Permissions API.
        // Do NOT fall back to getUserMedia(); report prompt-on-session-start safely.
        return 'unsupported';
      }
    }

    Promise.all([queryPermission('camera'), queryPermission('microphone')]).then(
      ([camera, microphone]) => {
        if (!active) return;
        setStatus({ camera, microphone, hasMediaDevices });
      }
    );

    return () => {
      active = false;
      for (const { result, handleChange } of listeners) {
        result.removeEventListener('change', handleChange);
      }
    };
  }, []);

  return status;
}
