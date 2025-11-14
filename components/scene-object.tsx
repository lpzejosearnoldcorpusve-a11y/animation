'use client';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'a-sphere': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { radius?: string };
      'a-cylinder': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { radius?: string; height?: string };
      'a-cone': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { 'radius-bottom'?: string; height?: string };
      'a-box': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { position?: string; scale?: string; color?: string; wireframe?: string; material?: string };
    }
  }
}

import { useEffect, useRef } from 'react';
import { useScene } from '@/context/scene-context';
import type { SceneObject as SceneObjectType } from '@/context/scene-context';

interface SceneObjectProps {
  object: SceneObjectType;
  isSelected: boolean;
}

export default function SceneObject({ object, isSelected }: SceneObjectProps) {
  const { dispatch } = useScene();
  const elementRef = useRef<any>(null);

  // Animation loop
  useEffect(() => {
    if (!object.isAnimating) return;

    const animateId = setInterval(() => {
      const newRotation = {
        x: object.rotation.x + 0.01,
        y: object.rotation.y + 0.02,
        z: object.rotation.z + 0.015,
      };

      dispatch({
        type: 'UPDATE_OBJECT',
        payload: {
          id: object.id,
          updates: { rotation: newRotation },
        },
      });
    }, 16);

    return () => clearInterval(animateId);
  }, [object.isAnimating, object.id, object.rotation, dispatch]);

  const baseProps = {
    position: `${object.position.x} ${object.position.y} ${object.position.z}`,
    rotation: `${object.rotation.x} ${object.rotation.y} ${object.rotation.z}`,
    scale: `${object.scale} ${object.scale} ${object.scale}`,
    color: object.color,
    material: `metalness: 0.3; roughness: 0.7`,
    physics: 'type: dynamic; mass: 1; linearDamping: 0.3; angularDamping: 0.3',
    onClick: () => dispatch({ type: 'SELECT_OBJECT', payload: object.id }),
    onMouseEnter: (e: any) => {
      if (elementRef.current) {
        elementRef.current.setAttribute('scale', `${object.scale * 1.1} ${object.scale * 1.1} ${object.scale * 1.1}`);
      }
    },
    onMouseLeave: (e: any) => {
      if (elementRef.current) {
        elementRef.current.setAttribute('scale', `${object.scale} ${object.scale} ${object.scale}`);
      }
    },
  };

  const renderShape = () => {
    switch (object.type) {
      case 'sphere':
        return <a-sphere ref={elementRef} radius="0.5" {...baseProps} />;
      case 'cylinder':
        return <a-cylinder ref={elementRef} radius="0.5" height="1" {...baseProps} />;
      case 'cone':
        return <a-cone ref={elementRef} radius-bottom="0.5" height="1" {...baseProps} />;
      case 'cube':
      default:
        return <a-box ref={elementRef} {...baseProps} />;
    }
  };

  return (
    <>
      {renderShape()}
      {isSelected && (
        <a-box
          position={`${object.position.x} ${object.position.y} ${object.position.z}`}
          scale={`${object.scale * 1.2} ${object.scale * 1.2} ${object.scale * 1.2}`}
          color="transparent"
          wireframe="true"
          material="opacity: 0.5; color: #10B981"
        />
      )}
    </>
  );
}
