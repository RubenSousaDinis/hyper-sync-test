import {
  HypersyncClient,
  Query,
  TransactionField,
} from "@envio-dev/hypersync-client";
import { hyperSyncEndpoint, targetContract } from "./config";
import { formatEther } from "viem";

console.log(
  `Analyzing interactions with smart contract: ${targetContract}`
);

async function main() {
  console.time("Script Execution Time");

  // Create hypersync client using the hypersync endpoint
  const client = HypersyncClient.new({
    url: hyperSyncEndpoint,
    maxNumRetries: 3,
  });

  // Get the latest block number first
  const latestBlock = await client.getHeight();
  console.log(`Current block height: ${latestBlock}`);

  // First, find the deployment block by searching for the first transaction to this contract
  console.log("Finding contract deployment block...");
  let deploymentBlock = 0;
  
  const findDeploymentQuery: Query = {
    fromBlock: 0,
    toBlock: latestBlock,
    transactions: [
      {
        to: [targetContract],
        status: 1,
      },
    ],
    fieldSelection: {
      transaction: [TransactionField.BlockNumber],
    },
  };

  const deploymentReceiver = await client.stream(findDeploymentQuery, {});
  let firstResult = await deploymentReceiver.recv();
  
  // Keep reading until we get the first transaction result
  while (firstResult !== null && (!firstResult.data.transactions || firstResult.data.transactions.length === 0)) {
    firstResult = await deploymentReceiver.recv();
  }
  
  if (firstResult && firstResult.data.transactions && firstResult.data.transactions.length > 0) {
    const firstTx = firstResult.data.transactions[0];
    if (firstTx.blockNumber !== undefined) {
      deploymentBlock = firstTx.blockNumber;
      console.log(`Contract deployed at block: ${deploymentBlock.toLocaleString()}`);
    }
  } else {
    console.log("No transactions found. Contract may not have any interactions yet.");
  }

  // Query all transactions where 'to' is the target contract, starting from deployment block
  const query: Query = {
    fromBlock: deploymentBlock,
    toBlock: latestBlock,
    transactions: [
      {
        // Filter transactions where 'to' equals the target contract
        to: [targetContract],
        // Only include successful transactions (status = 1)
        status: 1,
      },
    ],
    fieldSelection: {
      transaction: [
        TransactionField.From,
        TransactionField.To,
        TransactionField.GasUsed,
        TransactionField.EffectiveGasPrice,
        TransactionField.BlockNumber,
      ],
    },
  };

  console.log("Querying transactions sent to the contract...");

  const receiver = await client.stream(query, {});

  let totalTransactions = 0;
  let totalGasUsed = BigInt(0);
  let totalGasPaid = BigInt(0);
  const uniqueWallets = new Set<string>();
  let lastPrintedBlock = 0;

  while (true) {
    const res = await receiver.recv();
    if (res === null) {
      console.log("No more data, query complete");
      break;
    }

    // Log progress every 100000 blocks
    if (res.nextBlock && res.nextBlock >= lastPrintedBlock + 100000) {
      console.log(
        `  Scanned up to block: ${res.nextBlock} (${totalTransactions} transactions, ${uniqueWallets.size} unique wallets)`
      );
      lastPrintedBlock = Math.floor(res.nextBlock / 100000) * 100000;
    }

    if (res.data.transactions) {
      for (const tx of res.data.transactions) {
        // Validate transaction data
        if (
          tx.from == undefined ||
          tx.to == undefined ||
          tx.gasUsed == undefined ||
          tx.effectiveGasPrice == undefined
        ) {
          continue;
        }

        // Verify this transaction is to our target contract
        if (tx.to.toLowerCase() !== targetContract.toLowerCase()) {
          continue;
        }

        totalTransactions++;
        totalGasUsed += BigInt(tx.gasUsed);
        
        // Calculate actual gas paid: gasUsed * effectiveGasPrice
        totalGasPaid += BigInt(tx.gasUsed) * BigInt(tx.effectiveGasPrice);

        // Track unique wallets (from addresses)
        uniqueWallets.add(tx.from.toLowerCase());
      }
    }
  }

  console.timeEnd("Script Execution Time");

  console.log("\n=== Contract Interaction Statistics ===");
  console.log(`Contract Address: ${targetContract}`);
  console.log(`Total Transactions: ${totalTransactions}`);
  console.log(`Total Gas Used: ${totalGasUsed.toLocaleString()} gas`);
  console.log(
    `Total Gas Paid: ${formatEther(totalGasPaid)} ETH (${totalGasPaid.toLocaleString()} wei)`
  );
  console.log(`Unique Wallets: ${uniqueWallets.size}`);
  console.log(`Blocks Scanned: ${deploymentBlock.toLocaleString()} to ${latestBlock.toLocaleString()}`);
}

main();

