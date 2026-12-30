<script lang="ts">
  import { Menu } from './menu'
  import { Button } from '../button/button'
  let { choose }: { choose: () => void } = $props()
</script>

<Button shape="circle" variant="outline">A</Button>
<Button href="#hello" shape="circle" variant="outline">B</Button>
<Button disabled>C</Button>
<Button disabled href="#hello">D</Button>
<Button loading variant="destructive" onclick={choose}>Delete</Button>
<Button loading href="#hello" onclick={choose}>Open</Button>
<Menu.Root>
  <Menu.Trigger variant="outline" shape="pill" size="sm">Options</Menu.Trigger>
  <Menu.Content>
    <Menu.Item>
      <Menu.Icon />
      One
    </Menu.Item>
    <Menu.Item disabled>Two</Menu.Item>
    <Menu.Separator />
    <Menu.RadioItem intent="destructive" checked onclick={choose}>Three</Menu.RadioItem>
  </Menu.Content>
</Menu.Root>
