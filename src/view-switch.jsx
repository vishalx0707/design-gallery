import { createElement as h, useState } from 'react';
import { render } from 'preact';
import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group';

// Adapted from shadcn/ui's New York Radix Toggle Group with local CSS tokens.
// https://ui.shadcn.com/docs/components/radix/toggle-group
function ToggleGroup(props) {
  return h(ToggleGroupPrimitive.Root, {
    'data-slot': 'toggle-group',
    className: 'view-options',
    ...props,
  });
}

function ToggleGroupItem(props) {
  return h(ToggleGroupPrimitive.Item, {
    'data-slot': 'toggle-group-item',
    className: 'view-option',
    ...props,
  });
}

export function mountViewSwitch(host, onChange) {
  function ViewSwitch() {
    const [selection, setSelection] = useState('flow');
    return h(
      ToggleGroup,
      {
        type: 'single',
        value: selection,
        'aria-label': 'Gallery layout',
        onValueChange(next) {
          if (!next) return;
          setSelection(next);
          onChange(next);
        },
      },
      h(ToggleGroupItem, { value: 'flow' }, 'Scroll'),
      h(ToggleGroupItem, { value: 'index' }, 'Index'),
    );
  }

  render(h(ViewSwitch), host);
}
