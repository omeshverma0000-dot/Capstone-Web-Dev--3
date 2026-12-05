import { Empty } from '../components/UI.jsx';
export default function NotFound() {
  return <Empty title="Page not found" hint="The page you opened does not exist." to="/" cta="Back to home" />;
}
