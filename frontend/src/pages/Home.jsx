import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

function Home() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');

  const handleContinue = () => {
    if (username.trim()) {
      localStorage.setItem('username', username);
      navigate('/upload');
    } else {
      alert('Please enter your name!');
    }
  };

  return (
    <div className="page-container">
      <div className="content-card">
        <div className="icon">👔</div>
        <h1 className="main-title">Wardrobe AI</h1>
        <p className="subtitle">Your personal outfit assistant</p>
        
        <input
          type="text"
          placeholder="Enter your name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleContinue()}
          className="input-field"
        />
        
        <button onClick={handleContinue} className="primary-btn">
          Get Started →
        </button>
      </div>

      <style jsx>{`
        .page-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #ffd1dc 0%, #e0c3fc 50%, #d4f1f4 100%);
          padding: 20px;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        .content-card {
          background: white;
          padding: 50px;
          border-radius: 30px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.1);
          text-align: center;
          max-width: 500px;
          width: 100%;
        }

        .icon {
          font-size: 4rem;
          margin-bottom: 20px;
        }

        .main-title {
          font-size: 2.8rem;
          margin: 0 0 10px 0;
          color: #2d3748;
          font-weight: 700;
        }

        .subtitle {
          color: #718096;
          font-size: 1.1rem;
          margin-bottom: 40px;
        }

        .input-field {
          width: 100%;
          padding: 15px 20px;
          font-size: 1.1rem;
          border: 2px solid #e2e8f0;
          border-radius: 15px;
          margin-bottom: 25px;
          box-sizing: border-box;
          transition: border 0.3s;
        }

        .input-field:focus {
          outline: none;
          border-color: #b794f6;
        }

        .primary-btn {
          width: 100%;
          padding: 15px;
          font-size: 1.2rem;
          background: linear-gradient(135deg, #b794f6 0%, #fbc2eb 100%);
          color: white;
          border: none;
          border-radius: 15px;
          cursor: pointer;
          font-weight: 600;
          transition: transform 0.2s;
        }

        .primary-btn:hover {
          transform: translateY(-2px);
        }
      `}</style>
    </div>
  );
}

export default Home;