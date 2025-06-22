import { ToastContainer, toast } from 'react-toastify';
import React, { useState, useEffect } from 'react';
import 'react-toastify/dist/ReactToastify.css';
import { ethers } from 'ethers';
import UpdateChecker from './components/UpdateChecker';
import VerificationPanel from './components/VerificationPanel';
import UploadPanel from './components/UploadPanel';
import contractAddress from './contract-address.json';
import VersionHistory from './components/VersionHistory';
import UpdateRegistry from './contracts/UpdateRegistry.json';
import SignInSignUp from './components/SignInSignUp';
import HeroSection from './components/HeroSection';
import adminEmails from './admin-emails.json';
import './index.css';

function App() {
  const [authenticated, setAuthenticated] = useState(!!localStorage.getItem("currentEmail"));
  const [isAdmin, setIsAdmin] = useState(false);
  const [contract, setContract] = useState(null);
  const [wallet, setWallet] = useState('');
  const [userName, setUserName] = useState('');
  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') === 'true');

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const init = async () => {
      try {
        if (!window.ethereum) return;

        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        setWallet(address);

        const updateContract = new ethers.Contract(contractAddress.address, UpdateRegistry.abi, signer);
        setContract(updateContract);

        const currentEmail = localStorage.getItem("currentEmail");
        const userData = JSON.parse(localStorage.getItem(currentEmail));
        if (userData?.first) setUserName(userData.first);

        const match = adminEmails.adminList.find(
          entry => entry.email === currentEmail && entry.wallet.toLowerCase() === address.toLowerCase()
        );

        if (match) {
          setIsAdmin(true);
          toast.success("✅ You are logged in as Admin (email+wallet matched)", {
            position: "top-center",
            theme: darkMode ? "dark" : "colored"
          });
        } else {
          setIsAdmin(false);
          toast.info("👤 You are logged in as a user", {
            position: "top-center",
            theme: darkMode ? "dark" : "light"
          });
        }
        console.log("🧪 Wallet Address:", address);
        console.log("📧 Email:", currentEmail);
        console.log("🔍 Admin Matched:", !!match);
      } catch (err) {
        console.error("Failed to initialize app:", err);
        localStorage.removeItem("currentEmail");
        setAuthenticated(false);
      }
    };

    if (authenticated) init();
  }, [authenticated, darkMode]);

  const handleLogout = () => {
    localStorage.removeItem("currentEmail");
    setAuthenticated(false);
    window.location.reload();
  };

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  if (!authenticated) {
    return <SignInSignUp onAccess={() => setAuthenticated(true)} />;
  }

  return (
    <div className="main-container p-6">
      <ToastContainer />
      <HeroSection />

      <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
        <div>
          <h3 className="role-label">{isAdmin ? '🛡 Admin Panel' : '👤 User Dashboard'}</h3>
          {userName && <p style={{ margin: 0, fontSize: '0.9rem' }}>Hello, {userName} 👋</p>}
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button onClick={toggleDarkMode} style={{
            padding: '6px 12px',
            background: darkMode ? '#333' : '#2196f3',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}>
            {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>

          <button onClick={handleLogout} style={{
            padding: '6px 12px',
            background: '#f44336',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}>
            Logout
          </button>
        </div>
      </div>

      <UpdateChecker contract={contract} />
      <VerificationPanel contract={contract} />

      {isAdmin && (
        <>
          <UploadPanel wallet={wallet} contract={contract} />
          <VersionHistory contract={contract} />
        </>
      )}
    </div>
  );
}

export default App;



