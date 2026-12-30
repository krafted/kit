export function tabsSearch(search: Record<string, unknown>): { tab?: string } {
  return search.tab === 'reviews' ? { tab: 'reviews' } : {}
}

export const routingExample = `import { useHydrated,useNavigate, useSearch } from "@tanstack/react-router"
import { Tabs } from "@/components/tabs/tabs"

// Pass this to createFileRoute as validateSearch.
export function validateSearch(search: Record<string, unknown>): { tab?: string } {
  return search.tab === "reviews" ? { tab: "reviews" } : {}
}

export function ReviewTabs() {
  const search = useSearch({ from: "/docs/tabs" })
  const tab = useHydrated() ? search.tab ?? "pulls" : "pulls"
  const navigate = useNavigate({ from: "/docs/tabs" })

  function select(value: string) {
    navigate({
      search: prev => ({
        ...prev,
        tab: value === "pulls" ? undefined : value,
      }),
      resetScroll: false,
    })
  }

  return (
    <Tabs.Root variant="underline" value={tab} onValueChange={select}>
      <Tabs.List aria-label="Pull requests">
        <Tabs.Trigger value="pulls">My PRs</Tabs.Trigger>
        <Tabs.Trigger value="reviews">My reviews</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="pulls">Your pull requests</Tabs.Content>
      <Tabs.Content value="reviews">Awaiting review</Tabs.Content>
    </Tabs.Root>
  )
}`
