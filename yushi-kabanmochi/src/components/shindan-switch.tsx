/** The two free estimates, shown above each one so a visitor can tell them apart and switch. */
const TOOLS = [
  {
    id: "kessan",
    href: "/kessan",
    name: "決算診断",
    from: "決算書の5つの数字から",
    gives: "あといくら借りられそうか",
  },
  {
    id: "bukken",
    href: "/shindan",
    name: "物件診断",
    from: "物件の価格と自己資金から",
    gives: "毎月いくら手元に残るか",
  },
] as const;

export function ShindanSwitch({ current }: { current: (typeof TOOLS)[number]["id"] }) {
  return (
    <nav className="shindan-switch" aria-label="無料診断の種類">
      {TOOLS.map((tool) => (
        <a key={tool.id} href={tool.href} aria-current={tool.id === current ? "page" : undefined}>
          <b>{tool.name}</b>
          <span>{tool.from}</span>
          <strong>{tool.gives}</strong>
        </a>
      ))}
    </nav>
  );
}
