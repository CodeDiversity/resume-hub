import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function App() {
  const navigate = useNavigate()

  useEffect(() => {
    navigate('/landing')
  }, [navigate])

  return null
}

export default App
