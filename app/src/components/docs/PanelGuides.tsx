import { useState } from 'react'
import { Dialog } from '@kit/react/dialog'
import { Accordion } from '@kit/react/accordion'
import { questions } from '../../lib/examples/panels'
import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Choice, PreviewControls } from './PreviewControls'
const layouts = ['auto', 'modal', 'sheet'] as const
const sizes = ['sm', 'md', 'lg', 'auto', 'full'] as const
export function DialogPreview() {
  const [size, resize] = useState<(typeof sizes)[number]>('md')
  const [presentation, show] = useState<(typeof layouts)[number]>('auto')
  const [material, surface] = useState<'solid' | 'glass'>('solid')
  const [sheet, setSheet] = useState<'on' | 'off'>('off')
  const [scale, depth] = useState<'on' | 'off'>('off')
  const [outside, set] = useState<'close' | 'ignore'>('close')
  return (
    <div className="tooltip-demo">
      <div className="samples">
        <Example>
          <Dialog.Root
            material={material}
            scaleSheet={sheet === 'on'}
            scaleBackground={scale === 'on'}
            size={size}
            presentation={presentation}
            closeOnOutsideClick={outside === 'close'}
          >
            <Dialog.Trigger>Project access</Dialog.Trigger>
            <Dialog.Content>
              <Dialog.Title>Project access</Dialog.Title>
              <Dialog.Description>
                Only invited teammates can open this project. Anyone with a preview link can view the latest
                version.
              </Dialog.Description>
              <Dialog.Close>Got it</Dialog.Close>
            </Dialog.Content>
          </Dialog.Root>
        </Example>
      </div>
      <PreviewControls>
        <Choice label="Presentation" value={presentation} options={layouts} change={show} />
        <Choice label="Size" value={size} options={sizes} change={resize} />
        <Choice label="Material" value={material} options={['solid', 'glass'] as const} change={surface} />
        <Choice label="Sheet scale" value={sheet} options={['off', 'on'] as const} change={setSheet} />
        <Choice label="Page scale" value={scale} options={['off', 'on'] as const} change={depth} />
        <Choice label="Outside" value={outside} options={['close', 'ignore'] as const} change={set} />
      </PreviewControls>
    </div>
  )
}
export function AccordionPreview() {
  const [mode, set] = useState<'single' | 'multiple'>('single')
  return (
    <div className="tooltip-demo">
      <div className="samples">
        <div style={{ width: 'min(100% - 40px, 25rem)', paddingBlock: '18px', textAlign: 'left' }}>
          <Example>
            <Accordion.Root mode={mode}>
              {questions.map(([label, text]) => (
                <Accordion.Item key={label} label={label}>
                  {text}
                </Accordion.Item>
              ))}
            </Accordion.Root>
          </Example>
        </div>
      </div>
      <PreviewControls>
        <Choice label="Mode" value={mode} options={['single', 'multiple'] as const} change={set} />
      </PreviewControls>
    </div>
  )
}
export function DialogGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Place one trigger and one content panel in each root. Use a title, an optional description and a
        clearly labeled close button. Forms inside the panel can use <code>method="dialog"</code>.
      </p>
      <p>
        The modal becomes a bottom sheet at 640px and below. Set <code>presentation</code> to{' '}
        <code>modal</code> or <code>sheet</code> to keep one layout. Drag the sheet handle down to dismiss.
        Short drags settle back into place. On touchscreens, you can also pull down from the top of the
        scrolling content. Add <code>data-no-drag</code> to a custom control to reserve its gestures.
      </p>
      <p>
        The default surface is solid. Use <code>material="glass"</code> for a translucent panel over imagery
        or a canvas. It falls back to solid when transparency is reduced or blur is unavailable.
      </p>
      <p>
        Sheets keep their width as you drag by default. Enable <code>scaleSheet</code> to shrink the sheet by
        up to 4% as it slides down. This works independently of background scaling. Both effects respect
        reduced motion.
      </p>
      <p>
        Set <code>scaleBackground</code> on the root to shrink and round the page behind an open sheet. The
        page follows the drag and returns to full size on dismissal. The effect skips centered modals. By
        default it scales the body. To limit it to an app shell, put <code>data-dialog-background</code> on a
        full-width ancestor with its own background.
      </p>
      <p>
        Choose <code>sm</code>, <code>md</code> or <code>lg</code> for a fixed maximum width,{' '}
        <code>auto</code> to fit content or <code>full</code> for the viewport. Full sheets leave a safe gap
        above their rounded corners. Full modals cover the viewport. Set <code>closeOnOutsideClick</code> to
        false to ignore backdrop clicks.
      </p>
      <ApiReference component="dialog" />
      <h2 id="accessibility">Accessibility</h2>
      <p>
        The native dialog makes the rest of the page inert. Focus moves inside when opened and returns to the
        trigger on dismissal. Escape closes the dialog. Keep a visible close control so dragging is optional.
      </p>
    </>
  )
}
export function AccordionGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Give each item a short label and place its contents inside. Use <code>defaultOpen</code> to start
        expanded. By default, opening an item closes its sibling. Set <code>mode="multiple"</code> to keep
        several items open.
      </p>
      <ApiReference component="accordion" />
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Each item uses a native summary and details element. Enter and Space toggle a section. Up and Down
        move between enabled summaries. Home and End jump to the first and last. Reduced motion disables
        transitions.
      </p>
    </>
  )
}
