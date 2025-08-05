"use client";

import { useState } from "react";
import {
  createInitializeMint2Instruction,
  getMinimumBalanceForRentExemptMint,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { Keypair, SystemProgram, Transaction } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";

export function TokenLaunchpad() {
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [url, setUrl] = useState("");
  const [supply, setSupply] = useState("");

  const wallet = useWallet();
  const { connection } = useConnection();

  async function CreateToken() {
    const lamports = await getMinimumBalanceForRentExemptMint(connection);
    const keypair = Keypair.generate();

    const transaction = new Transaction().add(
      SystemProgram.createAccount({
        fromPubkey: wallet.publicKey,
        newAccountPubkey: keypair.publicKey,
        space: 82,
        lamports,
        programId: TOKEN_PROGRAM_ID,
      }),
      createInitializeMint2Instruction(
        keypair.publicKey,
        6,
        wallet.publicKey,
        wallet.publicKey,
        TOKEN_PROGRAM_ID
      )
    );
    transaction.feePayer = wallet.publicKey; //Who is paying for this

    transaction.recentBlockhash = // Recent blockhash
      (await connection.getLatestBlockhash()).blockhash;

    transaction.partialSign(keypair);
    const res = await wallet.sendTransaction(transaction, connection);
    console.log(res)
  }

  return (
    <div>
      <div className="h-80px w-full flex items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-3 border-2 p-10 rounded-2xl bg-blue-50">
          <h1 className="text-3xl font-bold">Solana Token Launchpad</h1>
          <input
            onChange={(e) => setName(e.target.value)}
            className="inputText border border-black p-2"
            type="text"
            placeholder="Name"
          />
          <input
            onChange={(e) => setSymbol(e.target.value)}
            className="inputText border border-black p-2"
            type="text"
            placeholder="Symbol"
          />
          <input
            onChange={(e) => setUrl(e.target.value)}
            className="inputText border border-black p-2"
            type="text"
            placeholder="Image URL"
          />
          <input
            onChange={(e) => setSupply(e.target.value)}
            className="inputText border border-black p-2"
            type="text"
            placeholder="Initial Supply"
          />
          <button
            onClick={CreateToken}
            className="bg-blue-300 p-3 border border-black cursor-pointer hover:bg-blue-500 font-bold rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Create Token
          </button>
        </div>
      </div>
    </div>
  );
}
