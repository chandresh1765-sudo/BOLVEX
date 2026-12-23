import { useEffect, useRef, useState } from 'react';
import {
  FaceLandmarker,
  FilesetResolver,
  PoseLandmarker,
} from '@mediapipe/tasks-vision';

const MEDIAPIPE_WASM_CDN =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';

const FACE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

function getBlendshapeScore(categories, name) {
  if (!categories) return 0;
  const found = categories.find((c) => c.categoryName === name);
  return found ? found.score : 0;
}

function classifyEyeContact(faceResult) {
  const landmarks = faceResult?.faceLandmarks?.[0];
  const blendshapes = faceResult?.faceBlendshapes?.[0]?.categories;
  if (!landmarks || landmarks.length < 400) {
    return { status: 'not_detected', label: 'Face not detected', isLooking: false };
  }

  // Head yaw / centering via nose tip (1) vs cheek edges (234 left, 454 right)
  const nose = landmarks[1];
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];
  const faceWidth = Math.max(0.01, Math.abs(rightCheek.x - leftCheek.x));
  const yawRatio = (nose.x - leftCheek.x) / faceWidth; // ~0.5 when facing camera

  // Eye gaze blendshapes (0..1)
  const lookOutL = getBlendshapeScore(blendshapes, 'eyeLookOutLeft');
  const lookInL = getBlendshapeScore(blendshapes, 'eyeLookInLeft');
  const lookOutR = getBlendshapeScore(blendshapes, 'eyeLookOutRight');
  const lookInR = getBlendshapeScore(blendshapes, 'eyeLookInRight');
  const lookDownL = getBlendshapeScore(blendshapes, 'eyeLookDownLeft');
  const lookDownR = getBlendshapeScore(blendshapes, 'eyeLookDownRight');
  const lookUpL = getBlendshapeScore(blendshapes, 'eyeLookUpLeft');
  const lookUpR = getBlendshapeScore(blendshapes, 'eyeLookUpRight');

  const maxHorizGaze = Math.max(lookOutL, lookInL, lookOutR, lookInR);
  const maxVertGaze = Math.max(lookDownL, lookDownR, lookUpL, lookUpR);

  if (yawRatio < 0.34 || yawRatio > 0.66) {
    return { status: 'warning', label: 'Head turned away', isLooking: false };
  }

  if (maxHorizGaze > 0.45 || maxVertGaze > 0.5) {
    return { status: 'warning', label: 'Glancing away', isLooking: false };
  }

  return { status: 'good', label: 'Looking at camera', isLooking: true };
}

function classifyExpression(faceResult) {
  const blendshapes = faceResult?.faceBlendshapes?.[0]?.categories;
  if (!blendshapes) {
    return { status: 'not_detected', label: 'Face not detected' };
  }

  const smile =
    (getBlendshapeScore(blendshapes, 'mouthSmileLeft') +
      getBlendshapeScore(blendshapes, 'mouthSmileRight')) /
    2;
  const browDown =
    (getBlendshapeScore(blendshapes, 'browDownLeft') +
      getBlendshapeScore(blendshapes, 'browDownRight')) /
    2;
  const browUp = getBlendshapeScore(blendshapes, 'browInnerUp');
  const eyeWide =
    (getBlendshapeScore(blendshapes, 'eyeWideLeft') +
      getBlendshapeScore(blendshapes, 'eyeWideRight')) /
    2;

  if (smile > 0.35) {
    return { status: 'good', label: 'Warm / smiling' };
  }
  if (browDown > 0.42) {
    return { status: 'warning', label: 'Tense / furrowed brow' };
  }
  if (browUp > 0.38 || eyeWide > 0.4) {
    return { status: 'good', label: 'Expressive / engaged' };
  }
  return { status: 'neutral', label: 'Calm / neutral' };
}

function classifyPosture(poseResult) {
  const lm = poseResult?.landmarks?.[0];
  if (!lm || lm.length < 13) {
    return { status: 'not_detected', label: 'Upper body not visible' };
  }

  const leftShoulder = lm[11];
  const rightShoulder = lm[12];
  const nose = lm[0];

  if (
    (leftShoulder.visibility ?? 1) < 0.45 ||
    (rightShoulder.visibility ?? 1) < 0.45
  ) {
    return { status: 'not_detected', label: 'Step back to show shoulders' };
  }

  const shoulderSlope = Math.abs(leftShoulder.y - rightShoulder.y);
  const shoulderCenterX = (leftShoulder.x + rightShoulder.x) / 2;
  const headOffset = Math.abs(nose.x - shoulderCenterX);

  const leftWrist = lm[15];
  const rightWrist = lm[16];
  const handsVisible =
    (leftWrist && (leftWrist.visibility ?? 0) > 0.55 && leftWrist.y < 0.92) ||
    (rightWrist && (rightWrist.visibility ?? 0) > 0.55 && rightWrist.y < 0.92);

  if (shoulderSlope > 0.055) {
    return { status: 'warning', label: 'Shoulders tilted' };
  }
  if (headOffset > 0.085 || shoulderCenterX < 0.25 || shoulderCenterX > 0.75) {
    return { status: 'warning', label: 'Slightly off-center' };
  }
  if (handsVisible) {
    return { status: 'good', label: 'Balanced · gestures visible' };
  }
  return { status: 'good', label: 'Balanced posture' };
}

/**
 * On-device computer vision analysis using MediaPipe Tasks Vision.
 * Runs entirely in the browser; never records or uploads video frames.
 */
export function useVisionAnalyzer({
  videoElRef,
  cameraActive, // true when stream active & cameraEnabled & session running
  modules,
}) {
  const needFace = Boolean(
    modules?.eyeContact || modules?.lipMovement || modules?.facialExpression
  );
  const needPose = Boolean(modules?.bodyLanguage);

  const [modelState, setModelState] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error'
  const [modelError, setModelError] = useState('');

  const [signals, setSignals] = useState({
    eyeContact: { status: 'idle', label: 'Waiting for camera' },
    lipMovement: { status: 'idle', label: 'Waiting for camera' },
    facialExpression: { status: 'idle', label: 'Waiting for camera' },
    bodyLanguage: { status: 'idle', label: 'Waiting for camera' },
    eyeContactFrames: 0,
    totalFaceFrames: 0,
  });

  const faceLandmarkerRef = useRef(null);
  const poseLandmarkerRef = useRef(null);
  const mouthHistoryRef = useRef([]);
  const eyeContactFramesRef = useRef(0);
  const totalFaceFramesRef = useRef(0);
  const latestSignalsRef = useRef(signals);

  // Lazy-load MediaPipe models only when camera analysis is actually needed & active
  useEffect(() => {
    if (!cameraActive || (!needFace && !needPose)) {
      return undefined;
    }

    let cancelled = false;

    async function loadModels() {
      if (
        (needFace && faceLandmarkerRef.current) ||
        (!needFace && poseLandmarkerRef.current)
      ) {
        if (
          (!needFace || faceLandmarkerRef.current) &&
          (!needPose || poseLandmarkerRef.current)
        ) {
          setModelState('ready');
          return;
        }
      }

      setModelState('loading');
      setModelError('');

      try {
        const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_CDN);

        const tasks = [];
        if (needFace && !faceLandmarkerRef.current) {
          tasks.push(
            FaceLandmarker.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath: FACE_MODEL_URL,
                delegate: 'GPU',
              },
              outputFaceBlendshapes: true,
              runningMode: 'VIDEO',
              numFaces: 1,
            }).catch(() =>
              FaceLandmarker.createFromOptions(vision, {
                baseOptions: {
                  modelAssetPath: FACE_MODEL_URL,
                  delegate: 'CPU',
                },
                outputFaceBlendshapes: true,
                runningMode: 'VIDEO',
                numFaces: 1,
              })
            )
          );
        }

        if (needPose && !poseLandmarkerRef.current) {
          tasks.push(
            PoseLandmarker.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath: POSE_MODEL_URL,
                delegate: 'GPU',
              },
              runningMode: 'VIDEO',
              numPoses: 1,
            }).catch(() =>
              PoseLandmarker.createFromOptions(vision, {
                baseOptions: {
                  modelAssetPath: POSE_MODEL_URL,
                  delegate: 'CPU',
                },
                runningMode: 'VIDEO',
                numPoses: 1,
              })
            )
          );
        }

        const results = await Promise.all(tasks);
        if (cancelled) return;

        let idx = 0;
        if (needFace && !faceLandmarkerRef.current) {
          faceLandmarkerRef.current = results[idx];
          idx += 1;
        }
        if (needPose && !poseLandmarkerRef.current) {
          poseLandmarkerRef.current = results[idx];
        }

        setModelState('ready');
      } catch {
        if (cancelled) return;
        setModelState('error');
        setModelError(
          'On-device vision models could not load (check internet access). Camera preview remains active.'
        );
      }
    }

    loadModels();

    return () => {
      cancelled = true;
    };
  }, [cameraActive, needFace, needPose]);

  // Frame analysis loop (~5 fps to keep CPU/battery very light)
  useEffect(() => {
    if (!cameraActive || modelState !== 'ready') {
      return undefined;
    }

    let lastVideoTime = -1;

    const timer = setInterval(() => {
      const video = videoElRef.current;
      if (!video || video.readyState < 2 || video.currentTime === lastVideoTime) {
        return;
      }
      lastVideoTime = video.currentTime;
      const nowMs = performance.now();

      let nextEye = latestSignalsRef.current.eyeContact;
      let nextLip = latestSignalsRef.current.lipMovement;
      let nextExpr = latestSignalsRef.current.facialExpression;
      let nextPosture = latestSignalsRef.current.bodyLanguage;

      if (needFace && faceLandmarkerRef.current) {
        try {
          const faceResult = faceLandmarkerRef.current.detectForVideo(video, nowMs);
          if (modules?.eyeContact) {
            const eye = classifyEyeContact(faceResult);
            nextEye = { status: eye.status, label: eye.label };
            if (eye.status !== 'not_detected') {
              totalFaceFramesRef.current += 1;
              if (eye.isLooking) eyeContactFramesRef.current += 1;
            }
          }

          if (modules?.lipMovement) {
            const blendshapes = faceResult?.faceBlendshapes?.[0]?.categories;
            if (!blendshapes) {
              nextLip = { status: 'not_detected', label: 'Face not detected' };
            } else {
              const jawOpen = getBlendshapeScore(blendshapes, 'jawOpen');
              const history = mouthHistoryRef.current;
              history.push(jawOpen);
              if (history.length > 8) history.shift();

              const min = Math.min(...history);
              const max = Math.max(...history);
              const delta = max - min;

              if (delta > 0.09) {
                nextLip = { status: 'good', label: 'Active lip movement' };
              } else if (delta > 0.035) {
                nextLip = { status: 'neutral', label: 'Subtle movement' };
              } else {
                nextLip = { status: 'neutral', label: 'Mouth still' };
              }
            }
          }

          if (modules?.facialExpression) {
            nextExpr = classifyExpression(faceResult);
          }
        } catch {
          // Skip transient frame errors
        }
      }

      if (needPose && poseLandmarkerRef.current && modules?.bodyLanguage) {
        try {
          const poseResult = poseLandmarkerRef.current.detectForVideo(video, nowMs);
          nextPosture = classifyPosture(poseResult);
        } catch {
          // Skip transient frame errors
        }
      }

      const updated = {
        eyeContact: nextEye,
        lipMovement: nextLip,
        facialExpression: nextExpr,
        bodyLanguage: nextPosture,
        eyeContactFrames: eyeContactFramesRef.current,
        totalFaceFrames: totalFaceFramesRef.current,
      };
      latestSignalsRef.current = updated;
      setSignals(updated);
    }, 200);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraActive, modelState, needFace, needPose, videoElRef, modules]);

  // Clean up WASM instances on unmount
  useEffect(() => {
    return () => {
      try {
        faceLandmarkerRef.current?.close();
        poseLandmarkerRef.current?.close();
      } catch {
        // Ignore cleanup errors
      }
      faceLandmarkerRef.current = null;
      poseLandmarkerRef.current = null;
    };
  }, []);

  return {
    modelState,
    modelError,
    signals,
  };
}
