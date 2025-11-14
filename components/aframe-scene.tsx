'use client';

import { useEffect, useRef, useState } from 'react';
import { useScene } from '@/context/scene-context';
import SceneObject from './scene-object';

declare global {
  interface Window {
    AFRAME?: any;
  }
}

export default function AFrameScene() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const { state, dispatch } = useScene();
  const [isAFrameLoaded, setIsAFrameLoaded] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // Detectar si estamos en el cliente
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Cargar A-Frame solo en el cliente
  useEffect(() => {
    if (!isClient) return;

    if (window.AFRAME) {
      setIsAFrameLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://aframe.io/releases/1.4.2/aframe.min.js';
    script.async = true;
    
    script.onload = () => {
      setIsAFrameLoaded(true);
      console.log('A-Frame loaded successfully');
    };
    
    script.onerror = () => {
      console.error('Failed to load A-Frame');
    };
    
    document.head.appendChild(script);

    return () => {
      // Limpiar si es necesario
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [isClient]);

  // Physics simulation (solo en cliente)
  useEffect(() => {
    if (!isAFrameLoaded || !state.isPhysicsEnabled) return;

    let animationFrameId: number;

    const updatePhysics = () => {
      state.objects.forEach((obj) => {
        if (obj.velocity.y !== 0 || obj.velocity.x !== 0 || obj.velocity.z !== 0) {
          const newVelocity = { 
            x: obj.velocity.x * 0.99,
            y: obj.velocity.y + state.gravity * 0.016,
            z: obj.velocity.z * 0.99
          };

          const newPosition = {
            x: obj.position.x + newVelocity.x * 0.016,
            y: obj.position.y + newVelocity.y * 0.016,
            z: obj.position.z + newVelocity.z * 0.016
          };

          if (newPosition.y <= 0) {
            newPosition.y = 0;
            newVelocity.y = Math.abs(newVelocity.y) * 0.6;
            newVelocity.x *= 0.8;
            newVelocity.z *= 0.8;
          }

          if (Math.abs(newVelocity.y) > 0.01 || Math.abs(newVelocity.x) > 0.01 || Math.abs(newVelocity.z) > 0.01) {
            dispatch({
              type: 'UPDATE_OBJECT',
              payload: {
                id: obj.id,
                updates: {
                  position: newPosition,
                  velocity: newVelocity,
                },
              },
            });
          }
        }
      });

      if (state.isPhysicsEnabled) {
        animationFrameId = requestAnimationFrame(updatePhysics);
      }
    };

    animationFrameId = requestAnimationFrame(updatePhysics);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isAFrameLoaded, state.isPhysicsEnabled, state.objects, state.gravity, dispatch]);

  // Render diferente entre server y client
  if (!isClient) {
    // Server-side rendering - contenido simple
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900">
        <div className="text-white text-center">
          <div className="animate-pulse rounded-full h-12 w-12 bg-blue-500 mx-auto mb-4"></div>
          <p>Loading 3D Scene...</p>
        </div>
      </div>
    );
  }

  if (!isAFrameLoaded) {
    // Client-side pero A-Frame no cargado
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading A-Frame Engine...</p>
        </div>
      </div>
    );
  }

  // Client-side con A-Frame cargado
  return (
    <div className="w-full h-full" ref={sceneRef}>
      <a-scene
        background="color: #0f172a"
        vr-mode-ui="enabled: false"
        renderer="antialias: true; colorManagement: true"
        embedded
      >
        {/* Lighting */}
        <a-light type="ambient" intensity="0.6" color="#ffffff" />
        <a-light type="directional" intensity="0.8" position="5 10 7" color="#ffffff" />
        <a-light type="point" intensity="0.5" position="-5 5 -5" color="#ec4899" />
        <a-light type="point" intensity="0.5" position="5 5 -5" color="#3b82f6" />

        {/* Camera with controls */}
        <a-entity 
          camera 
          position={`${state.cameraPosition.x} ${state.cameraPosition.y} ${state.cameraPosition.z}`}
          look-controls="pointerLockEnabled: true"
          wasd-controls="enabled: true"
        />

        {/* 3D Objects */}
        {state.objects.map((obj) => (
          <SceneObject 
            key={obj.id} 
            object={obj} 
            isSelected={state.selectedObjectId === obj.id} 
          />
        ))}

        {/* Ground/Floor */}
        <a-plane
          position="0 0 0"
          rotation="-90 0 0"
          width="20"
          height="20"
          color="#1e293b"
          material="metalness: 0.5; roughness: 0.5"
          static-body=""
        />

        {/* Sky */}
        <a-sky color="#0f172a" />
      </a-scene>
    </div>
  );
}