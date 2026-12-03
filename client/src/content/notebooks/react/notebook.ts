import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'react',
  title: 'React',
  name: 'React JS',
  tagline: 'Components, props and state, hooks, rendering, routing, data fetching and performance: the R in MERN.',
  color: 'blue',
  pillar: 'frontend',
  order: 50,
  cover: {
    big: 'REACT',
    full: 'React JS',
    cloud: ['Components,', 'props, state,', 'hooks:', 'UI = f(state)'],
    art: {
      topLeft: iconArt('pc', 'React'),
      topRight: flowArt(['State changes', 'Re-render', 'Diff (VDOM)', 'Update DOM']),
      left: codeArt(['function App() {', '  const [n, setN] =', '    useState(0);', '  return <h1>{n}</h1>;', '}'], 'Component'),
      centre: hubArt('Component', ['Props\nin', 'State\ninside', 'UI\nout', 'Events\nback'], 'box'),
    },
    side: { title: 'Hooks', items: ['useState', 'useEffect', 'useRef', 'useMemo'] },
    why: { title: 'Why React ?', items: ['Most-used UI library', 'Reusable components', 'Huge ecosystem', 'Skills carry to React Native'] },
    footer: 'UI is a function of state!',
  },
  // One page per Fundamentals topic, in the same order as the lessons (content/fundamentals.ts links each
  // topic to its page). The outlines are the lessons' goals; the notes themselves come from the owner.
  pages: [
    pg('components-props', 'Components & Props', 'Why one giant component hurts', 'Props are function arguments', 'Props are read-only', 'Sending events up with callbacks', 'children and prop drilling'),
    pg('state-rendering', 'State & Re-rendering', 'The component tree; props flow down', 'Why changing a variable doesn’t update the screen', 'Render → reconcile → commit', 'Never mutate state', 'Where to put state'),
    pg('use-effect', 'useEffect & the Lifecycle', 'When an effect runs', 'The dependency array', 'Stale data from missing dependencies', 'Races and cleanup', 'When you don’t need an effect'),
    pg('lists-keys', 'Lists & Keys', 'How React matches items', 'Inserting at the top without keys', 'How keys fix it', 'Why the index is a bad key', 'Keys to reset a component'),
    pg('context', 'Lifting State & Context', 'Two copies of state drift apart', 'Lifting state to the common parent', 'What Context is for', 'Provider + custom hook', 'Choosing where state lives'),
    pg('routing', 'Client-side Routing', 'Multi-page vs single-page apps', 'Mapping URLs to components', 'Links that don’t reload', 'URL params and search params', 'Refresh 404s and the fallback'),
    pg('data-fetching', 'Fetching Data in React', 'Server state vs UI state', 'Loading, error, empty, success', 'One query cache, not many fetches', 'Stale-while-revalidate', 'Refreshing after a change'),
    pg('performance', 'Performance & Memoization', 'Measure before optimising', 'Moving state down', 'React.memo', 'useCallback and useMemo', 'When not to bother'),
    revision('Props vs state', 'Controlled vs uncontrolled', 'useMemo vs useCallback', 'Key vs index'),
  ],
});
