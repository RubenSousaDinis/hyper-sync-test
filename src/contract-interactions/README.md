# Contract Interactions Analyzer

This script analyzes all interactions with a specific smart contract address.

## What it does

For a given smart contract address, this script returns:

- **Number of transactions** where the "to" address is the contract
- **Total gas used** by those transactions
- **Total gas paid** in ETH by the interacting wallets
- **Number of unique wallets** that have interacted with the contract

## Usage

```bash
npm run contract-interactions <contract_address> [chain_id]
```

### Parameters

- `contract_address`: The Ethereum address of the smart contract to analyze (required)
- `chain_id`: The chain ID for the network (optional, defaults to Ethereum mainnet = 1)

### Examples

```bash
# Analyze USDC contract on Ethereum mainnet
npm run contract-interactions 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48

# Analyze a contract on Arbitrum (chain ID 42161)
npm run contract-interactions 0x1234567890123456789012345678901234567890 42161

# Analyze a contract on Polygon (chain ID 137)
npm run contract-interactions 0x1234567890123456789012345678901234567890 137
```

## How it works

1. Connects to the HyperSync API for the specified chain
2. Queries all successful transactions where the "to" field matches the contract address
3. Aggregates the following statistics:
   - Counts total transactions
   - Sums up gas used for all transactions
   - Calculates total gas paid (gas used × effective gas price)
   - Tracks unique sender addresses (wallets)

## Output

The script outputs:
- Contract address being analyzed
- Total number of transactions
- Total gas used
- Total gas paid in ETH
- Number of unique wallets
- Block range scanned

## Supported Chains

Any chain supported by HyperSync. See [HyperSync Supported Networks](https://docs.envio.dev/docs/HyperSync/hypersync-supported-networks) for a complete list.

Common chain IDs:
- Ethereum Mainnet: `1` or omit parameter (uses eth.hypersync.xyz)
- Arbitrum: `42161`
- Optimism: `10`
- Polygon: `137`
- Base: `8453`
- BSC: `56`

