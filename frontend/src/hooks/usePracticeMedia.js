import { useCallback, useEffect, useRef, useState } from 'react';

function mapMediaError(error) {
  const name = error?.name || '';

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return {
      code: 'denied',
      title: 'Camera or microphone permission was denied',
      message:
        'Allow camera and microphone access in your browser address bar, then click Retry.',
    };
  }

  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      code: 'not_found',
      title: 'No camera device found',
      message:
        'Connect a webcam to enable video preview, or continue with microphone only if available.',
    };
  }

  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      code: 'in_use',
      title: 'Camera or microphone is already in use',
      message:
        'Close other applications or browser tabs using your camera, then try again.',
    };
  }

  if (name === 'OverconstrainedError') {
    return {
      code: 'constraints',
      title: 'Requested camera settings are unavailable',
      message: 'Try retrying with your default camera device.',
    };
  }

  return {
    code: 'unknown',
    title: 'Unable to access camera and microphone',
    message:
      'Check your device permissions and make sure you are on localhost or HTTPS.',
  };
}

/**
 * Manages live webcam + microphone stream strictly on user request.
 * Never records or uploads media. Stops all tracks on cleanup.
 */
export function usePracticeMedia({ needVideo = true, needAudio = true } = {}) {
  const streamRef = useRef(null);
  const videoElRef = useRef(null);

  const [stream, setStream] = useState(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'requesting' | 'active' | 'audio_only' | 'error'
  const [error, setError] = useState(null);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [micEnabled, setMicEnabled] = useState(false);
  const [hasVideoTrack, setHasVideoTrack] = useState(false);
  const [hasAudioTrack, setHasAudioTrack] = useState(false);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoElRef.current) {
      videoElRef.current.srcObject = null;
    }
    setStream(null);
    setCameraEnabled(false);
    setMicEnabled(false);
    setHasVideoTrack(false);
    setHasAudioTrack(false);
    setStatus('idle');
  }, []);

  const attachStream = useCallback((mediaStream, mode = 'active') => {
    streamRef.current = mediaStream;
    setStream(mediaStream);

    const vTracks = mediaStream.getVideoTracks();
    const aTracks = mediaStream.getAudioTracks();

    setHasVideoTrack(vTracks.length > 0);
    setHasAudioTrack(aTracks.length > 0);
    setCameraEnabled(vTracks.some((t) => t.enabled));
    setMicEnabled(aTracks.some((t) => t.enabled));
    setStatus(mode);
    setError(null);

    if (videoElRef.current && vTracks.length > 0) {
      videoElRef.current.srcObject = mediaStream;
      videoElRef.current.play().catch(() => {});
    }
  }, []);

  const startMedia = useCallback(
    async ({ audioOnly = false } = {}) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('error');
        setError({
          code: 'unsupported',
          title: 'Browser does not support camera access',
          message:
            'Please open BOLVEX in a modern browser such as Chrome, Edge, or Safari.',
        });
        return false;
      }

      stopStream();
      setStatus('requesting');
      setError(null);

      const wantVideo = needVideo && !audioOnly;
      const wantAudio = needAudio;

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: wantVideo
            ? {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'user',
              }
            : false,
          audio: wantAudio
            ? {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
              }
            : false,
        });

        attachStream(mediaStream, wantVideo ? 'active' : 'audio_only');
        return true;
      } catch (err) {
        // Fallback: if video + audio failed with NotFoundError, try audio only automatically
        if (wantVideo && wantAudio && err?.name === 'NotFoundError') {
          try {
            const audioStream = await navigator.mediaDevices.getUserMedia({
              video: false,
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
              },
            });
            attachStream(audioStream, 'audio_only');
            setError({
              code: 'video_missing',
              title: 'No camera detected — continuing with microphone',
              message: 'You can still practise voice and speech monitoring.',
            });
            return true;
          } catch (audioErr) {
            setStatus('error');
            setError(mapMediaError(audioErr));
            return false;
          }
        }

        setStatus('error');
        setError(mapMediaError(err));
        return false;
      }
    },
    [needVideo, needAudio, stopStream, attachStream]
  );

  const toggleCamera = useCallback(() => {
    const tracks = streamRef.current?.getVideoTracks() || [];
    if (tracks.length === 0) return;
    const next = !tracks[0].enabled;
    for (const track of tracks) {
      track.enabled = next;
    }
    setCameraEnabled(next);
  }, []);

  const toggleMic = useCallback(() => {
    const tracks = streamRef.current?.getAudioTracks() || [];
    if (tracks.length === 0) return;
    const next = !tracks[0].enabled;
    for (const track of tracks) {
      track.enabled = next;
    }
    setMicEnabled(next);
  }, []);

  // Re-attach stream whenever the video DOM element mounts or updates
  const bindVideoElement = useCallback(
    (node) => {
      videoElRef.current = node;
      if (node && streamRef.current && streamRef.current.getVideoTracks().length > 0) {
        node.srcObject = streamRef.current;
        node.play().catch(() => {});
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
        streamRef.current = null;
      }
    };
  }, []);

  return {
    stream,
    status,
    error,
    cameraEnabled,
    micEnabled,
    hasVideoTrack,
    hasAudioTrack,
    videoElRef,
    bindVideoElement,
    startMedia,
    stopStream,
    toggleCamera,
    toggleMic,
  };
}
