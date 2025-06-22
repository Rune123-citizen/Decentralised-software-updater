import React from 'react';

const ConnectWallet = ({ setWallet }) => {
const [isloading,setIsLoading]=useState(false);
const [error,setError]=useState(null);
  const connect = async () => {
    if (window.ethereum) {
      try {
      setIsLoading(true);
      setError(null);
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts"
        });
        const network=await window.ethereum.request({method:'eth_chainId'});
        if(network!='0x5'){
        alert("Please switch to the Sepolia network!");
        setIsLoading(false);
        return;
        }
        setWallet(accounts[0]);
      } catch (err) {
        console.error("User denied access");
        setError("user denied access to Metamask.");
      }finally{
      setIsLoading(false);
      }
    } else {
      alert("MetaMask not found!");
    }
  };

  return (
    <div className="p-4">
      <button onClick={connect} className="bg-blue-600 text-white px-4 py-2 rounded"
      disabled={isLoading}>
      {isLoading ? "Connecting..." : "Connect MetaMask"}
      </button>
      {error && <p className="text-red-500 mt-2">{error}</p>}
    </div>
  );
};

export default ConnectWallet;

