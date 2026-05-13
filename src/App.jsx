import React, { useRef, useEffect, useState } from 'react';
import Experience from './components/Experience';
import './App.css';

function App() {
  const videoRef = useRef(null);
  const [landmarks, setLandmarks] = useState(null);
  const [videoSize, setVideoSize] = useState({ width: 640, height: 480 });
  const [stream, setStream] = useState(null);

  useEffect(() => {
    // Usamos las versiones globales cargadas por los scripts en index.html
    const FaceMesh = window.FaceMesh;
    const Camera = window.Camera;

    if (!FaceMesh || !Camera) {
        console.error("MediaPipe no está cargado. Asegúrate de tener conexión a internet.");
        return;
    }

    const fm = new FaceMesh({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
      },
    });

    fm.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    fm.onResults((results) => {
      if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
        setLandmarks(results.multiFaceLandmarks[0]);
      } else {
        setLandmarks(null);
      }
    });

    let camera = null;
    if (videoRef.current) {
      camera = new Camera(videoRef.current, {
        onFrame: async () => {
          if (videoRef.current && videoRef.current.readyState >= 2) {
            try {
              await fm.send({ image: videoRef.current });
            } catch (e) {
              console.error("Error al enviar frame a FaceMesh:", e);
            }
          }
        },
        width: 640,
        height: 480,
      });
      camera.start().then(() => {
        if (videoRef.current && videoRef.current.srcObject) {
          setStream(videoRef.current.srcObject);
        }
      });
    }

    return () => {
      if (camera) {
        camera.stop();
      }
      fm.close();
    };
  }, []);

  const handleVideoLoad = (e) => {
    const { videoWidth, videoHeight } = e.target;
    setVideoSize({ width: videoWidth, height: videoHeight });
  };

  return (
    <div className="container">
      <video
        ref={videoRef}
        className="input-video"
        onLoadedMetadata={handleVideoLoad}
        style={{ display: 'none' }}
        playsInline
      />
      <div className="canvas-container">
        <Experience landmarks={landmarks} videoSize={videoSize} stream={stream} />
      </div>
      {!landmarks && (
        <div className="overlay">
          <p>Buscando rostro...</p>
        </div>
      )}
      <div className="info-overlay">
        <h3>Virtual Try-On</h3>
        <p>Coloca tu rostro frente a la cámara</p>
      </div>
    </div>
  );
}

export default App;
