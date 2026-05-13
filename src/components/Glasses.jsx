import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import * as THREE from 'three';

const Glasses = ({ landmarks }) => {
  const group = useRef();
  const [model, setModel] = useState(null);
  const [error, setError] = useState(false);
  
  useEffect(() => {
    const loader = new GLTFLoader();
    loader.load(
      '/lentes.glb',
      (gltf) => {
        setModel(gltf.scene);
        setError(false);
      },
      undefined,
      (err) => {
        console.warn("No se pudo cargar /lentes.glb, usando placeholder rojo.");
        setError(true);
      }
    );
  }, []);

  useFrame(() => {
    if (!landmarks || !group.current) return;

    // MediaPipe landmarks:
    // 168: Centro entre los ojos (punto de referencia para posición)
    // 33: Ojo izquierdo (lado externo)
    // 263: Ojo derecho (lado externo)
    // 1: Punta de la nariz
    
    // Calculamos el centro exacto entre ambos ojos (usando puntos de las pupilas/centros)
    // Landmark 468 y 473 son los centros de los ojos (irises) en MediaPipe con refineLandmarks: true
    const leftIris = landmarks[468];
    const rightIris = landmarks[473];
    
    const eyeCenterX = (leftIris.x + rightIris.x) / 2;
    const eyeCenterY = (leftIris.y + rightIris.y) / 2;
    const eyeCenterZ = (leftIris.z + rightIris.z) / 2;

    const x = (0.5 - eyeCenterX) * 10;
    const y = (0.5 - eyeCenterY) * 7.5;
    const z = (eyeCenterZ * -18); // Aumentamos un poco la profundidad para que no "atraviese" la cara

    group.current.position.set(x, y, z);

    // Calcular rotación
    const eyeVector = new THREE.Vector3(
      rightIris.x - leftIris.x,
      rightIris.y - leftIris.y,
      rightIris.z - leftIris.z
    );

    // Ángulo en Z (inclinación lateral)
    const roll = Math.atan2(eyeVector.y, eyeVector.x);
    
    // Ángulo en Y (giro lateral de la cabeza)
    // Reducimos el multiplicador de 2.8 a 1.2 para que el giro sea más sutil y realista
    const yaw = Math.atan2(rightIris.z - leftIris.z, rightIris.x - leftIris.x) * 1.2;

    // Ángulo en X (mirar arriba/abajo)
    const forehead = landmarks[10];
    const chin = landmarks[152];
    const pitch = Math.atan2(forehead.y - chin.y, forehead.z - chin.z) + Math.PI/2;

    // Reducimos también la sensibilidad del cabeceo (pitch)
    group.current.rotation.set(pitch * 0.4, -yaw, roll); 

    // Ajuste vertical manual
    // Mantengo este ajuste para que las lunas sigan centradas en el ojo
    group.current.position.y -= 0.12; 
    
    // Escalar basado en la distancia entre iris
    const eyeDistance = Math.sqrt(
      Math.pow(rightIris.x - leftIris.x, 2) +
      Math.pow(rightIris.y - leftIris.y, 2)
    );
    const scale = eyeDistance * 13.5; 
    group.current.scale.set(scale, scale, scale);
  });

  return (
    <group ref={group}>
      {model ? (
        <primitive object={model} />
      ) : (
        // Placeholder: un cubo rojo si no hay modelo o mientras carga
        <mesh>
          <boxGeometry args={[1, 0.2, 0.1]} />
          <meshStandardMaterial color="red" />
        </mesh>
      )}
    </group>
  );
};

export default Glasses;
