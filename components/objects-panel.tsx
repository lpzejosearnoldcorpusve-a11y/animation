'use client';

import { useScene } from '@/context/scene-context';
import { Button } from '@/components/ui/button';

export default function ObjectsPanel() {
  const { state, dispatch } = useScene();

  const addObject = (type: 'cube' | 'sphere' | 'cylinder' | 'cone') => {
    dispatch({
      type: 'ADD_OBJECT',
      payload: {
        type,
        position: {
          x: (Math.random() - 0.5) * 4,
          y: 3,
          z: -5,
        },
        color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      },
    });
  };

  const removeSelected = () => {
    if (state.selectedObjectId) {
      dispatch({
        type: 'REMOVE_OBJECT',
        payload: state.selectedObjectId,
      });
    }
  };

  return (
    <div className="flex gap-3 p-3 bg-slate-800 rounded-lg border border-slate-700 text-sm">
      <div className="flex flex-col gap-2">
        <label className="text-slate-300 font-semibold text-xs">Add Objects</label>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => addObject('cube')} variant="secondary" className="text-xs">
            Cube
          </Button>
          <Button size="sm" onClick={() => addObject('sphere')} variant="secondary" className="text-xs">
            Sphere
          </Button>
          <Button size="sm" onClick={() => addObject('cylinder')} variant="secondary" className="text-xs">
            Cylinder
          </Button>
          <Button size="sm" onClick={() => addObject('cone')} variant="secondary" className="text-xs">
            Cone
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-slate-300 font-semibold text-xs">Actions</label>
        <div className="flex gap-2">
          <Button
            size="sm"
            disabled={!state.selectedObjectId}
            onClick={removeSelected}
            variant="destructive"
            className="text-xs"
          >
            Remove
          </Button>
          <Button
            size="sm"
            onClick={() => dispatch({ type: 'CLEAR_OBJECTS' })}
            variant="outline"
            className="text-xs"
          >
            Clear All
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-slate-300 font-semibold text-xs">Objects ({state.objects.length})</label>
        <div className="flex gap-1 flex-wrap max-w-xs">
          {state.objects.map((obj) => (
            <button
              key={obj.id}
              onClick={() => dispatch({ type: 'SELECT_OBJECT', payload: obj.id })}
              className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                state.selectedObjectId === obj.id
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {obj.type}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
