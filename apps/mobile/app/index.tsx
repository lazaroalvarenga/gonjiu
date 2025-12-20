import { Redirect } from 'expo-router';

export default function Index() {
  // TODO: Add auth check
  return <Redirect href="/login" />;
}

