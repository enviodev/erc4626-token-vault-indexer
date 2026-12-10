import { indexer } from "envio";
import BigNumber from "bignumber.js";

function addLiquidity(assets: bigint, shares: bigint, newAssets: bigint, newShares: bigint) {
  return { assets: assets + newAssets, shares: shares + newShares };
}

function removeLiquidity(assets: bigint, shares: bigint, newAssets: bigint, newShares: bigint) {
  return {
    assets: assets > newAssets ? assets - newAssets : newAssets - assets,
    shares: shares > newShares ? shares - newShares : newShares - shares,
  };
}

function calculateRatioAndExchangeRate(assets: bigint, shares: bigint) {
  const total = new BigNumber(assets.toString()).plus(shares.toString());
  return {
    assetsProportion: new BigNumber(assets.toString()).dividedBy(total).toFormat(2),
    sharesProportion: new BigNumber(shares.toString()).dividedBy(total).toFormat(2),
    exchangeRate: new BigNumber(assets.toString()).dividedBy(shares.toString()).toFormat(2),
  };
}

indexer.onEvent({ contract: "ERC4626", event: "Deposit" }, async ({ event, context }) => {
  const vaultId = event.srcAddress;
  const { params } = event;
  const existing = await context.TokenVault.get(vaultId);

  const { assets, shares } = existing
    ? addLiquidity(existing.assets, existing.shares, params.assets, params.shares)
    : { assets: params.assets, shares: params.shares };

  context.TokenVault.set({
    id: vaultId,
    assets,
    shares,
    ...calculateRatioAndExchangeRate(assets, shares),
  });

  context.Deposit.set({
    id: `${event.transaction.hash}-${event.logIndex}`,
    sender: params.sender,
    owner: params.owner,
    assets: params.assets,
    shares: params.shares,
    vault_id: vaultId,
  });
});

indexer.onEvent({ contract: "ERC4626", event: "Withdraw" }, async ({ event, context }) => {
  const vaultId = event.srcAddress;
  const { params } = event;
  const existing = await context.TokenVault.get(vaultId);

  if (existing) {
    const { assets, shares } = removeLiquidity(existing.assets, existing.shares, params.assets, params.shares);
    context.TokenVault.set({
      id: vaultId,
      assets,
      shares,
      ...calculateRatioAndExchangeRate(assets, shares),
    });
  }

  context.Withdrawal.set({
    id: `${event.transaction.hash}-${event.logIndex}`,
    sender: params.sender,
    receiver: params.receiver,
    owner: params.owner,
    assets: params.assets,
    shares: params.shares,
    vault_id: vaultId,
  });
});
