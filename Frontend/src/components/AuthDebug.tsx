import { useAuth } from '@/context/AuthContext';

export default function AuthDebug() {
  const { user, token, loading } = useAuth();
  
  return (
    <div className="fixed top-20 right-4 bg-black text-white p-4 rounded-lg text-xs z-50">
      <div>Loading: {loading ? 'true' : 'false'}</div>
      <div>Token: {token ? 'exists' : 'null'}</div>
      <div>User: {user ? user.username : 'null'}</div>
    </div>
  );
}

