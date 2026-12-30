import { Menu } from '@kit/react/menu'
import { Check, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { ModelLogo } from './ModelLogo'
import './model-picker.css'
const models = [
  { name: 'Aster Bloom', mark: 'aster' },
  { name: 'Ember Kite', mark: 'ember' },
  { name: 'Cedar Mist', mark: 'cedar' },
] as const
export function ModelPicker() {
  const [model, setModel] = useState<(typeof models)[number]>(models[0])
  return (
    <Menu.Root>
      <Menu.Trigger
        variant="ghost"
        size="sm"
        className="model"
        aria-label={`Model: ${model.name}`}
        title={model.name}
      >
        <ModelLogo mark={model.mark} />
        <span>{model.name}</span>
        <ChevronDown size={12} />
      </Menu.Trigger>
      <Menu.Content side="top" aria-label="Choose a model">
        {models.map((option) => (
          <Menu.RadioItem key={option.mark} checked={model === option} onClick={() => setModel(option)}>
            <Menu.Icon>
              <ModelLogo mark={option.mark} />
            </Menu.Icon>
            {option.name}
            {model === option && (
              <span className="model-check">
                <Check size={15} aria-hidden />
              </span>
            )}
          </Menu.RadioItem>
        ))}
      </Menu.Content>
    </Menu.Root>
  )
}
