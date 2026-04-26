// "use client";
// import { createContext, useContext, useEffect, useState, useCallback } from "react";
// import { ethers } from "ethers";

// const Web3Context = createContext(null);
// const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// export function Web3Provider({ children }) {
//   const [account, setAccount] = useState(null);
//   const [provider, setProvider] = useState(null);
//   const [signer, setSigner] = useState(null);
//   const [contract, setContract] = useState(null);
//   const [chainId, setChainId] = useState(null);
//   const [connecting, setConnecting] = useState(false);
//   const [contractInfo, setContractInfo] = useState(null);
//   const [error, setError] = useState(null);

//   // Load contract ABI + address from REST API
//   const loadContractInfo = useCallback(async () => {
//     try {
//       const res = await fetch(`${API_URL}/api/abi`);
//       const json = await res.json();


//       if (json.success) setContractInfo(json.data);
//     } catch (e) {
//       console.error("Could not load contract info from API:", e);
//     }
//   }, []);

//   useEffect(() => { loadContractInfo(); }, [loadContractInfo]);

//   const connect = useCallback(async () => {
//     if (!window.ethereum) {
//       setError("MetaMask not detected. Please install MetaMask.");
//       return;
//     }
//     setConnecting(true);
//     setError(null);
//     try {
//       const _provider = new ethers.BrowserProvider(window.ethereum);
//       const accounts = await _provider.send("eth_requestAccounts", []);
//       const _signer = await _provider.getSigner();
//       const network = await _provider.getNetwork();

//       setProvider(_provider);
//       setSigner(_signer);
//       setAccount(accounts[0]);
//       setChainId(Number(network.chainId));

//       if (contractInfo) {
//         const _contract = new ethers.Contract(contractInfo.address, contractInfo.abi, _signer);
//         setContract(_contract);
//       }
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setConnecting(false);
//     }
//   }, [contractInfo]);

//   // Reconnect contract when contractInfo loads
//   useEffect(() => {
//     if (signer && contractInfo) {
//       const _contract = new ethers.Contract(contractInfo.address, contractInfo.abi, signer);
//       setContract(_contract);
//     }
//   }, [contractInfo, signer]);

//   // Watch for account/chain changes
//   useEffect(() => {
//     if (!window.ethereum) return;
//     const handleAccountsChanged = (accounts) => {
//       setAccount(accounts[0] || null);
//       if (!accounts[0]) { setSigner(null); setContract(null); }
//     };
//     const handleChainChanged = () => window.location.reload();
//     window.ethereum.on("accountsChanged", handleAccountsChanged);
//     window.ethereum.on("chainChanged", handleChainChanged);
//     return () => {
//       window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
//       window.ethereum.removeListener("chainChanged", handleChainChanged);
//     };
//   }, []);

//   // ── Contract actions ───────────────────────────────────────────────────────
//   const registerNGO = useCallback(async (name, description) => {
//     if (!contract || !account) throw new Error("Not connected");
//     const tx = await contract.registerNGO(account, name, description);
//     return tx.wait();
//   }, [contract, account]);

//   const donate = useCallback(async (ngoAddress, amountEth, message) => {
//     if (!contract) throw new Error("Not connected");
//     const value = ethers.parseEther(amountEth.toString());
//     const tx = await contract.donate(ngoAddress, message, { value });
//     return tx.wait();
//   }, [contract]);

//   const recordSpend = useCallback(async (amountEth, description, category) => {
//     if (!contract) throw new Error("Not connected");
//     const amount = ethers.parseEther(amountEth.toString());
//     const tx = await contract.recordSpend(amount, description, category);
//     return tx.wait();
//   }, [contract]);

//   const addLocalNetwork = useCallback(async () => {
//     if (!window.ethereum) return;
//     try {
//       await window.ethereum.request({
//         method: "wallet_addEthereumChain",
//         params: [{
//           chainId: "0x7A69",
//           chainName: "Hardhat Local",
//           nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
//           rpcUrls: ["http://127.0.0.1:8545"],
//         }],
//       });
//     } catch (e) { console.error(e); }
//   }, []);

//   return (
//     <Web3Context.Provider value={{
//       account, provider, signer, contract, chainId,
//       connecting, contractInfo, error,
//       connect, registerNGO, donate, recordSpend, addLocalNetwork,
//       isConnected: !!account,
//       apiUrl: API_URL,
//     }}>
//       {children}
//     </Web3Context.Provider>
//   );
// }

// export const useWeb3 = () => {
//   const ctx = useContext(Web3Context);
//   if (!ctx) throw new Error("useWeb3 must be inside Web3Provider");
//   return ctx;
// };




"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { ethers } from "ethers";

const Web3Context = createContext(null);
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const EXPECTED_CHAIN_ID = 31337; // Hardhat local (0x7A69)

export function Web3Provider({ children }) {
  const [account, setAccount]             = useState(null);
  const [provider, setProvider]           = useState(null);
  const [signer, setSigner]               = useState(null);
  const [contract, setContract]           = useState(null);
  const [chainId, setChainId]             = useState(null);
  const [connecting, setConnecting]       = useState(false);
  const [contractInfo, setContractInfo]   = useState(null);
  const [contractLoading, setContractLoading] = useState(true); // FIX 3: loading state
  const [error, setError]                 = useState(null);

  // ── Load contract ABI + address from REST API ────────────────────────────
  const loadContractInfo = useCallback(async () => {
    try {
      const res  = await fetch(`${API_URL}/api/abi`);
      const json = await res.json();
      if (json.success) setContractInfo(json.data);
    } catch (e) {
      console.error("Could not load contract info from API:", e);
    } finally {
      setContractLoading(false); // FIX 3: always mark done even on error
    }
  }, []);

  useEffect(() => { loadContractInfo(); }, [loadContractInfo]);

  // ── Connect wallet ────────────────────────────────────────────────────────
  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError("MetaMask not detected. Please install MetaMask.");
      return;
    }
    setConnecting(true);
    setError(null);
    try {
      const _provider = new ethers.BrowserProvider(window.ethereum);
      const accounts  = await _provider.send("eth_requestAccounts", []);
      const _signer   = await _provider.getSigner();
      const network   = await _provider.getNetwork();

      setProvider(_provider);
      setSigner(_signer);
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));

      if (contractInfo) {
        const _contract = new ethers.Contract(
          contractInfo.address,
          contractInfo.abi,
          _signer
        );
        setContract(_contract);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setConnecting(false);
    }
  }, [contractInfo]);

  // ── FIX 4: Manual disconnect ──────────────────────────────────────────────
  const disconnect = useCallback(() => {
    setAccount(null);
    setSigner(null);
    setContract(null);
    setProvider(null);
    setChainId(null);
    setError(null);
  }, []);

  // ── Reconnect contract when contractInfo loads after signer is set ────────
  useEffect(() => {
    if (signer && contractInfo) {
      const _contract = new ethers.Contract(
        contractInfo.address,
        contractInfo.abi,
        signer
      );
      setContract(_contract);
    }
  }, [contractInfo, signer]);

  // ── FIX 1: Auto-reconnect on page refresh (waits for contractInfo) ────────
  useEffect(() => {
    if (!window.ethereum || !contractInfo) return; // wait for ABI first
    window.ethereum.request({ method: "eth_accounts" }).then((accounts) => {
      if (accounts.length > 0) connect();
    });
  }, [contractInfo]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── FIX 2: Watch account/chain changes, update signer on account switch ───
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = async (accounts) => {
      if (!accounts[0]) {
        // User disconnected all accounts in MetaMask
        disconnect();
        return;
      }
      // Re-derive signer for the newly selected account
      try {
        const _provider = new ethers.BrowserProvider(window.ethereum);
        const _signer   = await _provider.getSigner();
        const _contract = contractInfo
          ? new ethers.Contract(contractInfo.address, contractInfo.abi, _signer)
          : null;
        setAccount(accounts[0]);
        setProvider(_provider);
        setSigner(_signer);
        setContract(_contract);
      } catch (e) {
        console.error("Error updating signer on account change:", e);
      }
    };

    const handleChainChanged = () => window.location.reload();

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged",    handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged",    handleChainChanged);
    };
  }, [contractInfo, disconnect]);

  // ── Contract actions ──────────────────────────────────────────────────────
  const registerNGO = useCallback(async (name, description) => {
    if (!contract || !account) throw new Error("Not connected");
    const tx = await contract.registerNGO(account, name, description);
    return tx.wait();
  }, [contract, account]);

  const donate = useCallback(async (ngoAddress, amountEth, message) => {
    if (!contract) throw new Error("Not connected");
    const value = ethers.parseEther(amountEth.toString());
    const tx    = await contract.donate(ngoAddress, message, { value });
    return tx.wait();
  }, [contract]);

  const recordSpend = useCallback(async (amountEth, description, category) => {
    if (!contract) throw new Error("Not connected");
    const amount = ethers.parseEther(amountEth.toString());
    const tx     = await contract.recordSpend(amount, description, category);
    return tx.wait();
  }, [contract]);

  const addLocalNetwork = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [{
          chainId:        "0x7A69",
          chainName:      "Hardhat Local",
          nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
          rpcUrls:        ["http://127.0.0.1:8545"],
        }],
      });
    } catch (e) {
      console.error(e);
    }
  }, []);

  return (
    <Web3Context.Provider value={{
      // State
      account,
      provider,
      signer,
      contract,
      chainId,
      connecting,
      contractInfo,
      contractLoading,  // FIX 3: expose loading state
      error,

      // Derived helpers
      isConnected:      !!account,
      isCorrectNetwork: chainId === EXPECTED_CHAIN_ID, // FIX 5: network validation
      apiUrl:           API_URL,

      // Actions
      connect,
      disconnect,       // FIX 4: expose disconnect
      registerNGO,
      donate,
      recordSpend,
      addLocalNetwork,
    }}>
      {children}
    </Web3Context.Provider>
  );
}

export const useWeb3 = () => {
  const ctx = useContext(Web3Context);
  if (!ctx) throw new Error("useWeb3 must be inside Web3Provider");
  return ctx;
};