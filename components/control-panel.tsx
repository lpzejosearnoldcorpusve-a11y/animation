'use client';

import { useScene } from '@/context/scene-context';
import { Button } from '@/components/ui/button';

export default function ControlPanel() {
  const { state, dispatch } = useScene();

  const applyForce = (objectId: string, direction: 'up' | 'down' | 'left' | 'right') => {
    const obj = state.objects.find((o) => o.id === objectId);
    if (!obj) return;

    const forceStrength = 5;
    const newVelocity = { ...obj.velocity };

    switch (direction) {
      case 'up':
        newVelocity.y += forceStrength;
        break;
      case 'left':
        newVelocity.x -= forceStrength;
        break;
      case 'right':
        newVelocity.x += forceStrength;
        break;
    }

    dispatch({
      type: 'UPDATE_OBJECT',
      payload: {
        id: objectId,
        updates: { velocity: newVelocity },
      },
    });
  };

  const selectedObj = state.objects.find((o) => o.id === state.selectedObjectId);

  return (
    <div className="flex gap-3 p-3 bg-slate-800 rounded-lg border border-slate-700 text-sm">
      <div className="flex flex-col gap-2">
        <label className="text-slate-300 font-semibold text-xs">Physics</label>
        <Button
          size="sm"
          onClick={() => dispatch({ type: 'TOGGLE_PHYSICS' })}
          variant={state.isPhysicsEnabled ? 'default' : 'outline'}
          className="text-xs"
        >
          {state.isPhysicsEnabled ? 'Physics ON' : 'Physics OFF'}
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-slate-300 font-semibold text-xs">Animation</label>
        <Button
          size="sm"
          disabled={!selectedObj}
          onClick={() => {
            if (selectedObj) {
              dispatch({
                type: 'UPDATE_OBJECT',
                payload: {
                  id: selectedObj.id,
                  updates: { isAnimating: !selectedObj.isAnimating },
                },
              });
            }
          }}
          variant={selectedObj?.isAnimating ? 'default' : 'outline'}
          className="text-xs"
        >
          {selectedObj?.isAnimating ? 'Stop' : 'Animate'}
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-slate-300 font-semibold text-xs">Forces</label>
        <div className="flex gap-2">
          <Button
            size="sm"
            disabled={!selectedObj}
            onClick={() => selectedObj && applyForce(selectedObj.id, 'up')}
            className="text-xs"
            variant="secondary"
          >
            Jump
          </Button>
          <Button
            size="sm"
            disabled={!selectedObj}
            onClick={() => selectedObj && applyForce(selectedObj.id, 'left')}
            className="text-xs"
            variant="secondary"
          >
            ←
          </Button>
          <Button
            size="sm"
            disabled={!selectedObj}
            onClick={() => selectedObj && applyForce(selectedObj.id, 'right')}
            className="text-xs"
            variant="secondary"
          >
            →
          </Button>
        </div>
      </div>
    </div>
  );
}
