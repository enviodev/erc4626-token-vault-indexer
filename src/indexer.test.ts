import { describe, it } from "vitest";
import { createTestIndexer, TestHelpers } from "envio";
const { Addresses } = TestHelpers;

const VAULT = "0x4A7CfE3ccE6E88479206Fefd7b4dcD738971e723";

describe("ERC4626 vault", () => {
  it("Deposit then Withdraw updates the vault and records both events", async (t) => {
    const indexer = createTestIndexer();
    const user = Addresses.mockAddresses[0]!;

    await indexer.process({
      chains: {
        137: {
          simulate: [
            { contract: "ERC4626", event: "Deposit", srcAddress: VAULT,
              params: { sender: user, owner: user, assets: 1000n, shares: 900n } },
            { contract: "ERC4626", event: "Withdraw", srcAddress: VAULT,
              params: { sender: user, receiver: user, owner: user, assets: 400n, shares: 300n } },
          ],
        },
      },
    });

    const vault = await indexer.TokenVault.getOrThrow(VAULT);
    t.expect(vault.assets).toBe(600n);
    t.expect(vault.shares).toBe(600n);
    t.expect(vault.exchangeRate).toBe("1.00");

    const deposits = await indexer.Deposit.getAll();
    const withdrawals = await indexer.Withdrawal.getAll();
    t.expect(deposits.length).toBe(1);
    t.expect(withdrawals.length).toBe(1);
    t.expect(deposits[0]!.id).not.toContain("undefined");
    t.expect(deposits[0]!.vault_id).toBe(VAULT);
  });
});
