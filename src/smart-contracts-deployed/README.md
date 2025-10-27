# Smart Contracts Deployed

Counts the number of smart contracts deployed on the Ethereum blockchain.

## Usage

```sh
pnpm smart-contracts-deployed
```

## How It Works

The script uses a clever approach:
1. **Filters for successful transactions** (`status: 1`) to get transaction data
2. **Counts transactions where `to` is null** - indicating contract creation
3. **Works on all HyperSync networks** - no traces required!

## Configuration

Edit `config.ts`:
- `hyperSyncEndpoint`: Use any HyperSync endpoint (works with standard endpoint)
- `maxBlocks`: Set to `0` for full scan, or specify a number for testing (e.g., `100000`)

## Performance

- Scans 1 million blocks in ~4 seconds
- Found **7 contracts** in the first 1 million Ethereum blocks
- Works across all networks supported by HyperSync
- Prints sample transaction hashes for verification

## Example Output

```
=== Smart Contracts Deployed Count ===
Total transactions received: 1000103
Number of smart contracts deployed: 7
Blocks scanned: 0 to 1000000

📋 Sample contract creation transaction hashes:
  1. 0x07471adfe8f4ec553c1199f495be97fc8be8e0626ae307281c22534460184ed1
  2. 0xeddf9e61fb9d8f5111840daef55e5fde0041f5702856532cdbb5a02998033d26
  ...
```
