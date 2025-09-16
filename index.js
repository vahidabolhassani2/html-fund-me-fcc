import { ethers } from "./ethers-5.6.9.esm.min.js";
import { abi, contractAddress } from "./constants.js";

const connectButton = document.getElementById("connectButton");
const fundButton = document.getElementById("fundButton");
connectButton.onclick = connect;
fundButton.onclick = fund;

const withdrawButton = document.getElementById("withdrawButton");
const balanceButton = document.getElementById("balanceButton");
withdrawButton.onclick = withdraw;
balanceButton.onclick = getBalance;

//another way:
// document.getElementById("connectButton").addEventListener("click", connect);
// document.getElementById("fundButton").addEventListener("click", () => fund(0.1));

//another way:
// window.connect = connect;
// window.fund = fund;

async function connect() {
  if (typeof window.ethereum !== "undefined") {
    console.log("Ethereum provider detected");
    await window.ethereum.request({ method: "eth_requestAccounts" });
    document.getElementById("connectButton").innerText = "Connected!";
    console.log("Connected");
  } else {
    console.error("No Ethereum provider found");
    document.getElementById("connectButton").innerText =
      "Please install MetaMask!";
  }
}

async function getBalance() {
  if (typeof window.ethereum !== "undefined") {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const balance = await provider.getBalance(contractAddress);
    console.log(ethers.utils.formatEther(balance));
  }
}
async function withdraw() {
  if (typeof window.ethereum !== "undefined") {
    console.log("Withdrawing ....");
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    console.log(signer);
    const contract = new ethers.Contract(contractAddress, abi, signer);
    try {
      const transactionResponse = await contract.withdraw();
      await listenForTransactionMine(transactionResponse, provider);
    } catch (error) {
      console.log(error);
    }
  }
}

async function fund() {
  const ethAmount = document.getElementById("ethAmount").value;
  console.log(`Funding with ${ethAmount} ETH ...`);
  if (typeof window.ethereum !== "undefined") {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    console.log(signer);
    const contract = new ethers.Contract(contractAddress, abi, signer);
    try {
      const transactionResponse = await contract.fund({
        value: ethers.utils.parseEther(ethAmount),
      });
      await listenForTransactionMine(transactionResponse, provider);
    } catch (error) {
      console.log(error);
    }

    // const accounts = await window.ethereum.request({ method: "eth_accounts" });
    // const signer = provider.getSigner(accounts[0]);
    // const tx = await signer.sendTransaction({
    //   to: "0xYourContractAddress",
    //   value: ethers.utils.parseEther(ethAmount.toString()),
    // });
    // console.log(`Transaction hash: ${tx.hash}`);
  } else {
    console.error("No Ethereum provider found");
  }
}

function listenForTransactionMine(transactionResponse, provider) {
  console.log(`Mining ${transactionResponse.hash} ....`);
  return new Promise((resolve, reject) => {
    provider.once(transactionResponse.hash, (transactionReciept) => {
      console.log(
        `Completed with ${transactionReciept.confirmations} confirmations`,
      );
      resolve();
    });
  });
}
