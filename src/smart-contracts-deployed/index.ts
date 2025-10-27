import {
  HypersyncClient,
  Query,
  TransactionField,
  LogField,
  JoinMode,
} from "@envio-dev/hypersync-client";
import { hyperSyncEndpoint, maxBlocks } from "./config";

console.log("Counting smart contracts deployed on the network");

async function main() {
  console.time("Script Execution Time");

  // Create hypersync client using the mainnet hypersync endpoint
  const client = HypersyncClient.new({
    url: hyperSyncEndpoint,
    maxNumRetries: 3,
  });

  // Get the latest block number first
  const latestBlock = await client.getHeight();
  const currentBlock = maxBlocks > 0 ? Math.min(maxBlocks, latestBlock) : latestBlock;
  
  if (maxBlocks > 0) {
    console.log(`Using limited block range: 0 to ${maxBlocks} (latest is ${latestBlock})`);
  } else {
    console.log(`Current block height: ${currentBlock}`);
  }

  // Filter for successful transactions to get transaction data
  // Then filter for contract creations (where 'to' is null)
  const query: Query = {
    fromBlock: 0,
    toBlock: currentBlock,
    transactions: [
      {
        // Filter for successful transactions (1 = success)
        // This gives us transactions to check for contract creation
        status: 1,
      },
    ],
    fieldSelection: {
      transaction: [
        TransactionField.Hash,
        TransactionField.BlockNumber,
        TransactionField.To,
        TransactionField.ContractAddress,
      ],
    },
  };

  console.log("Querying transactions...");
  const receiver = await client.stream(query, {});
  let contractCount = 0;
  let totalTransactions = 0;
  const seenTxHashes = new Set<string>();
  const contractTxHashes: string[] = []; // Store all contract creation transaction hashes
  let lastPrintedBlock = 0; // Track last printed block number

  while (true) {
    const res = await receiver.recv();
    if (res === null) {
      console.log("No more data, query complete");
      break;
    }

    // Log progress every 1 million blocks
    if (res.nextBlock && res.nextBlock >= lastPrintedBlock + 1000000) {
      console.log(`  Scanned up to block: ${res.nextBlock} (${contractCount} contracts found so far)`);
      lastPrintedBlock = Math.floor(res.nextBlock / 1000000) * 1000000;
    }

    if (res.data.transactions) {
      totalTransactions += res.data.transactions.length;
      for (const tx of res.data.transactions) {
          if (tx.hash && !seenTxHashes.has(tx.hash)) {
            // seenTxHashes.add(tx.hash);
            
            // Contract creation: null 'to' or has contract_address
            if (!tx.to || tx.to === "" || tx.to === null) {
              contractCount++;
              // Store all transaction hashes
            //   if (tx.hash) {
            //     contractTxHashes.push(tx.hash);
            //   }
            }
          }
      }
    }

    if (contractCount > 0 && contractCount % 100 === 0) {
      console.log(`  Found ${contractCount} contract creations so far...`);
    }
  }

  console.timeEnd("Script Execution Time");

  console.log("\n=== Smart Contracts Deployed Count ===");
  console.log(`Total transactions received: ${totalTransactions}`);
  console.log(`Number of smart contracts deployed: ${contractCount}`);
  console.log(`Blocks scanned: 0 to ${currentBlock}`);
  
  // Print all transaction hashes
  if (contractTxHashes.length > 0) {
    console.log("\n📋 All contract creation transaction hashes:");
    contractTxHashes.forEach((hash, index) => {
      console.log(`  ${index + 1}. ${hash}`);
    });
    console.log(`\nTotal: ${contractTxHashes.length} transaction hashes stored`);
  }
}

main();
