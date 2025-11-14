'use client';

import React, { createContext, useContext, useReducer, useCallback } from 'react';

export interface SceneObject {
  id: string;
  type: 'cube' | 'sphere' | 'cylinder' | 'cone';
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: number;
  color: string;
  velocity: { x: number; y: number; z: number };
  isAnimating: boolean;
}

interface SceneState {
  objects: SceneObject[];
  selectedObjectId: string | null;
  gravity: number;
  isPhysicsEnabled: boolean;
  cameraPosition: { x: number; y: number; z: number };
  autoRotate: boolean;
}

interface SceneAction {
  type: 'ADD_OBJECT' | 'REMOVE_OBJECT' | 'UPDATE_OBJECT' | 'SELECT_OBJECT' | 'TOGGLE_PHYSICS' | 'TOGGLE_AUTO_ROTATE' | 'UPDATE_GRAVITY' | 'CLEAR_OBJECTS' | 'UPDATE_CAMERA';
  payload?: any;
}

const SceneContext = createContext<{
  state: SceneState;
  dispatch: React.Dispatch<SceneAction>;
} | undefined>(undefined);

const initialState: SceneState = {
  objects: [
    {
      id: '1',
      type: 'cube',
      position: { x: -2, y: 1, z: -5 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: 1,
      color: '#3B82F6',
      velocity: { x: 0, y: 0, z: 0 },
      isAnimating: false,
    },
    {
      id: '2',
      type: 'sphere',
      position: { x: 0, y: 2, z: -5 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: 1,
      color: '#EC4899',
      velocity: { x: 0, y: 0, z: 0 },
      isAnimating: false,
    },
    {
      id: '3',
      type: 'cylinder',
      position: { x: 2, y: 1, z: -5 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: 1,
      color: '#10B981',
      velocity: { x: 0, y: 0, z: 0 },
      isAnimating: false,
    },
  ],
  selectedObjectId: null,
  gravity: -9.8,
  isPhysicsEnabled: true,
  cameraPosition: { x: 0, y: 2, z: 0 },
  autoRotate: false,
};

function sceneReducer(state: SceneState, action: SceneAction): SceneState {
  switch (action.type) {
    case 'ADD_OBJECT': {
      const newObject: SceneObject = {
        id: Date.now().toString(),
        type: action.payload.type || 'cube',
        position: action.payload.position || { x: 0, y: 2, z: -5 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: 1,
        color: action.payload.color || '#3B82F6',
        velocity: { x: 0, y: 0, z: 0 },
        isAnimating: false,
      };
      return { ...state, objects: [...state.objects, newObject] };
    }
    case 'REMOVE_OBJECT':
      return {
        ...state,
        objects: state.objects.filter((obj) => obj.id !== action.payload),
        selectedObjectId: state.selectedObjectId === action.payload ? null : state.selectedObjectId,
      };
    case 'UPDATE_OBJECT':
      return {
        ...state,
        objects: state.objects.map((obj) =>
          obj.id === action.payload.id ? { ...obj, ...action.payload.updates } : obj
        ),
      };
    case 'SELECT_OBJECT':
      return { ...state, selectedObjectId: action.payload };
    case 'TOGGLE_PHYSICS':
      return { ...state, isPhysicsEnabled: !state.isPhysicsEnabled };
    case 'TOGGLE_AUTO_ROTATE':
      return { ...state, autoRotate: !state.autoRotate };
    case 'UPDATE_GRAVITY':
      return { ...state, gravity: action.payload };
    case 'CLEAR_OBJECTS':
      return { ...state, objects: [], selectedObjectId: null };
    case 'UPDATE_CAMERA':
      return { ...state, cameraPosition: action.payload };
    default:
      return state;
  }
}

export function SceneProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(sceneReducer, initialState);

  return (
    <SceneContext.Provider value={{ state, dispatch }}>
      {children}
    </SceneContext.Provider>
  );
}

export function useScene() {
  const context = useContext(SceneContext);
  if (!context) {
    throw new Error('useScene must be used within SceneProvider');
  }
  return context;
}
