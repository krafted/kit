import { Menu } from '@kit/react/menu'
import { Bot, Check, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import './model-picker.css'
const models = ['5.6 Sol High', '5.6 Sol Fast', '5.5 Mini']
export function ModelPicker() {
  const [model, setModel] = useState(models[0])
  return (
    <Menu.Root>
      <Menu.Trigger variant="ghost" size="sm" className="model" aria-label={`Model: ${model}`} title={model}>
        <Bot size={15} aria-hidden />
        <span>{model}</span>
        <ChevronDown size={12} />
      </Menu.Trigger>
      <Menu.Content side="top" aria-label="Choose a model">
        {models.map((name) => (
          <Menu.RadioItem key={name} checked={model === name} onClick={() => setModel(name)}>
            {model === name && (
              <Menu.Icon>
                <Check size={15} />
              </Menu.Icon>
            )}
            {name}
          </Menu.RadioItem>
        ))}
      </Menu.Content>
    </Menu.Root>
  )
}
