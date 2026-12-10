# ERC4626 Token Vault Indexer

This repository contains an indexer for OpenZeppelin Tokenized Vault Contracts (ERC4626) that facilitates easy querying and presentation of tokenized vault events through a custom GraphQL API with [Envio](https://docs.envio.dev).

## Schema and Event Details

The schema includes three main types: `TokenVault`, `Deposit`, and `Withdrawal`. The `TokenVault` type stores information about the tokenized vault, such as assets, shares, proportions, and exchange rates. `Deposit` and `Withdrawal` types capture details about corresponding events, including sender, owner, assets, shares, and the associated vault.

### Event Occurrence:

- **Deposit Event**: Captures details when liquidity is added to the vault.
- **Withdrawal Event**: Records information when liquidity is removed from the vault.

## Setup

You need Node.js 22.15 or newer, [pnpm](https://pnpm.io/installation) and Docker.

1. Clone this repository:
```bash
git clone https://github.com/enviodev/erc4626-token-vault-indexer
cd erc4626-token-vault-indexer
```

2. Install dependencies:
```bash
pnpm install
```

3. Configure config.yaml:
- Update the `address` field to your ERC4626 contract address.
- If necessary, update the chain `id`.

## Build and Run

To generate types:
```bash
pnpm codegen
```

To run the indexer:
```bash
pnpm dev
```

To run the tests:
```bash
pnpm test
```
