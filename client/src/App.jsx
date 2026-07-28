import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'


function App() {
  const [message, setMessage] = useState("");


  return (
    <div
      style={{
        textAlign: "center",
        marginTop: "100px",
        fontFamily: "Arial",
      }}
    >
     

      <h2>React + Express</h2>

      <p>react is running <span className='text-xl text-green-500'>with tailwind</span> and express</p>
    </div>
  );
}

export default App;