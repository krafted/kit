import * as Menu from '@radix-ui/react-dropdown-menu'
import { Bot, Check, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import './model-picker.css'
const models = ['5.6 Sol High', '5.6 Sol Fast', '5.5 Mini']
export function ModelPicker() {
  const [model, setModel] = useState(models[0])
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="model" aria-label={`Model: ${model}`} title={model}>
        <Bot size={15} aria-hidden />
        <span>{model}</span>
        <ChevronDown size={12} />
      </Menu.Trigger>
      <Menu.Content
        className="model-menu"
        side="top"
        align="start"
        sideOffset={7}
        collisionPadding={12}
        aria-label="Choose a model"
      >
        <Menu.RadioGroup value={model} onValueChange={setModel}>
          {models.map((name) => (
            <Menu.RadioItem className="model-option" key={name} value={name}>
              {name}
              <Menu.ItemIndicator>
                <Check size={15} aria-hidden />
              </Menu.ItemIndicator>
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  )
}
