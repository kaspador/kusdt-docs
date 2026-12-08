---
title: Fees
description: Bridge fees, pool fees and Kaspa network fees, with the exact formulas and worked examples.
---

## Bridge fees

Both directions start from the same proportional rate, with a minimum per transaction:

```text
fee = max(minimum, ceil(units × feeBps / 10 000))
```

The proportional part rounds **up** to the next base unit (10⁻⁶ USDT). A release always pays exactly this. A
deposit pays this while all of it fits under half of its vault's deposit meter (on mainnet at the launch: the meter and the deposit together at most 6 250 USDT), and more for the part above that, when many deposits were made on its chain in the last 24 hours: see
[the rising deposit fee](#the-rising-deposit-fee) below.

**Since 8 December 2026 the rate is 0.30 % each way on both vaults** (the owner's decision of 5 December 2026,
carried out through the vault owner's 48-hour delay), with the same minimums as before: 0.10 USDT per deposit, and
5 USDT per release on Ethereum or 0.50 USDT on BNB Chain. A deposit pays more only once the day's deposits have
filled its vault's meter past half. At the launch the rate was 0.50 % each way, with a 0.50 USDT minimum per
deposit. From 21 November 2026 until 8 December 2026 it was 0 %, so only the minimums were left.

| Parameter | Mainnet | Hard bound in the vault |
|---|---|---|
| `feeBps` (both directions) | 30, which is 0.30 %, since 8 December 2026 (50 at the launch, 0 from 21 November 2026) | at most 100 (1 %) |
| `surgeFeeBps` (deposits, at a full deposit meter) | 250, which is 2.50 % | at most 300 (3 %) |
| `surgeCapacity` (the deposit meter's size) | a quarter of the signers' daily limit, per vault: 12 500 USDT at the launch | 0 (off), or 2 units to 10¹⁵ |
| `minDepositFee` | 0.10 USDT (100 000 units) since 21 November 2026 (0.50 USDT at the launch) | at most 50 USDT |
| `minReleaseFee` on Ethereum | 5 USDT (5 000 000 units) | at most 50 USDT |
| `minReleaseFee` on BNB Chain | 0.50 USDT (500 000 units) | at most 50 USDT |

| Direction | You receive | Minimum applies below |
|---|---|---|
| Deposit | `units − fee` in kUSDT | 33.33 USDT (100 USDT at the launch's 0.50 %) |
| Release on Ethereum | `units − fee` in USDT | 1 666.67 USDT (1 000 USDT at the launch's 0.50 %) |
| Release on BNB Chain | `units − fee` in BSC-USD | 166.67 USDT (100 USDT at the launch's 0.50 %) |
| Refund | Exactly the deposit's `minted` amount | No release fee; the deposit fee is kept |

Worked examples are on [Bridge USDT in](/getting-started/bridge-in/#what-you-receive) and
[Redeem kUSDT](/getting-started/redeem/#what-you-receive).

### The rising deposit fee

Each vault keeps a **deposit meter**. Every deposit adds its amount to it. The meter drains steadily, by its whole
size (`surgeCapacity`) per day, and never holds more than its size. The rate a deposit pays depends on where the
meter stands:

| Meter | Rate |
|---|---|
| Under half full | `feeBps`: 0.30 % since 8 December 2026 (0.50 % at the launch, 0 % from 21 November 2026) |
| From half full to full | A straight line from `feeBps` up to `surgeFeeBps`, 2.50 % |
| Full | 2.50 % |

A deposit pays each of its units at the rate where the meter stands as that unit goes in, so splitting a deposit
into smaller ones changes nothing about the rising rate. Each deposit still pays at least the minimum deposit fee,
and is rounded up on its own: two deposits of 10 USDT pay 0.20 USDT, where one of 20 USDT pays 0.10. With the
values since 8 December 2026, where each vault's meter is 12 500 USDT:

| Deposit | Meter before | Fee |
|---|---|---|
| 1 000 USDT | Empty | 3.00 USDT (0.30 %): the plain rate |
| 8 000 USDT | Empty | 29.39 USDT (0.36 %): 6 250 under half the meter, 1 750 on the line |
| 8 000 USDT | 6 250 USDT (half) | 131.25 USDT (1.64 %): 6 250 on the line, 1 750 at the full rate |
| 1 000 USDT | 9 375 USDT (three quarters) | 15.76 USDT (1.57 %) |
| 1 000 USDT | Full | 25.00 USDT (2.50 %) |

At the launch's 0.50 % the same five deposits paid 5.00, 44.90, 137.50, 16.60 and 25.00 USDT, and at the 0 % of
21 November to 8 December 2026 they paid 0.10, 6.125, 121.875, 14.50 and 25.00 USDT.

A full meter is empty again 24 hours later, and half empty, back at the plain rate, after 12 hours.

**Why.** The signers sign for a limited amount a day, across both chains (see
[Limits](/protocol/limits/#at-the-mainnet-launch)). At the flat fee one party could use that up cheaply, and other
people's deposits then waited. With the rising fee, the more of the day's limit is in use, the more the next
deposit pays. Each meter is a quarter of the signers' daily limit, so the two meters are full by the time half the
day's limit is used. A meter of half the limit (the first choice) drained fast enough that deposits spread over the
day, one 8 000 USDT deposit into each vault every 7.6 hours, kept the whole limit in use at the plain rate (0.50 % then). At
a quarter the same steady flow pays about 2.2 %, as it did at the launch's 0.50 % (about 2.1 % at the 0 % of
21 November to 8 December 2026).

**Deposits only.** A bridge back to Ethereum or BNB Chain always pays the flat fee. The vault sets a release's fee
after you have burnt your kUSDT on Kaspa, and a burn cannot be undone, so you could not refuse a higher fee at that
point. This also means that using up the day's limit in the bridge-back direction still costs only the flat fee
(see [Known limits](/security/known-limits/#the-daily-limit-can-be-used-up-by-one-party)).

**You get at least what you were shown, less 0.25 % of the deposit, or nothing is sent.** Another deposit can land
just before yours and raise your fee. So the web app and the wallet send every deposit as `depositAtLeast`, which
names the least kUSDT the deposit may mint: what they showed you, less a quarter of a percent of the deposit. For a
100 USDT deposit shown as 99.70 kUSDT, that least is 99.45 kUSDT. If the fee has risen by more than that,
the vault reverts the deposit and takes nothing. The web app also reads the vault again right before it asks you to
sign: if the fee has already moved past that margin, it sends nothing and shows the new figures.

The meter's size and top rate are set when the vault is created, and the owner can change them with
`setDepositSurge`, after its 48-hour delay and within the hard bounds above. A vault whose meter size is 0 charges
the flat fee. The mainnet vaults start with a meter of 12 500 USDT each and a top rate of 2.50 %. The testnet
deploy script sets none, so a vault it deploys charges the flat fee.

### Where bridge fees go

Fees stay in the vault and are counted in `feesAccrued`, separately from the backing. Only the vault owner can
withdraw them, and never more than `feesAccrued`:

```text
vault balance / scale = backing() + feesAccrued
```

### Card purchases

A [card purchase](/getting-started/buy-with-card/) pays the ordinary deposit fee above, on the USDT its USDC swapped
to, plus two fees outside the bridge:

| Fee | Paid to | How much |
|---|---|---|
| Card fee and Stripe's network fee | Stripe | Stripe's, shown in its window before paying |
| Estimated network fee (the bridge's Ethereum gas) | Trestly's gas wallet, which pays the gas | The bridge's gas estimate times the gas price when it is sent (the base fee with a 10% margin, plus the tip), never more than the maximum the buyer signed |
| Swap, USDC to USDT | The Uniswap pool | Its 0.01% fee, within the contract's bound of at most 0.1% below one for one |

The deposit fee of a card purchase can't exceed the maximum the buyer was shown: the [Buy
contract](/contracts/buy-forwarder/) deposits with at least `units − maxDepositFee` minted, so if the rising deposit
fee has passed that maximum, the purchase waits for a new signature instead.

## Pool fees

Every KasPool swap pays 0.50 % of its input:

| Share | Rate | Where it goes |
|---|---|---|
| Liquidity providers | 0.45 % | Stays in the reserves, raising the value of every share |
| Protocol | 0.05 % | Accrues in `protocol_kas` (buys) or `protocol_tokens` (sells); the pool admin collects it |

```text
protocol_cut = floor(input × 5 / 10 000)
effective    = floor(input × 9 950 / 10 000)    // what the price curve sees
```

Adding and removing liquidity pay no pool fee.

## Kaspa network fees

Every Kaspa transaction, including mints, transfers, swaps and burns, pays a network fee in KAS. The relay
minimum is 100 sompi per gram of mass (1 KAS = 10⁸ sompi). See [Relay fees](/kaspa/relay-fees/).

## KAS carried by token states

Each covenant UTXO must carry enough KAS to cover its storage mass. This is not a fee: the KAS stays in the UTXO
and moves with it.

| UTXO | KAS carried in the simnet run |
|---|---|
| A kUSDT state | 1.5 KAS (the default) |
| A KasPool Position | 2 KAS |
| BridgeMint | 5 KAS (changeable with `set_value`, 4 of 5) |
| The Pool | its base deposit (1 KAS in the simnet run) plus the KAS reserve and the protocol's KAS |

The KAS in a newly minted state is paid by the coordinator's Kaspa funding, out of the deposit fee; from then on
it belongs to the holder. A burn state carries the deployment's burn value instead, 0.3 KAS. Nothing can spend a
burn, so that KAS is gone for good, and it is part of a redemption's cost. See [Storage mass](/kaspa/storage-mass/).
