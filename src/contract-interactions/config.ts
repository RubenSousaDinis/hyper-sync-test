// Check if an address was provided as a command-line argument
if (process.argv.length < 3) {
  console.error("Please provide a smart contract address as a parameter.");
  console.error("Usage: npm run contract-interactions <contract_address> [chain_id]");
  console.error("Example: npm run contract-interactions 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 1");
  process.exit(1);
}

// Get the target contract address from command-line arguments and validate it
const targetContract = process.argv[2].toLowerCase();

if (!/^0x[a-fA-F0-9]{40}$/.test(targetContract)) {
  console.error("Invalid Ethereum address format.");
  process.exit(1);
}

const getNetwork = () => {
  const chainId = process.argv[3];
  if (chainId && /^\d+$/.test(chainId)) {
    return `https://${chainId}.hypersync.xyz`;
  } else {
    // Default to Ethereum mainnet
    return `https://eth.hypersync.xyz`;
  }
};

export const hyperSyncEndpoint = getNetwork(); // More networks can be found here: https://docs.envio.dev/docs/HyperSync/hypersync-supported-networks
export { targetContract };

