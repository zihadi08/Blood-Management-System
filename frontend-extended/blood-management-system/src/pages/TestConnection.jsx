import { useState, useEffect } from 'react'
import axios from 'axios'

const TestConnection = () => {
  const [status, setStatus] = useState('testing...')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    testBackendConnection()
  }, [])

  const testBackendConnection = async () => {
    try {
      setStatus('Testing connection to backend...')
      
      // Test 1: Basic connection
      const response = await axios.get('http://localhost:8000/api/auth/donors/')
      setStatus('Connection successful!')
      setData(response.data)
    } catch (err) {
      setStatus('Connection failed!')
      setError(err.message)
      console.error('Connection error:', err)
    }
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>Connection Test</h1>
      <div style={{ 
        padding: '10px', 
        backgroundColor: error ? '#fee2e2' : '#d1fae5',
        border: `2px solid ${error ? '#ef4444' : '#10b981'}`,
        borderRadius: '8px',
        marginBottom: '20px'
      }}>
        <strong>Status:</strong> {status}
      </div>
      
      {error && (
        <div style={{ 
          padding: '15px', 
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <h3 style={{ color: '#dc2626', marginTop: 0 }}>Error Details:</h3>
          <p><strong>Message:</strong> {error}</p>
          <p><strong>Possible causes:</strong></p>
          <ul>
            <li>Django backend not running</li>
            <li>CORS not configured properly</li>
            <li>Wrong API URL</li>
            <li>Network connectivity issue</li>
          </ul>
        </div>
      )}

      {data && (
        <div style={{ 
          padding: '15px', 
          backgroundColor: '#f0f9ff',
          border: '1px solid #bae6fd',
          borderRadius: '8px'
        }}>
          <h3 style={{ color: '#0369a1', marginTop: 0 }}>Response Data:</h3>
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
      )}

      <div style={{ marginTop: '20px' }}>
        <button 
          onClick={testBackendConnection}
          style={{
            padding: '10px 20px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Test Again
        </button>
      </div>
    </div>
  )
}

export default TestConnection