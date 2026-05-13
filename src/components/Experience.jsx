import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera, Environment } from '@react-three/drei';
import * as THREE from 'three';
import Glasses from './Glasses';

const Experience = ({ landmarks, videoSize, stream }) => {
  return (
    <Canvas>
      <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={50} />
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
      <pointLight position={[-10, -10, -10]} />
      
      {/* Background video */}
      {stream && (
        <VideoBackground stream={stream} />
      )}

      <Environment preset="city" />

      {landmarks && (
        <Glasses landmarks={landmarks} />
      )}
    </Canvas>
  );
};

function VideoBackground({ stream }) {
  const video = useMemo(() => {
    const v = document.createElement('video');
    v.srcObject = stream;
    v.play();
    return v;
  }, [stream]);

  const texture = useMemo(() => {
    const t = new THREE.VideoTexture(video);
    t.colorSpace = THREE.SRGBColorSpace;
    // Flip the texture horizontally because the video is mirrored
    t.repeat.set(-1, 1);
    t.offset.set(1, 0);
    return t;
  }, [video]);

  return (
    <mesh position={[0, 0, -1]}>
      <planeGeometry args={[10, 7.5]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
}

export default Experience;
