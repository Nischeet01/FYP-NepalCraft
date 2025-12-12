import { useState } from 'react';
import { registerUser } from '@/lib/api';

export default function TestRegistration() {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testRegistration = async () => {
    setLoading(true);
    setResult('Testing registration...');
    
    try {
      const testData = {
        username: `test_${Date.now()}`,
        email: `test${Date.now()}@example.com`,
        password: 'TestPassword123',
        password_confirm: 'TestPassword123',
        role: 'artisan' as const
      };
      
      console.log('Test data:', testData);
      const response = await registerUser(testData);
      setResult(`✅ Success: ${JSON.stringify(response, null, 2)}`);
    } catch (error) {
      console.error('Test error:', error);
      setResult(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Test Registration</h1>
      
      <button
        onClick={testRegistration}
        disabled={loading}
        className="bg-blue-500 text-white px-6 py-2 rounded-lg disabled:opacity-50"
      >
        {loading ? 'Testing...' : 'Test Registration'}
      </button>
      
      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-2">Result:</h2>
        <pre className="bg-gray-100 p-4 rounded-lg text-sm overflow-auto">
          {result}
        </pre>
      </div>
    </div>
  );
}
